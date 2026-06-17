import { Clock, TrendingUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { getRoleLabel, getStatusLabel, formatTime } from '../../utils/calculator';
import type { Member, GuildMember } from '../../types';

interface MemberCardProps {
  member: Member | GuildMember;
  type?: 'station' | 'guild';
  onClick?: () => void;
  showPromote?: boolean;
  onPromote?: () => void;
  canPromote?: boolean;
}

export default function MemberCard({
  member,
  type = 'station',
  onClick,
  showPromote = false,
  onPromote,
  canPromote = false,
}: MemberCardProps) {
  const role = 'role' in member ? getRoleLabel(member.role) : { label: '成员', className: '' };
  const hasStatus = 'status' in member;
  const status = hasStatus ? getStatusLabel(member.status) : null;

  return (
    <div
      onClick={onClick}
      className={cn(
        'magic-card p-3 transition-all duration-300',
        onClick && 'cursor-pointer hover:shadow-flame hover:scale-[1.01]'
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-abyss-600 to-abyss-700 border-2 border-ember-400/40 flex items-center justify-center text-2xl shadow-lg">
            {member.avatar}
          </div>
          {status && (
            <div
              className={cn(
                'absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-abyss-800',
                hasStatus && member.status === 'on_mission' ? 'bg-flame-400 animate-pulse' :
                hasStatus && member.status === 'resting' ? 'bg-gray-400' : 'bg-frost-400'
              )}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-white truncate">{member.name}</span>
            {status && (
              <span className={cn('tag text-[10px]', status.className)}>{status.label}</span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={cn('tag text-[10px]', role.className)}>{role.label}</span>
            {'skillLevel' in member && (
              <span className="level-bar">Lv.{member.skillLevel}</span>
            )}
            {'restTimer' in member && member.status === 'resting' && member.restTimer > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-frost-300 font-mono">
                <Clock className="w-3 h-3" />
                {formatTime(member.restTimer)}
              </span>
            )}
            {type === 'guild' && 'fireContribution' in member && (
              <span className="text-xs text-ember-300">🔥{member.fireContribution}次</span>
            )}
          </div>
          {type === 'guild' && 'coinContribution' in member && (
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
              <span>💰 {(member.coinContribution / 1000).toFixed(1)}K</span>
              <span>⚒️ {(member.materialContribution / 1000).toFixed(1)}K</span>
            </div>
          )}
        </div>
        {showPromote && canPromote && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPromote?.();
            }}
            className="magic-btn-gold text-xs py-1.5 px-3"
          >
            晋升
          </button>
        )}
      </div>
    </div>
  );
}
