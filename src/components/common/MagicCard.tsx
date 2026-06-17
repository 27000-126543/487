import { cn } from '../../lib/utils';
import type { ReactNode } from 'react';

interface MagicCardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  glow?: 'flame' | 'gold' | 'frost' | 'none';
  headerRight?: ReactNode;
}

export default function MagicCard({
  children,
  className = '',
  title,
  subtitle,
  icon,
  glow = 'none',
  headerRight,
}: MagicCardProps) {
  const glowMap = {
    flame: 'shadow-flame',
    gold: 'shadow-gold',
    frost: 'shadow-frost',
    none: '',
  };
  return (
    <div className={cn('magic-card p-5', glowMap[glow], className)}>
      {(title || icon) && (
        <div className="flex items-start justify-between mb-4 pb-3 border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-flame-500 to-ember-400 flex items-center justify-center text-white shadow-lg">
                {icon}
              </div>
            )}
            <div>
              {title && <h3 className="text-lg font-display font-bold text-white">{title}</h3>}
              {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {headerRight && <div>{headerRight}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
