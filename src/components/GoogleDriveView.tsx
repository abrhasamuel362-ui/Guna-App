import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  Search,
  UploadCloud,
  FolderPlus,
  RefreshCw,
  Trash2,
  ExternalLink,
  FileText,
  FileCheck,
  AlertTriangle,
  LogOut,
  Check,
  Plus,
  X,
  FileSpreadsheet,
  FileCode,
  Image as ImageIcon,
  Film,
  Download,
  Copy,
  Info,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  initAuth,
  googleSignIn,
  logoutGoogle,
  getAccessToken,
} from '../lib/firebaseAuth';
import {
  DriveFile,
  fetchDriveFiles,
  uploadFileToDrive,
  createFolderInDrive,
  deleteDriveFile,
  formatFileSize,
  getFileTypeBadge,
} from '../lib/googleDrive';

interface GoogleDriveViewProps {
  theme?: 'dark' | 'light';
  onAttachFileToTask?: (file: DriveFile) => void;
}

export const GoogleDriveView: React.FC<GoogleDriveViewProps> = ({
  theme = 'dark',
  onAttachFileToTask,
}) => {
  const isDark = theme === 'dark';

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Drive state
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  // Folder creation
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Delete confirmation modal state (MANDATORY User Confirmation)
  const [fileToDelete, setFileToDelete] = useState<DriveFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Copy toast state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
        setIsLoadingAuth(false);
        loadFiles(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setIsLoadingAuth(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const loadFiles = async (accessToken?: string) => {
    const tok = accessToken || token || getAccessToken();
    if (!tok) return;

    setIsLoadingFiles(true);
    setErrorMsg(null);
    try {
      const driveFiles = await fetchDriveFiles(tok, searchQuery);
      setFiles(driveFiles);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch files from Google Drive');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        await loadFiles(result.accessToken);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Google Sign-In failed. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutGoogle();
    setUser(null);
    setToken(null);
    setFiles([]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const tok = token || getAccessToken();
    if (!tok) {
      setErrorMsg('Google Drive session expired. Please sign in again.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(`Uploading "${selectedFile.name}"...`);
    setErrorMsg(null);

    try {
      const uploaded = await uploadFileToDrive(tok, selectedFile, 'Uploaded via GUNA Platform');
      setSuccessMsg(`File "${uploaded.name}" successfully saved to your Google Drive!`);
      setTimeout(() => setSuccessMsg(null), 4000);
      await loadFiles(tok);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to upload file to Google Drive');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const tok = token || getAccessToken();
    if (!tok) return;

    try {
      await createFolderInDrive(tok, newFolderName.trim());
      setSuccessMsg(`Folder "${newFolderName}" created in Google Drive!`);
      setTimeout(() => setSuccessMsg(null), 4000);
      setNewFolderName('');
      setShowFolderModal(false);
      await loadFiles(tok);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create folder');
    }
  };

  // Explicit user confirmation for deleting files (Mandatory safety guideline)
  const confirmDeleteFile = async () => {
    if (!fileToDelete) return;
    const tok = token || getAccessToken();
    if (!tok) return;

    setIsDeleting(true);
    try {
      await deleteDriveFile(tok, fileToDelete.id);
      setSuccessMsg(`File "${fileToDelete.name}" was permanently removed from Google Drive.`);
      setTimeout(() => setSuccessMsg(null), 4000);
      setFileToDelete(null);
      await loadFiles(tok);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete file from Google Drive');
    } finally {
      setIsDeleting(false);
    }
  };

  const copyLink = (link?: string, id?: string) => {
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopiedId(id || link);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner / Header */}
      <div className={`p-8 rounded-3xl border relative overflow-hidden ${
        isDark
          ? 'bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border-indigo-500/30'
          : 'bg-gradient-to-r from-indigo-50 via-white to-blue-50 border-indigo-200'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
                <HardDrive className="w-5 h-5" />
              </div>
              <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Google Drive Vault & Task Storage
              </h1>
            </div>
            <p className={`text-xs sm:text-sm max-w-2xl ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Connect your official Google Workspace account to upload project deliverables, attach briefs to volunteer tasks, and securely manage NGO documents directly inside GUNA.
            </p>
          </div>

          {/* Account status badge / Sign In */}
          {user ? (
            <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
              isDark ? 'bg-slate-950/80 border-white/10' : 'bg-white border-slate-200 shadow-sm'
            }`}>
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'User'} className="w-10 h-10 rounded-full border border-indigo-500" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center">
                    {(user.displayName || user.email || 'G')[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <FileCheck className="w-3.5 h-3.5" /> Drive Connected
                  </div>
                  <div className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {user.displayName || user.email}
                  </div>
                </div>
              </div>

              <button
                onClick={handleSignOut}
                className={`p-2 rounded-xl transition cursor-pointer text-xs font-bold flex items-center gap-1 ${
                  isDark ? 'bg-white/10 hover:bg-white/15 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                title="Disconnect Google Drive"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
              </button>
            </div>
          ) : (
            <div className="shrink-0">
              {/* Mandatory Official Sign in with Google Button Styling */}
              <button
                onClick={handleSignIn}
                disabled={isLoggingIn}
                className="bg-white hover:bg-slate-50 text-slate-800 font-bold px-6 py-3 rounded-2xl shadow-xl border border-slate-200 flex items-center gap-3 transition cursor-pointer disabled:opacity-50"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
                <span className="text-xs">
                  {isLoggingIn ? 'Connecting to Drive...' : 'Sign in with Google Drive'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="cursor-pointer hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="cursor-pointer hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Content Area */}
      {!user ? (
        <div className={`p-12 text-center rounded-3xl border ${
          isDark ? 'bg-slate-900/60 border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="w-16 h-16 rounded-3xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <HardDrive className="w-8 h-8" />
          </div>
          <h3 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Authentication Required
          </h3>
          <p className={`text-xs max-w-md mx-auto mt-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Please click "Sign in with Google Drive" above to grant permission to access, upload, and organize project documents in your Google Drive with full user control.
          </p>
          <div className="mt-6">
            <button
              onClick={handleSignIn}
              disabled={isLoggingIn}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-3.5 rounded-2xl shadow-xl shadow-indigo-600/30 inline-flex items-center gap-2 transition cursor-pointer text-xs"
            >
              <HardDrive className="w-4 h-4" />
              <span>Connect Google Workspace Drive</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Action Toolbar */}
          <div className={`p-4 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
            isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'
          }`}>
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search Google Drive files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadFiles()}
                className={`w-full pl-10 pr-4 py-2 rounded-2xl text-xs font-semibold border transition outline-none ${
                  isDark
                    ? 'bg-slate-950 border-white/10 text-white focus:border-indigo-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
                }`}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                onClick={() => loadFiles()}
                disabled={isLoadingFiles}
                className={`p-2.5 rounded-2xl border text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  isDark ? 'bg-white/10 text-slate-300 hover:bg-white/15 border-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-300'
                }`}
                title="Refresh Drive Files"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin text-indigo-400' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                onClick={() => setShowFolderModal(true)}
                className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                  isDark ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20' : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                }`}
              >
                <FolderPlus className="w-4 h-4" />
                <span>New Folder</span>
              </button>

              {/* Upload File Input Button */}
              <label className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-2xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition cursor-pointer">
                <UploadCloud className="w-4 h-4" />
                <span>{isUploading ? 'Uploading...' : 'Upload File to Drive'}</span>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Upload Progress Indicator */}
          {isUploading && (
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold flex items-center gap-3 animate-pulse">
              <UploadCloud className="w-5 h-5 text-indigo-400 animate-bounce" />
              <span>{uploadProgress}</span>
            </div>
          )}

          {/* Files Grid / List */}
          {isLoadingFiles ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-xs font-bold text-slate-400">Loading your Google Drive files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className={`p-12 text-center rounded-3xl border ${
              isDark ? 'bg-slate-900/40 border-white/10' : 'bg-slate-50 border-slate-200'
            }`}>
              <HardDrive className="w-10 h-10 text-slate-500 mx-auto mb-3" />
              <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                No Google Drive files found
              </p>
              <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {searchQuery ? `No files matching "${searchQuery}"` : 'Upload project documents or task deliverables to get started.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map((file) => {
                const badge = getFileTypeBadge(file.mimeType);
                return (
                  <div
                    key={file.id}
                    className={`p-5 rounded-3xl border transition-all hover:border-indigo-500/50 flex flex-col justify-between group ${
                      isDark ? 'bg-slate-900/80 border-white/10 hover:bg-slate-900' : 'bg-white border-slate-200 hover:shadow-lg'
                    }`}
                  >
                    <div>
                      {/* Top bar: Badge & Actions */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${badge.color}`}>
                          {badge.label}
                        </span>

                        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`p-1.5 rounded-xl border transition ${
                                isDark ? 'hover:bg-white/10 border-white/10 text-slate-300' : 'hover:bg-slate-100 border-slate-200 text-slate-700'
                              }`}
                              title="Open in Google Drive"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            onClick={() => copyLink(file.webViewLink, file.id)}
                            className={`p-1.5 rounded-xl border transition cursor-pointer ${
                              copiedId === file.id
                                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                : isDark
                                ? 'hover:bg-white/10 border-white/10 text-slate-300'
                                : 'hover:bg-slate-100 border-slate-200 text-slate-700'
                            }`}
                            title="Copy Drive Link"
                          >
                            {copiedId === file.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>

                          {/* Mandatory Delete Confirmation Trigger */}
                          <button
                            onClick={() => setFileToDelete(file)}
                            className="p-1.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                            title="Delete file from Google Drive"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Thumbnail or File Icon */}
                      <div className="flex items-start gap-3 mb-3">
                        {file.thumbnailLink ? (
                          <img
                            src={file.thumbnailLink}
                            alt={file.name}
                            className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
                            <FileText className="w-6 h-6" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h4 className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`} title={file.name}>
                            {file.name}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Metadata & Attach Action */}
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] opacity-70">
                      <span>
                        {file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString() : 'Drive File'}
                      </span>

                      {onAttachFileToTask && (
                        <button
                          onClick={() => onAttachFileToTask(file)}
                          className="text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Attach to Task
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* New Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`p-6 rounded-3xl max-w-md w-full border shadow-2xl ${
            isDark ? 'bg-slate-900 border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-400" /> Create Google Drive Folder
              </h3>
              <button onClick={() => setShowFolderModal(false)} className="cursor-pointer opacity-60 hover:opacity-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFolder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1.5 opacity-80">
                  Folder Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Volunteer Project Briefs"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-2xl text-xs font-semibold border outline-none ${
                    isDark ? 'bg-slate-950 border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newFolderName.trim()}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-5 py-2 rounded-xl text-xs cursor-pointer shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANDATORY User Confirmation Dialog for File Deletion */}
      {fileToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`p-6 rounded-3xl max-w-md w-full border shadow-2xl space-y-4 ${
            isDark ? 'bg-slate-900 border-rose-500/30 text-white' : 'bg-white border-rose-200 text-slate-900'
          }`}>
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black">Confirm Google Drive Deletion</h3>
                <p className="text-[11px] text-slate-400">Destructive operation confirmation</p>
              </div>
            </div>

            <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Are you sure you want to delete <strong className="text-rose-400">"{fileToDelete.name}"</strong> directly from your Google Drive storage? This action cannot be undone.
            </p>

            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-300 flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0" />
              <span>GUNA Platform requires explicit user authorization before mutating or removing files in Google Workspace.</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFileToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold border border-white/10 hover:bg-white/10 cursor-pointer"
              >
                Cancel / Keep File
              </button>
              <button
                type="button"
                onClick={confirmDeleteFile}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-500 text-white font-black px-5 py-2.5 rounded-2xl text-xs cursor-pointer shadow-lg shadow-rose-600/30 flex items-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeleting ? 'Deleting...' : 'Delete from Google Drive'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
