import { cn } from '../../lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  variant?: 'flame' | 'gold' | 'frost';
  showLabel?: boolean;
  label?: string;
  height?: string;
  className?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  variant = 'flame',
  showLabel = false,
  label,
  height,
  className = '',
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const variantMap = {
    flame: 'progress-flame',
    gold: 'progress-gold',
    frost: 'progress-frost',
  };
  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5 text-xs text-gray-400">
          <span>{label}</span>
          <span className="font-mono text-white">{Math.round(pct)}%</span>
        </div>
      )}
      <div className="progress-bar" style={height ? { height } : undefined}>
        <div
          className={cn('progress-fill', variantMap[variant])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
