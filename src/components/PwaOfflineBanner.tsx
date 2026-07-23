import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, Smartphone } from 'lucide-react';

export const PwaOfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showPwaPrompt, setShowPwaPrompt] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Register simple Service Worker for offline PWA caching
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.log('ServiceWorker registration omitted in dev:', err);
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showPwaPrompt) return null;

  return (
    <div className="bg-slate-900 text-white text-xs px-4 py-2 border-b border-slate-800 flex items-center justify-between z-50">
      <div className="flex items-center gap-2">
        {!isOnline ? (
          <>
            <WifiOff className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="font-semibold text-amber-300">
              Offline Mode Active (PWA Cache Enabled)
            </span>
            <span className="hidden md:inline text-slate-400">
              • Browsing cached tasks & drafting applications. Syncs automatically when back online.
            </span>
          </>
        ) : (
          <>
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-emerald-300">
              PWA Offline Support Enabled
            </span>
          </>
        )}
      </div>

      <button
        onClick={() => window.location.reload()}
        className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Sync</span>
      </button>
    </div>
  );
};
