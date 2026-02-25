import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Key, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { useActivateWithCode } from '../hooks/useQueries';

export default function ActivationPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const userId = localStorage.getItem('kuber_user_id') || '';
  const activateMutation = useActivateWithCode();

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!code.trim()) {
      setError('Please enter your activation code.');
      return;
    }
    try {
      await activateMutation.mutateAsync({ userId, code: code.trim() });
      setSuccess(true);
      setTimeout(() => navigate({ to: '/dashboard' }), 2000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Invalid activation code')) {
        setError('Invalid activation code. Please check and try again.');
      } else if (msg.includes('No activation code assigned')) {
        setError('No activation code has been assigned to your account. Please contact the administrator.');
      } else {
        setError(msg);
      }
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-navy px-4 py-8"
      style={{
        backgroundImage: 'url(/assets/generated/splash-bg.dim_1080x1920.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-navy/80" />

      <div className="relative z-10 w-full max-w-sm">
        {/* Back button */}
        <button
          onClick={() => navigate({ to: '/login' })}
          className="flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </button>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gold/20 border border-gold/30 flex items-center justify-center mb-4">
            <Key className="w-10 h-10 text-gold" />
          </div>
          <h1 className="text-2xl font-bold text-gold">Activate Account</h1>
          <p className="text-white/50 text-sm mt-2 text-center">
            Enter the activation code provided by your administrator
          </p>
        </div>

        {success ? (
          <div className="bg-green-500/20 border border-green-500/40 rounded-2xl p-6 text-center">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <h2 className="text-green-400 font-bold text-lg">Account Activated!</h2>
            <p className="text-white/60 text-sm mt-2">Redirecting to dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4">
            <div>
              <label className="block text-white/70 text-sm mb-1.5 font-medium">Activation Code</label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="e.g. KP-ABC123-XYZ456"
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-gold/60 focus:bg-white/15 transition-all font-mono tracking-wider"
              />
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span className="text-red-300 text-sm">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={activateMutation.isPending}
              className="w-full bg-gold text-navy font-bold py-3.5 rounded-xl hover:bg-gold/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 text-base"
            >
              {activateMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-navy/40 border-t-navy rounded-full animate-spin" />
              ) : (
                <Key className="w-5 h-5" />
              )}
              {activateMutation.isPending ? 'Activating...' : 'Activate Account'}
            </button>
          </form>
        )}

        {/* Contact admin link */}
        <div className="mt-6 text-center">
          <p className="text-white/30 text-xs mb-2">Don't have an activation code?</p>
          <a
            href="https://t.me/kuberpanelgroup"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold text-sm hover:text-gold/80 transition-colors underline underline-offset-2"
          >
            Contact Administrator on Telegram
          </a>
        </div>
      </div>
    </div>
  );
}
