import { cn } from '../../lib/utils';
import { getRarityLabel } from '../../utils/calculator';
import type { Equipment } from '../../types';

interface EquipmentCardProps {
  item: Equipment;
  onClick?: () => void;
  showPrice?: boolean;
  showAction?: boolean;
  actionLabel?: string;
  actionVariant?: 'primary' | 'gold' | 'frost' | 'ghost';
  onAction?: (e?: any) => void;
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export default function EquipmentCard({
  item,
  onClick,
  showPrice = false,
  showAction = false,
  actionLabel = '选择',
  actionVariant = 'primary',
  onAction,
  selected = false,
  disabled = false,
  compact = false,
}: EquipmentCardProps) {
  const rarity = getRarityLabel(item.rarity);
  const btnClass = {
    primary: 'magic-btn-primary',
    gold: 'magic-btn-gold',
    frost: 'magic-btn-frost',
    ghost: 'magic-btn-ghost',
  }[actionVariant];

  const typeIcons: Record<string, string> = {
    helmet: '🪖',
    hose: '🧵',
    extinguisher: '🧯',
    magic_tool: '🪄',
    blueprint: '📜',
  };

  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={cn(
        'magic-card p-3 cursor-pointer transition-all duration-300 group relative',
        selected ? 'flame-border scale-[1.02]' : 'hover:scale-[1.01] hover:shadow-flame',
        disabled && 'opacity-50 cursor-not-allowed',
        compact && 'p-2.5'
      )}
    >
      <div className={cn('flex items-start gap-3', compact && 'gap-2')}>
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-abyss-700 to-abyss-600 border border-gray-600/40 flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">
          {typeIcons[item.type] ?? '🎒'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-bold text-white text-sm truncate">{item.name}</h4>
            <span className={cn('tag', rarity.className)}>{rarity.label}</span>
            {item.isEquipped && (
              <span className="tag bg-frost-500/30 text-frost-300 border border-frost-400/40">已装备</span>
            )}
          </div>
          {!compact && (
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.description}</p>
          )}
          <div className={cn('flex items-center justify-between mt-2', compact && 'mt-1.5')}>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-ember-300 font-bold">+{item.efficiencyBonus}% 效率</span>
              {showPrice && item.price > 0 && (
                <span className="text-frost-300 font-bold">{item.price.toLocaleString()} 💰</span>
              )}
            </div>
            {showAction && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAction?.();
                }}
                className={cn('magic-btn text-xs py-1.5 px-3', btnClass)}
              >
                {actionLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
