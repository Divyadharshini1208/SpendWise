import React from 'react';
import { Sparkles, TrendingUp, AlertTriangle, Info, CheckCircle2, Lightbulb } from 'lucide-react';

export const InsightCard = ({ insight }) => {
  const { type, title, description } = insight;

  const typeConfig = {
    warning: {
      border: 'border-rose-500/30',
      bg: 'bg-rose-500/5 dark:bg-rose-950/20',
      icon: AlertTriangle,
      iconColor: 'text-rose-600 dark:text-rose-400'
    },
    alert: {
      border: 'border-amber-500/30',
      bg: 'bg-amber-500/5 dark:bg-amber-950/20',
      icon: AlertTriangle,
      iconColor: 'text-amber-600 dark:text-amber-400'
    },
    positive: {
      border: 'border-emerald-500/30',
      bg: 'bg-emerald-500/5 dark:bg-emerald-950/20',
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 dark:text-emerald-400'
    },
    negative: {
      border: 'border-violet-500/30',
      bg: 'bg-violet-500/5 dark:bg-violet-950/20',
      icon: TrendingUp,
      iconColor: 'text-violet-600 dark:text-violet-400'
    },
    suggestion: {
      border: 'border-violet-500/30',
      bg: 'bg-violet-500/5 dark:bg-violet-950/20',
      icon: Lightbulb,
      iconColor: 'text-violet-600 dark:text-violet-400'
    },
    info: {
      border: 'border-sky-500/30',
      bg: 'bg-sky-500/5 dark:bg-sky-950/20',
      icon: Info,
      iconColor: 'text-sky-600 dark:text-sky-400'
    }
  };

  const config = typeConfig[type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <div className={`p-4 rounded-xl border ${config.border} ${config.bg} transition-all flex items-start gap-3.5`}>
      <div className={`p-2 rounded-lg bg-white shadow-xs shrink-0 ${config.iconColor}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <div className="flex items-center gap-1.5 mb-1">
          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            {title}
          </h4>
          <Sparkles className="w-3 h-3 text-violet-500 opacity-70" />
        </div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
};
