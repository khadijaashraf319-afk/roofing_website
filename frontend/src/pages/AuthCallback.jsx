import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader2, AlertTriangle } from 'lucide-react';
import { googleAuth } from '../services/api';

/**
 * AuthCallback: handles the Emergent Google Auth redirect.
 * REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH.
 */
const AuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const hasProcessed = useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const hash = location.hash || '';
    const match = hash.match(/session_id=([^&]+)/);
    const sessionId = match ? decodeURIComponent(match[1]) : null;

    if (!sessionId) {
      setError('No session ID found in URL.');
      return;
    }

    // Clear the fragment from the URL so the token isn't visible/reused
    window.history.replaceState(null, '', window.location.pathname + window.location.search);

    (async () => {
      try {
        const user = await googleAuth.processSession(sessionId);
        if (!user.is_admin) {
          setError(`Access denied. ${user.email} is not on the admin whitelist.`);
          return;
        }
        // Success - go to admin dashboard
        navigate('/admin', { replace: true, state: { user } });
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.detail || 'Failed to complete sign-in. Please try again.');
      }
    })();
  }, [location.hash, navigate]);

  return (
    <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center px-4">
      <div className="absolute top-1/4 -right-48 w-96 h-96 bg-[#FF6A00]/20 rounded-full blur-[120px]"></div>

      <div className="relative z-10 text-center max-w-md">
        {error ? (
          <>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-red-400" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">Sign-in Failed</h1>
            <p className="text-white/70 mb-8">{error}</p>
            <button
              onClick={() => navigate('/admin/login', { replace: true })}
              className="bg-[#FF6A00] hover:bg-[#FF7A10] text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg shadow-[#FF6A00]/50"
            >
              Back to Login
            </button>
          </>
        ) : (
          <>
            <Loader2 className="w-14 h-14 animate-spin text-[#FF6A00] mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-white">Signing you in...</h1>
            <p className="text-white/60 mt-2">Verifying with Google, just a second.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthCallback;
