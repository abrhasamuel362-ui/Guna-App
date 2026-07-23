export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  iconLink?: string;
  description?: string;
}

export async function fetchDriveFiles(accessToken: string, querySearch: string = ''): Promise<DriveFile[]> {
  try {
    let q = "trashed = false";
    if (querySearch.trim()) {
      const sanitized = querySearch.replace(/'/g, "\\'");
      q += ` and name contains '${sanitized}'`;
    }

    const fields = "files(id, name, mimeType, thumbnailLink, webViewLink, webContentLink, size, createdTime, modifiedTime, iconLink, description)";
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(fields)}&pageSize=50&orderBy=modifiedTime desc`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Google Drive API error: ${res.status}`);
    }

    const data = await res.json();
    return data.files || [];
  } catch (err: any) {
    console.error('Error fetching Google Drive files:', err);
    throw err;
  }
}

export async function uploadFileToDrive(accessToken: string, file: File, description: string = 'Uploaded via GUNA Platform'): Promise<DriveFile> {
  try {
    const metadata = {
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      description: description,
    };

    const formData = new FormData();
    formData.append(
      'metadata',
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    formData.append('file', file);

    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,thumbnailLink,webViewLink,size,createdTime,modifiedTime',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      }
    );

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || 'Failed to upload file to Google Drive');
    }

    return await res.json();
  } catch (err: any) {
    console.error('Error uploading file to Google Drive:', err);
    throw err;
  }
}

export async function createFolderInDrive(accessToken: string, folderName: string): Promise<DriveFile> {
  try {
    const metadata = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    };

    const res = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,webViewLink', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metadata),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || 'Failed to create folder in Google Drive');
    }

    return await res.json();
  } catch (err: any) {
    console.error('Error creating folder in Drive:', err);
    throw err;
  }
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<boolean> {
  try {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok && res.status !== 204) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to delete file from Google Drive (Status ${res.status})`);
    }

    return true;
  } catch (err: any) {
    console.error('Error deleting Google Drive file:', err);
    throw err;
  }
}

export function formatFileSize(bytes?: string | number): string {
  if (!bytes) return 'Unknown size';
  const num = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  if (isNaN(num)) return 'Unknown size';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  if (num < 1024 * 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  return `${(num / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function getFileTypeBadge(mimeType: string): { label: string; color: string } {
  if (mimeType.includes('folder')) return { label: 'Folder', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
  if (mimeType.includes('document') || mimeType.includes('word')) return { label: 'Doc', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || mimeType.includes('csv')) return { label: 'Sheet', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return { label: 'Presentation', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' };
  if (mimeType.includes('pdf')) return { label: 'PDF', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
  if (mimeType.includes('image')) return { label: 'Image', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
  if (mimeType.includes('video')) return { label: 'Video', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' };
  if (mimeType.includes('zip') || mimeType.includes('compressed')) return { label: 'Archive', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' };
  return { label: 'File', color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' };
}
