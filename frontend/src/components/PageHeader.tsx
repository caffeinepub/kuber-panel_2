import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, LogOut } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface PageHeaderProps {
  title: string;
  showBack?: boolean;
  backTo?: string;
  showLogout?: boolean;
}

export default function PageHeader({ title, showBack = true, backTo, showLogout = false }: PageHeaderProps) {
  const navigate = useNavigate();
  const { logout } = useAppContext();

  const handleBack = () => {
    if (backTo) {
      navigate({ to: backTo });
    } else {
      window.history.back();
    }
  };

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  return (
    <header className="sticky top-0 z-50 bg-navy-dark/95 backdrop-blur-sm border-b border-gold/10">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={handleBack}
              className="w-9 h-9 rounded-xl border border-gold/20 flex items-center justify-center text-gold/70 hover:text-gold hover:border-gold/40 transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <h1 className="font-cinzel text-lg font-bold gold-gradient-text">{title}</h1>
        </div>

        {showLogout && (
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-red-400 transition-colors"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
}
