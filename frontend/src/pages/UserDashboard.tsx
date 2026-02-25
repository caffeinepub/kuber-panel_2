import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Building2, Gamepad2, TrendingUp, Landmark, BarChart3,
  DollarSign, Activity, ArrowUpCircle, KeyRound, HeadphonesIcon,
  History, LogOut, User
} from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import { useAppContext } from '../context/AppContext';
import { useIsCallerApproved } from '../hooks/useQueries';

export default function UserDashboard() {
  const navigate = useNavigate();
  const { userEmail, userId, logout } = useAppContext();
  const { data: isApproved } = useIsCallerApproved();

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  const guardedNavigate = (to: string) => {
    if (!isApproved && to !== '/activation' && to !== '/contact-support') {
      navigate({ to: '/activation' });
    } else {
      navigate({ to });
    }
  };

  const cards = [
    { icon: Building2, label: 'Add Bank Account', to: '/add-bank-account', color: 'gold' as const },
    { icon: Gamepad2, label: 'Gaming Fund', percentage: '15%', to: '/fund/gaming', color: 'green' as const },
    { icon: TrendingUp, label: 'Stock Fund', percentage: '30%', to: '/fund/stock', color: 'blue' as const },
    { icon: Landmark, label: 'Political Fund', percentage: '30%', to: '/fund/political', color: 'purple' as const },
    { icon: BarChart3, label: 'Mixed Fund', percentage: '25%', to: '/fund/mixed', color: 'teal' as const },
    { icon: DollarSign, label: 'My Commission', to: '/my-commission', color: 'gold' as const },
    { icon: Activity, label: 'Live Fund Activity', to: '/fund-activity', color: 'green' as const },
    { icon: ArrowUpCircle, label: 'Withdrawal', to: '/withdrawal', color: 'blue' as const },
    { icon: KeyRound, label: 'Activation', to: '/activation', color: 'gold' as const },
    { icon: HeadphonesIcon, label: 'Contact Support', to: '/contact-support', color: 'teal' as const },
    { icon: History, label: 'Withdrawal History', to: '/withdrawal-history', color: 'purple' as const },
  ];

  return (
    <div className="page-bg min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-navy-dark/95 backdrop-blur-sm border-b border-gold/10">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-gold/40 overflow-hidden">
              <img src="/assets/generated/kuber-logo.dim_512x512.png" alt="Kuber" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="font-cinzel text-base font-bold gold-gradient-text leading-none">KUBER PANEL</h1>
              <p className="text-muted-foreground text-xs mt-0.5 truncate max-w-[160px]">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isApproved && (
              <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400">
                Not Activated
              </span>
            )}
            {isApproved && (
              <span className="text-xs px-2 py-1 rounded-full bg-green-500/10 border border-green-500/30 text-green-400">
                Active
              </span>
            )}
            <button
              onClick={handleLogout}
              className="w-9 h-9 rounded-xl border border-gold/20 flex items-center justify-center text-muted-foreground hover:text-red-400 hover:border-red-400/30 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Welcome Banner */}
        <div className="kuber-card p-5 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center">
              <User size={28} className="text-gold" />
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Welcome back,</p>
              <h2 className="font-cinzel text-xl font-bold gold-gradient-text">{userEmail?.split('@')[0]}</h2>
              <p className="text-muted-foreground text-xs mt-0.5">ID: {userId}</p>
            </div>
          </div>

          {!isApproved && (
            <div className="mt-4 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
              <p className="text-yellow-400 text-sm">
                ⚠️ Your account is not activated. Please enter your activation code to access all features.
              </p>
              <button
                onClick={() => navigate({ to: '/activation' })}
                className="mt-2 text-xs text-gold underline hover:text-gold-light"
              >
                Activate Now →
              </button>
            </div>
          )}
        </div>

        {/* Dashboard Grid */}
        <div className="mb-4">
          <h3 className="font-cinzel text-sm font-semibold text-gold/60 tracking-widest uppercase mb-4">Dashboard Options</h3>
          <div className="dashboard-grid">
            {cards.map((card, idx) => (
              <DashboardCard
                key={idx}
                icon={card.icon}
                label={card.label}
                percentage={card.percentage}
                onClick={() => guardedNavigate(card.to)}
                color={card.color}
                locked={!isApproved && card.to !== '/activation' && card.to !== '/contact-support'}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-muted-foreground text-xs border-t border-gold/10 mt-4">
        <p>© {new Date().getFullYear()} Kuber Panel. All rights reserved.</p>
        <p className="mt-1">
          Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold/60 hover:text-gold transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
