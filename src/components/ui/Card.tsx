import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className, hover = false, onClick }: CardProps) {
  const Component = hover ? motion.div : 'div';
  return (
    <Component
      {...(hover ? { whileHover: { y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' } } : {})}
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6',
        hover && 'cursor-pointer transition-shadow',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </Component>
  );
}

export function StatCard({ label, value, icon, trend, color = 'primary' }: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: string; positive: boolean };
  color?: string;
}) {
  const colors: Record<string, string> = {
    primary: 'from-primary-500 to-cyan-500',
    emerald: 'from-emerald-500 to-teal-500',
    violet: 'from-violet-500 to-purple-500',
    amber: 'from-amber-500 to-orange-500',
    rose: 'from-rose-500 to-pink-500',
    blue: 'from-blue-500 to-indigo-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 rounded-full bg-gradient-to-br opacity-10" style={{ backgroundImage: `linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))` }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
          {trend && (
            <p className={cn('mt-1 text-xs font-medium', trend.positive ? 'text-emerald-600' : 'text-red-500')}>
              {trend.positive ? '↑' : '↓'} {trend.value}
            </p>
          )}
        </div>
        <div className={cn('p-3 rounded-xl bg-gradient-to-br text-white', colors[color])}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
