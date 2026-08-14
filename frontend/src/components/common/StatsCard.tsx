import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: string;
  color?: 'indigo' | 'emerald' | 'blue' | 'purple' | 'amber' | 'rose';
}

const colorStyles = {
  indigo: {
    bg: 'bg-indigo-50 text-indigo-600',
    border: 'border-slate-200',
  },
  emerald: {
    bg: 'bg-emerald-50 text-emerald-600',
    border: 'border-slate-200',
  },
  blue: {
    bg: 'bg-blue-50 text-blue-600',
    border: 'border-slate-200',
  },
  purple: {
    bg: 'bg-purple-50 text-purple-600',
    border: 'border-slate-200',
  },
  amber: {
    bg: 'bg-amber-50 text-amber-600',
    border: 'border-slate-200',
  },
  rose: {
    bg: 'bg-rose-50 text-rose-600',
    border: 'border-slate-200',
  },
};

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  color = 'indigo',
}: StatsCardProps) {
  const styles = colorStyles[color];

  return (
    <div className={`p-5 rounded-xl border ${styles.border} bg-white shadow-xs`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${styles.bg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        {trend && (
          <span className="text-xs font-medium text-emerald-600">
            {trend}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      )}
    </div>
  );
}
