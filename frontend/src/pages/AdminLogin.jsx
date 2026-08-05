import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from 'sonner';
import { adminAuth } from '../services/api';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center px-4 relative overflow-hidden">
      <Toaster position="top-right" theme="dark" toastOptions={{
        style: { background: '#1A1A1A', border: '1px solid rgba(255, 106, 0, 0.3)', color: 'white' }
      }} />

      {/* Background */}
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

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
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
                <><span>Sign In</span><ArrowRight className="w-5 h-5" /></>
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
