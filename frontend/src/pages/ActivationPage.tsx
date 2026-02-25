import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Key, AlertCircle, Loader2, CheckCircle, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useActivateWithCode, useGetSupportLinks } from '../hooks/useQueries';

export default function ActivationPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const userId = localStorage.getItem('userId') ?? '';
  const activateMutation = useActivateWithCode();
  const { data: supportLinks } = useGetSupportLinks();
  const telegramLink = supportLinks?.[0] || 'https://t.me/kuberpanelgroup';

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (!userId) {
      navigate({ to: '/login' });
      return;
    }
    try {
      await activateMutation.mutateAsync({ userId, code: code.trim() });
      setSuccessMsg('Account activated successfully! Redirecting...');
      setTimeout(() => navigate({ to: '/dashboard' }), 1500);
    } catch {
      // error shown via mutation state
    }
  };

  const rawError = (activateMutation.error as Error)?.message ?? '';

  const errorMessage = activateMutation.isError
    ? rawError.includes('already been used')
      ? 'This activation code has already been used. Please contact the administrator for a new code.'
      : rawError.includes('not found') || rawError.includes('not found')
      ? 'Activation code not found. Please check the code and try again.'
      : rawError.includes('not associated')
      ? 'Your account is not linked. Please log in again.'
      : rawError.includes('Unauthorized')
      ? 'Session expired. Please log in again.'
      : 'Invalid activation code. Please check the code or contact your administrator.'
    : null;

  const isAlreadyUsed = rawError.includes('already been used');

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        backgroundImage: 'url(/assets/generated/splash-bg.dim_1080x1920.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src="/assets/generated/kuber-logo.dim_512x512.png"
            alt="Kuber Panel"
            className="w-20 h-20 mx-auto rounded-full border-2 border-gold/40 shadow-lg mb-4"
          />
          <h1 className="text-gold text-2xl font-bold tracking-wide">Kuber Panel</h1>
          <p className="text-gold/60 text-sm mt-1">Account Activation</p>
        </div>

        {/* Card */}
        <div className="kuber-card p-6 space-y-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mx-auto mb-3">
              <Key className="w-6 h-6 text-gold" />
            </div>
            <h2 className="text-gold font-semibold text-lg">Enter Activation Code</h2>
            <p className="text-gold/50 text-sm mt-1">
              Contact your administrator to get your activation code.
            </p>
          </div>

          {successMsg ? (
            <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 rounded-lg px-4 py-3">
              <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
              <p className="text-green-400 text-sm">{successMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <div className="space-y-1">
                <Label className="text-gold/80 text-sm">Activation Code</Label>
                <Input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    // Reset error when user types a new code
                    if (activateMutation.isError) activateMutation.reset();
                  }}
                  placeholder="Enter your activation code"
                  className="navy-input text-center tracking-widest font-mono text-lg"
                  autoComplete="off"
                  disabled={activateMutation.isPending}
                />
              </div>

              {errorMessage && (
                <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-3">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-red-400 text-sm">{errorMessage}</p>
                    {isAlreadyUsed && (
                      <a
                        href={telegramLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-gold/70 hover:text-gold text-xs underline transition-colors"
                      >
                        <MessageCircle className="w-3 h-3" />
                        Contact Administrator on Telegram
                      </a>
                    )}
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={!code.trim() || activateMutation.isPending}
                className="gold-btn w-full"
              >
                {activateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Activating...
                  </>
                ) : (
                  'Activate Account'
                )}
              </Button>
            </form>
          )}

          {/* Contact Admin */}
          <div className="border-t border-gold/10 pt-4 text-center">
            <p className="text-gold/40 text-xs mb-2">Don't have an activation code?</p>
            <a
              href={telegramLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-gold/70 hover:text-gold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Contact Administrator on Telegram
            </a>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gold/20 text-xs mt-6">
          © {new Date().getFullYear()} Kuber Panel · Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-gold/40"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
