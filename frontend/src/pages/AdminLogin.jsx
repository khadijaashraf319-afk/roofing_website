import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, Loader2, ArrowRight } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { adminAuth, googleAuth } from '../services/api';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // If already signed in (Google session cookie or legacy JWT), skip to dashboard.
  useEffect(() => {
    (async () => {
      // Skip if returning from an OAuth callback
      if (window.location.hash?.includes('session_id=')) {
        setChecking(false);
        return;
      }
      try {
        const me = await googleAuth.me();
        if (me.is_admin) {
          navigate('/admin', { replace: true });
          return;
        }
      } catch (e) {
        // not signed in via Google
      }
      if (adminAuth.isAuthenticated()) {
        navigate('/admin', { replace: true });
        return;
      }
      setChecking(false);
    })();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminAuth.login(email, password);
      toast.success('Welcome back!');
      navigate('/admin');
    } catch (err) {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH.
    const redirectUrl = window.location.origin + '/admin/callback';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF6A00]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center px-4 relative overflow-hidden">
      <Toaster position="top-right" theme="dark" toastOptions={{
        style: { background: '#1A1A1A', border: '1px solid rgba(255, 106, 0, 0.3)', color: 'white' }
      }} />

      <div className="absolute top-1/4 -right-48 w-96 h-96 bg-[#FF6A00]/20 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-1/4 -left-48 w-96 h-96 bg-[#FF6A00]/10 rounded-full blur-[120px]"></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            <span className="text-[#FF6A00]">Admin</span> Portal
          </h1>
          <p className="text-white/60">Florida Premier Roofing</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl space-y-5">
          {/* Google Sign-In */}
          <motion.button
            type="button"
            onClick={handleGoogleSignIn}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            data-testid="google-signin-btn"
            className="w-full bg-white hover:bg-white/95 text-gray-800 px-6 py-3.5 rounded-xl font-semibold transition-all shadow-lg flex items-center justify-center space-x-3 border border-white/20"
          >
            <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            <span>Sign in with Google</span>
          </motion.button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10"></div>
            <span className="text-white/40 text-xs uppercase tracking-wider">or</span>
            <div className="flex-1 h-px bg-white/10"></div>
          </div>

          {/* Password form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/80 text-sm font-medium mb-2 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="email"
                  data-testid="admin-email-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
                  placeholder="admin@example.com"
                />
              </div>
            </div>

            <div>
              <label className="text-white/80 text-sm font-medium mb-2 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="password"
                  data-testid="admin-password-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              data-testid="admin-login-btn"
              className="w-full bg-[#FF6A00] hover:bg-[#FF7A10] disabled:opacity-70 text-white px-6 py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-[#FF6A00]/50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /><span>Signing in...</span></>
              ) : (
                <><span>Sign in with Password</span><ArrowRight className="w-5 h-5" /></>
              )}
            </motion.button>
          </form>
        </div>

        <div className="text-center mt-6">
          <a href="/" className="text-white/50 hover:text-[#FF6A00] transition-colors text-sm">← Back to website</a>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
