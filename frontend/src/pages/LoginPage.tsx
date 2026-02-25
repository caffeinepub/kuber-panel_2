import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff, LogIn, MessageCircle } from 'lucide-react';
import { useLoginUser } from '../hooks/useQueries';
import { useAppContext } from '../context/AppContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const loginMutation = useLoginUser();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const userId = await loginMutation.mutateAsync({ email, password });
      if (userId === 'admin') {
        login('admin', email, true);
        navigate({ to: '/admin-dashboard' });
      } else {
        login(userId, email, false);
        navigate({ to: '/dashboard' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg.includes('Invalid credentials') ? 'Invalid email or password.' : msg);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-navy px-4 py-8 relative"
      style={{
        backgroundImage: 'url(/assets/generated/splash-bg.dim_1080x1920.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-navy/80" />

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <img
            src="/assets/generated/kuber-logo.dim_512x512.png"
            alt="Kuber Panel"
            className="w-24 h-24 rounded-2xl shadow-2xl mb-4"
          />
          <h1 className="text-3xl font-bold text-gold tracking-wide">Kuber Panel</h1>
          <p className="text-white/50 text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-white/70 text-sm mb-1.5 font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-gold/60 focus:bg-white/15 transition-all"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-1.5 font-medium">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-12 text-white placeholder-white/30 focus:outline-none focus:border-gold/60 focus:bg-white/15 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full bg-gold text-navy font-bold py-3.5 rounded-xl hover:opacity-90 transition-all disabled:opacity-60 flex items-center justify-center gap-2 text-base"
          >
            {loginMutation.isPending ? (
              <div className="w-5 h-5 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
            ) : (
              <LogIn className="w-5 h-5" />
            )}
            {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Contact Administrator */}
        <div className="mt-4">
          <a
            href="https://t.me/kuberpanelgroup"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-white/10 border border-gold/30 text-gold font-medium py-3 rounded-xl hover:bg-gold/10 hover:border-gold/60 transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            Contact Administrator
          </a>
        </div>

        {/* Register link */}
        <div className="mt-5 text-center">
          <span className="text-white/40 text-sm">Don't have an account? </span>
          <button
            onClick={() => navigate({ to: '/register' })}
            className="text-gold text-sm font-semibold hover:opacity-80 transition-colors"
          >
            Register
          </button>
        </div>
      </div>
    </div>
  );
}
