import React from 'react';
import { LucideIcon } from 'lucide-react';

interface DashboardCardProps {
  icon: LucideIcon;
  label: string;
  percentage?: string;
  subtitle?: string;
  onClick: () => void;
  color?: 'gold' | 'green' | 'blue' | 'purple' | 'red' | 'teal';
  locked?: boolean;
}

const colorMap = {
  gold: 'from-yellow-900/30 to-amber-900/20 border-gold/30 hover:border-gold/60',
  green: 'from-green-900/30 to-emerald-900/20 border-green-500/30 hover:border-green-400/60',
  blue: 'from-blue-900/30 to-indigo-900/20 border-blue-500/30 hover:border-blue-400/60',
  purple: 'from-purple-900/30 to-violet-900/20 border-purple-500/30 hover:border-purple-400/60',
  red: 'from-red-900/30 to-rose-900/20 border-red-500/30 hover:border-red-400/60',
  teal: 'from-teal-900/30 to-cyan-900/20 border-teal-500/30 hover:border-teal-400/60',
};

const iconColorMap = {
  gold: 'text-gold',
  green: 'text-green-400',
  blue: 'text-blue-400',
  purple: 'text-purple-400',
  red: 'text-red-400',
  teal: 'text-teal-400',
};

const percentColorMap = {
  gold: 'text-gold bg-gold/10 border-gold/20',
  green: 'text-green-400 bg-green-400/10 border-green-400/20',
  blue: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  red: 'text-red-400 bg-red-400/10 border-red-400/20',
  teal: 'text-teal-400 bg-teal-400/10 border-teal-400/20',
};

export default function DashboardCard({
  icon: Icon,
  label,
  percentage,
  subtitle,
  onClick,
  color = 'gold',
  locked = false,
}: DashboardCardProps) {
  return (
    <button
      onClick={onClick}
      className={`
        relative w-full aspect-square flex flex-col items-center justify-center gap-2 p-4
        rounded-2xl border bg-gradient-to-br transition-all duration-250 cursor-pointer
        ${colorMap[color]}
        ${locked ? 'opacity-60' : 'hover:-translate-y-1 hover:shadow-lg active:scale-95'}
      `}
    >
      {locked && (
        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-muted/50 flex items-center justify-center">
          <span className="text-xs">🔒</span>
        </div>
      )}

      {percentage && (
        <span className={`absolute top-2 left-2 text-xs font-bold px-2 py-0.5 rounded-full border ${percentColorMap[color]}`}>
          {percentage}
        </span>
      )}

      <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-white/5 ${iconColorMap[color]}`}>
        <Icon size={26} strokeWidth={1.5} />
      </div>

      <div className="text-center">
        <p className="text-foreground text-xs font-semibold leading-tight font-inter">{label}</p>
        {subtitle && <p className="text-muted-foreground text-xs mt-0.5">{subtitle}</p>}
      </div>
    </button>
  );
}
