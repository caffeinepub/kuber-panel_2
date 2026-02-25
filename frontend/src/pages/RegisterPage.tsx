import React, { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { Eye, EyeOff, UserPlus, MessageCircle } from 'lucide-react';
import { useRegisterUser } from '../hooks/useQueries';

export default function RegisterPage() {
  const navigate = useNavigate();
  const registerMutation = useRegisterUser();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await registerMutation.mutateAsync({ email, password });
      setSuccess(true);
      setTimeout(() => navigate({ to: '/login' }), 2000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Email already exists')) {
        setError('This email is already registered. Please login instead.');
      } else if (msg.includes('Password must be')) {
        setError('Password must be at least 8 characters long.');
      } else {
        setError(msg || 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="page-bg flex flex-col items-center justify-center min-h-screen px-4 py-8">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-full border border-gold/40 overflow-hidden mb-4 shadow-gold">
            <img src="/assets/generated/kuber-logo.dim_512x512.png" alt="Kuber Panel" className="w-full h-full object-cover" />
          </div>
          <h1 className="font-cinzel text-3xl font-black gold-gradient-text tracking-widest">KUBER PANEL</h1>
          <p className="text-muted-foreground text-sm mt-1 tracking-wide">Create your account</p>
        </div>

        {/* Card */}
        <div className="kuber-card p-8">
          {success ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-success/20 border border-success/40 flex items-center justify-center mx-auto mb-4">
                <UserPlus size={28} className="text-green-400" />
              </div>
              <h3 className="font-cinzel text-xl text-gold mb-2">Registration Successful!</h3>
              <p className="text-muted-foreground text-sm">Redirecting to login page...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-gold/80 text-sm font-medium mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@gmail.com"
                  className="navy-input"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-gold/80 text-sm font-medium mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="navy-input pr-12"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-gold transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gold/80 text-sm font-medium mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="navy-input"
                  autoComplete="new-password"
                />
              </div>

              {error && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={registerMutation.isPending}
                className="gold-btn w-full py-3 rounded-xl flex items-center justify-center gap-2 text-base"
              >
                {registerMutation.isPending ? (
                  <div className="w-5 h-5 border-2 border-navy-deep/40 border-t-navy-deep rounded-full animate-spin" />
                ) : (
                  <UserPlus size={18} />
                )}
                {registerMutation.isPending ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          <div className="gold-divider my-6" />

          <div className="text-center space-y-3">
            <p className="text-muted-foreground text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-gold hover:text-gold-light transition-colors font-medium">
                Sign in
              </Link>
            </p>

            <a
              href="https://t.me/kuberpanelgroup"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-gold transition-colors"
            >
              <MessageCircle size={16} />
              Contact Administrator
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
