'use client';

import { useEffect, useState } from 'react';

export default function InternetConnectionManager() {
  const [isOnline, setIsOnline] = useState(true);
  const [showOnlineMessage, setShowOnlineMessage] = useState(false);
  const [showOfflineBanner, setShowOfflineBanner] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineBanner(false);
      setShowOnlineMessage(true);

      setTimeout(() => {
        setShowOnlineMessage(false);
      }, 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineBanner(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (!navigator.onLine) handleOffline();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <>
      {/* Offline Banner */}
      {showOfflineBanner && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            zIndex: 9999,
            background: 'linear-gradient(to right, #ef4444, #f87171)',
            color: 'white',
            textAlign: 'center',
            padding: '12px 16px',
            fontSize: '15px',
            fontWeight: 600,
            boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            animation: 'slideDown 0.3s ease-out',
          }}
        >
          ⚠️ You’re offline. Some features may not work.
        </div>
      )}

      {/* Online Banner */}
      {showOnlineMessage && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            zIndex: 9999,
            background: 'linear-gradient(to right, #22c55e, #4ade80)',
            color: 'white',
            textAlign: 'center',
            padding: '12px 16px',
            fontSize: '15px',
            fontWeight: 600,
            boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            animation: 'slideDown 0.3s ease-out, fadeOut 0.3s ease-in 2.7s forwards',
          }}
        >
          ✅ You’re back online.
        </div>
      )}

      {/* Animation styles */}
      <style>{`
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes fadeOut {
          to {
            opacity: 0;
            transform: translateY(-100%);
          }
        }
      `}</style>
    </>
  );
}
