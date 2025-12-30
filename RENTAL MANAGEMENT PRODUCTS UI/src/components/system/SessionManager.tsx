'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

// const IDLE_TIMEOUT = 30 * 1000; // 30s
// const WARNING_DURATION = 15 * 1000;
// const COUNTDOWN_SECONDS = WARNING_DURATION / 1000;

const IDLE_TIMEOUT = 15 * 60 * 1000; // 5 minutes
const WARNING_DURATION = 30 * 1000; // 30 seconds
const COUNTDOWN_SECONDS = WARNING_DURATION / 1000;


export default function SessionManager() {
  const router = useRouter();

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const warningShown = useRef(false);
  const sessionExpired = useRef(false);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const resetIdleTimer = () => {
    if (sessionExpired.current) return;

    clearTimeout(timeoutRef.current!);
    clearTimeout(warningRef.current!);
    clearInterval(countdownRef.current!);
    setCountdown(null);
    warningShown.current = false;

    timeoutRef.current = setTimeout(showWarningBeforeLogout, IDLE_TIMEOUT - WARNING_DURATION);
  };

  const showWarningBeforeLogout = () => {
    if (warningShown.current || sessionExpired.current) return;

    warningShown.current = true;
    let remaining = COUNTDOWN_SECONDS;
    setCountdown(remaining);

    countdownRef.current = setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining <= 0) clearInterval(countdownRef.current!);
    }, 1000);

    warningRef.current = setTimeout(handleIdleLogout, WARNING_DURATION);
  };

  const handleIdleLogout = () => {
    if (sessionExpired.current) return;

    sessionExpired.current = true;

    clearTimeout(timeoutRef.current!);
    clearTimeout(warningRef.current!);
    clearInterval(countdownRef.current!);

    localStorage.removeItem('token');
    localStorage.removeItem('role');

    setCountdown(null);
    setShowModal(true);

    router.replace('/');
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, resetIdleTimer));
    resetIdleTimer();

    return () => {
      events.forEach((event) => window.removeEventListener(event, resetIdleTimer));
      clearTimeout(timeoutRef.current!);
      clearTimeout(warningRef.current!);
      clearInterval(countdownRef.current!);
    };
  }, [isLoggedIn]);

  if (!isLoggedIn) return null;

  return (
    <>
      {countdown !== null && (
        <div className="fixed bottom-6 right-6 z-[9999] animate-fadeIn transition-all duration-300 bg-white/80 backdrop-blur-lg px-5 py-3 rounded-xl shadow-2xl border border-yellow-400 text-yellow-900 font-medium text-sm flex items-center gap-2">
          ⏳ Auto logout in{' '}
          <span className="text-red-700 font-bold">{countdown}s</span> due to inactivity.
        </div>
      )}

      {/* Session Expired Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white max-w-sm w-full mx-4 rounded-2xl shadow-xl px-6 py-8 relative animate-modalFade">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-4 text-gray-500 hover:text-gray-800 transition"
            >
              ✖
            </button>
            <div className="text-center">
              <div className="text-4xl mb-2">🕒</div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Session Expired</h2>
              <p className="text-gray-600 text-sm">
                You were logged out due to inactivity. Please log in again to continue using the platform.
              </p>


              <button
                onClick={() => setShowModal(false)}
                className="mt-6 bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg shadow font-semibold transition"
              >
                Got it..
              </button>

            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes modalFade {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-modalFade {
          animation: modalFade 0.4s ease-out;
        }
      `}</style>
    </>
  );
}
