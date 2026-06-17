import { useEffect, useState, useMemo } from 'react';
import {
  Siren,
  Droplets,
  Shield,
  Hammer,
  Users,
  Clock,
  AlertTriangle,
  Flame,
  TrendingUp,
  Users2,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import ProgressBar from '../components/common/ProgressBar';
import {
  formatTime,
  getStrategyEffectiveness,
  getStatusLabel,
} from '../utils/calculator';
import type { Strategy } from '../types';
import { cn } from '../lib/utils';

const strategies: {
  key: Strategy;
  name: string;
  desc: string;
  icon: any;
  color: string;
  gradient: string;
}[] = [
  {
    key: 'water',
    name: '水攻',
    desc: '传统高压水龙，适合建筑与森林火灾',
    icon: Droplets,
    color: 'frost',
    gradient: 'from-frost-500 to-frost-300',
  },
  {
    key: 'magic_isolate',
    name: '魔法隔离',
    desc: '奥术屏障切断火源，对魔法烈焰奇效',
    icon: Shield,
    color: 'arcane',
    gradient: 'from-arcane-500 to-arcane-300',
  },
  {
    key: 'breach',
    name: '破拆救援',
    desc: '强行突入救人，地下矿洞推荐',
    icon: Hammer,
    color: 'gold',
    gradient: 'from-ember-500 to-flame-300',
  },
];

export default function FireResponse() {
  const {
    fireEvents,
    fireStation,
    selectedFireId,
    setSelectedFire,
    dispatchTeam,
  } = useGameStore();
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy>('water');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'assigned' | 'resolved'>('all');

  const selectedFire = useMemo(
    () => fireEvents.find((f) => f.id === selectedFireId) ?? fireEvents.find((f) => f.status === 'active') ?? null,
    [fireEvents, selectedFireId]
  );

  useEffect(() => {
    if (selectedFire && !selectedFireId) {
      setSelectedFire(selectedFire.id);
    }
    setSelectedMembers([]);
  }, [selectedFire?.id]);

  const filteredEvents = fireEvents.filter((f) => {
    if (filter === 'all') return true;
    if (filter === 'active') return f.status === 'active';
    if (filter === 'assigned') return f.status === 'assigned';
    if (filter === 'resolved') return f.status === 'resolved' || f.status === 'failed';
    return true;
  });

  const strategyEffects = selectedFire
    ? strategies.map((s) => ({ ...s, eff: getStrategyEffectiveness(s.key, selectedFire.type) }))
    : [];

  const idleMembers = fireStation.members.filter((m) => m.status === 'idle');
  const restingMembers = fireStation.members.filter((m) => m.status === 'resting');
  const canDispatch = selectedFire?.status === 'active' && selectedMembers.length > 0;

  const handleDispatch = () => {
    if (!selectedFire || !canDispatch) return;
    dispatchTeam(selectedFire.id, selectedMembers, selectedStrategy);
    setSelectedMembers([]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-black magic-title flex items-center gap-3">
            <span className="animate-flame-flicker">🔥</span>
            火情响应中心
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            实时监控全城火情，派遣最精锐的队伍与最优策略
          </p>
        </div>
        <div className="flex gap-1.5 p-1.5 rounded-xl bg-abyss-800/60 border border-gray-700/40 flex-wrap">
          {[
            { k: 'all', l: '全部', c: fireEvents.length },
            { k: 'active', l: '待响应', c: fireEvents.filter((f) => f.status === 'active').length },
            { k: 'assigned', l: '进行中', c: fireEvents.filter((f) => f.status === 'assigned').length },
            { k: 'resolved', l: '已处理', c: fireEvents.filter((f) => f.status === 'resolved' || f.status === 'failed').length },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setFilter(t.k as typeof filter)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-1.5',
                filter === t.k
                  ? 'bg-flame-gradient text-white shadow-flame font-bold'
                  : 'text-gray-400 hover:text-white hover:bg-abyss-700/50'
              )}
            >
              {t.l}
              <span className={cn('text-xs px-1.5 py-0.5 rounded', filter === t.k ? 'bg-white/20' : 'bg-abyss-600/60')}>
                {t.c}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1 space-y-3 max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
          {filteredEvents.map((f) => {
            const status = getStatusLabel(f.status);
            const isUrgent = f.level >= 4 || f.remainingTime < 180;
            const selected = selectedFire?.id === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedFire(f.id)}
                className={cn(
                  'w-full text-left p-4 rounded-2xl border-2 transition-all duration-300',
                  selected
                    ? 'border-transparent bg-abyss-700/70 scale-[1.01] shadow-flame'
                    : 'border-gray-700/40 bg-abyss-800/50 hover:border-flame-400/40 hover:bg-abyss-700/40',
                  selected && 'ring-1 ring-ember-300/60'
                )}
                style={
                  selected
                    ? {
                        background:
                          'linear-gradient(135deg, rgba(232,68,28,0.1), rgba(212,160,23,0.05), rgba(139,26,26,0.1))',
                      }
                    : undefined
                }
              >
                {selected && (
                  <div
                    className="absolute -inset-px rounded-2xl p-px pointer-events-none"
                    style={{
                      background: 'linear-gradient(135deg, #E8441C, #D4A017, #4FC3F7)',
                      WebkitMask:
                        'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      WebkitMaskComposite: 'xor',
                      maskComposite: 'exclude',
                    }}
                  />
                )}
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 shadow-lg',
                      isUrgent && f.status === 'active'
                        ? 'bg-gradient-to-br from-flame-600 to-flame-400 urgent-pulse'
                        : f.status === 'assigned'
                        ? 'bg-gradient-to-br from-ember-600 to-ember-400 animate-pulse'
                        : f.status === 'resolved'
                        ? 'bg-gradient-to-br from-frost-600/50 to-frost-400/50 opacity-70'
                        : 'bg-gradient-to-br from-abyss-600 to-abyss-700'
                    )}
                  >
                    {f.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-white truncate">{f.typeName}</h3>
                      <span className={cn('level-bar', isUrgent && 'animate-pulse')}>
                        Lv.{f.level}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
                      <span>{f.position.name}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span className={cn('tag text-[10px]', status.className)}>
                        {status.label}
                      </span>
                      <span
                        className={cn(
                          'flex items-center gap-0.5 font-mono font-bold',
                          isUrgent ? 'text-flame-300 animate-pulse' : 'text-ember-300'
                        )}
                      >
                        <Clock className="w-3 h-3" />
                        {formatTime(f.remainingTime)}
                      </span>
                      <span className="text-frost-300 flex items-center gap-0.5">
                        <Users2 className="w-3 h-3" />
                        {f.trappedPeople}
                      </span>
                    </div>
                    {f.status === 'assigned' && (
                      <div className="mt-2">
                        <ProgressBar
                          value={f.progress}
                          variant="frost"
                          label="灭火进度"
                          showLabel
                          height="5px"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
          {filteredEvents.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              <Flame className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <div className="text-sm">暂无此类火情记录</div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          {selectedFire ? (
            <>
              <MagicCard
                glow={selectedFire.level >= 4 ? 'flame' : selectedFire.status === 'assigned' ? 'gold' : 'none'}
                title={`${selectedFire.icon} ${selectedFire.typeName}`}
                subtitle={`${selectedFire.position.name} · 威胁等级 Lv.${selectedFire.level}`}
                icon={
                  selectedFire.level >= 4 ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <Siren className="w-5 h-5" />
                  )
                }
                headerRight={
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'tag text-xs',
                        getStatusLabel(selectedFire.status).className
                      )}
                    >
                      {getStatusLabel(selectedFire.status).label}
                    </span>
                  </div>
                }
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                  {[
                    {
                      label: '剩余时间',
                      value: formatTime(selectedFire.remainingTime),
                      icon: Clock,
                      color:
                        selectedFire.remainingTime < 180
                          ? 'text-flame-300 animate-pulse'
                          : 'text-ember-300',
                      urgent: selectedFire.remainingTime < 180,
                    },
                    {
                      label: '被困人员',
                      value: `${selectedFire.trappedPeople}`,
                      icon: Users2,
                      color: 'text-frost-300',
                    },
                    {
                      label: '蔓延速度',
                      value: `${selectedFire.spreadSpeed.toFixed(1)}x`,
                      icon: TrendingUp,
                      color:
                        selectedFire.spreadSpeed >= 2 ? 'text-flame-300' : 'text-ember-300',
                    },
                    {
                      label: '任务进度',
                      value: `${Math.round(selectedFire.progress)}%`,
                      icon: ShieldCheck,
                      color:
                        selectedFire.progress >= 70
                          ? 'text-frost-300'
                          : selectedFire.progress >= 30
                          ? 'text-ember-300'
                          : 'text-flame-300',
                    },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className={cn(
                        'p-3 rounded-xl bg-abyss-700/50 border border-gray-700/50',
                        m.urgent && 'urgent-pulse border-flame-500/40'
                      )}
                    >
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5">
                        <m.icon className="w-3 h-3" />
                        {m.label}
                      </div>
                      <div className={cn('text-2xl font-black font-mono', m.color)}>
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-4">
                  <ProgressBar
                    value={selectedFire.totalTime - selectedFire.remainingTime}
                    max={selectedFire.totalTime}
                    variant="flame"
                    label="时间消耗"
                    showLabel
                  />
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-abyss-700/60 to-abyss-600/40 border border-ember-400/20">
                  <div className="text-xs text-gray-400 mb-1">预计奖励</div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-ember-300 font-bold">
                      🏆 {selectedFire.rewards.points} 积分
                    </div>
                    <div className="flex items-center gap-1.5 text-flame-300 font-bold">
                      💰 {selectedFire.rewards.coins.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1.5 text-frost-300 font-bold">
                      ⚒️ {selectedFire.rewards.materials} 材料
                    </div>
                  </div>
                </div>
              </MagicCard>

              {selectedFire.status === 'active' && (
                <>
                  <MagicCard
                    title="策略选择"
                    subtitle="选择最适合当前火情的作战策略"
                    icon={<Shield className="w-5 h-5" />}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {strategyEffects.map((s) => {
                        const selected = selectedStrategy === s.key;
                        return (
                          <button
                            key={s.key}
                            onClick={() => setSelectedStrategy(s.key)}
                            className={cn(
                              'relative p-4 rounded-2xl text-left border-2 transition-all duration-300 overflow-hidden group',
                              selected
                                ? 'border-transparent scale-[1.01] shadow-gold'
                                : 'border-gray-700/50 bg-abyss-700/40 hover:border-gray-600/50 hover:bg-abyss-600/40'
                            )}
                          >
                            {selected && (
                              <div
                                className={cn(
                                  'absolute inset-0 bg-gradient-to-br opacity-20',
                                  s.gradient
                                )}
                              />
                            )}
                            {selected && (
                              <div
                                className="absolute -inset-px rounded-2xl p-px pointer-events-none"
                                style={{
                                  background:
                                    s.key === 'water'
                                      ? 'linear-gradient(135deg, #29B6F6, #81D4FA)'
                                      : s.key === 'magic_isolate'
                                      ? 'linear-gradient(135deg, #8E24AA, #CE93D8)'
                                      : 'linear-gradient(135deg, #E8441C, #D4A017)',
                                  WebkitMask:
                                    'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                                  WebkitMaskComposite: 'xor',
                                  maskComposite: 'exclude',
                                }}
                              />
                            )}
                            <div className="relative">
                              <div
                                className={cn(
                                  'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-white mb-3 shadow-lg',
                                  s.gradient
                                )}
                              >
                                <s.icon className="w-6 h-6" />
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="font-bold text-white">{s.name}</div>
                                <span
                                  className={cn(
                                    'tag text-[10px] font-bold',
                                    s.eff.multiplier >= 1.3
                                      ? 'tag-legendary'
                                      : s.eff.multiplier >= 1.1
                                      ? 'tag-epic'
                                      : s.eff.multiplier >= 0.9
                                      ? 'tag-rare'
                                      : 'tag-common'
                                  )}
                                >
                                  {s.eff.label}
                                </span>
                              </div>
                              <p className="text-xs text-gray-400 mt-1.5 min-h-[32px]">
                                {s.desc}
                              </p>
                              <div className="mt-3 pt-2 border-t border-gray-700/50 flex items-center justify-between">
                                <span className="text-xs text-gray-400">效果倍率</span>
                                <span
                                  className={cn(
                                    'font-mono font-black text-lg',
                                    s.eff.multiplier >= 1.3
                                      ? 'text-ember-300 ember-glow-text'
                                      : s.eff.multiplier >= 1
                                      ? 'text-frost-300'
                                      : 'text-flame-300'
                                  )}
                                >
                                  x{s.eff.multiplier.toFixed(1)}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </MagicCard>

                  <MagicCard
                    title="派遣队伍"
                    subtitle={`选择消防员（已选 ${selectedMembers.length} 人 / 待命 ${idleMembers.length} 人）`}
                    icon={<Users className="w-5 h-5" />}
                    headerRight={
                      <button
                        onClick={() =>
                          setSelectedMembers(
                            idleMembers.map((m) => m.id).slice(0, 3)
                          )
                        }
                        className="magic-btn-ghost text-xs py-1.5 px-3"
                        disabled={idleMembers.length === 0}
                      >
                        快速选择
                      </button>
                    }
                  >
                    {restingMembers.length > 0 && (
                      <div className="mb-4 p-3 rounded-xl bg-frost-500/10 border border-frost-400/30">
                        <div className="text-xs text-frost-300 font-bold mb-2 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          休整中队员 ({restingMembers.length}人)
                          <span className="text-gray-500 font-normal ml-2">任务完成后自动进入休整，倒计时结束恢复待命</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {restingMembers.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-abyss-700/60 border border-frost-400/30"
                            >
                              <span className="text-lg">{m.avatar}</span>
                              <span className="text-xs font-medium text-white">{m.name}</span>
                              <span className="text-[10px] text-frost-300 font-mono flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatTime(m.restTimer)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {idleMembers.length === 0 ? (
                      <div className="text-center py-8 text-gray-500 text-sm">
                        所有人员均在任务中，请等待任务完成后再派遣
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                        {idleMembers.map((m) => {
                          const selected = selectedMembers.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              onClick={() =>
                                setSelectedMembers((prev) =>
                                  prev.includes(m.id)
                                    ? prev.filter((id) => id !== m.id)
                                    : [...prev, m.id]
                                )
                              }
                              className={cn(
                                'relative p-3 rounded-xl border-2 text-left transition-all duration-300',
                                selected
                                  ? 'border-ember-400 bg-ember-500/10 shadow-gold scale-[1.02]'
                                  : 'border-gray-700/50 bg-abyss-700/40 hover:border-ember-400/40 hover:bg-abyss-600/40'
                              )}
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-abyss-600 to-abyss-700 border border-gray-600/50 flex items-center justify-center text-xl flex-shrink-0">
                                  {m.avatar}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {m.name}
                                  </div>
                                  <div className="flex items-center gap-1 mt-0.5">
                                    <span className="level-bar text-[9px]">
                                      Lv.{m.skillLevel}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              {selected && (
                                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-ember-400 flex items-center justify-center shadow-gold">
                                  <ChevronRight className="w-3 h-3 text-abyss-900 rotate-[-90deg]" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-4 p-4 rounded-xl bg-abyss-700/50 border border-gray-700/50">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <div className="text-sm text-gray-400">
                            预计作战效率 ·{' '}
                            <span className="font-bold text-ember-300">
                              基于
                              {getStrategyEffectiveness(selectedStrategy, selectedFire.type).label}策略
                              计算
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            队员 {selectedMembers.length} 人 × 策略倍率 x
                            {getStrategyEffectiveness(selectedStrategy, selectedFire.type).multiplier.toFixed(1)}
                          </div>
                        </div>
                        <button
                          onClick={handleDispatch}
                          disabled={!canDispatch}
                          className={cn(
                            'magic-btn-gold py-3 px-6 text-base',
                            !canDispatch &&
                              'opacity-50 cursor-not-allowed hover:scale-100'
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <Siren className="w-5 h-5" />
                            派遣消防队 出发！
                          </span>
                        </button>
                      </div>
                    </div>
                  </MagicCard>
                </>
              )}

              {selectedFire.status === 'assigned' && (
                <MagicCard
                  glow="gold"
                  title="实时战况"
                  subtitle="前方实时传回的灭火数据"
                  icon={<Flame className="w-5 h-5 animate-pulse" />}
                >
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm font-bold text-white">灭火总进度</div>
                      <div className="text-2xl font-black magic-title font-mono">
                        {Math.round(selectedFire.progress)}%
                      </div>
                    </div>
                    <div className="relative h-8 rounded-full bg-abyss-700 overflow-hidden border border-gray-600/50">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-3"
                        style={{
                          width: `${selectedFire.progress}%`,
                          background:
                            'linear-gradient(90deg, #8B1A1A, #E8441C 50%, #D4A017 90%)',
                          boxShadow: '0 0 20px rgba(232,68,28,0.5)',
                        }}
                      >
                        {selectedFire.progress > 20 && (
                          <span className="text-xs font-bold text-white animate-pulse">
                            🔥
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    {['火势压制', '疏散进行', '现场控制'].map((phase, i) => {
                      const thresholds = [35, 70, 100];
                      const prevThresh = i > 0 ? thresholds[i - 1] : 0;
                      const active = selectedFire.progress >= prevThresh;
                      const done = selectedFire.progress >= thresholds[i];
                      return (
                        <div
                          key={phase}
                          className={cn(
                            'p-4 rounded-xl border-2 transition-all duration-500',
                            done
                              ? 'border-frost-400/60 bg-frost-500/15 shadow-frost'
                              : active
                              ? 'border-ember-400/60 bg-ember-500/10 animate-pulse'
                              : 'border-gray-700/50 bg-abyss-700/40'
                          )}
                        >
                          <div
                            className={cn(
                              'w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2',
                              done
                                ? 'bg-gradient-to-br from-frost-500 to-frost-300'
                                : active
                                ? 'bg-gradient-to-br from-ember-500 to-flame-400 animate-pulse'
                                : 'bg-abyss-600'
                            )}
                          >
                            <span className="text-lg">
                              {done ? '✓' : active ? '⚔️' : i + 1}
                            </span>
                          </div>
                          <div
                            className={cn(
                              'text-sm font-bold',
                              done
                                ? 'text-frost-300'
                                : active
                                ? 'text-ember-300'
                                : 'text-gray-500'
                            )}
                          >
                            {phase}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 p-4 rounded-xl bg-abyss-700/50 border border-gray-700/50">
                    <div className="text-xs text-gray-400 mb-3">参战队员状态</div>
                    <div className="flex flex-wrap gap-2">
                      {fireStation.members
                        .filter((m) => selectedFire.assignedTeams?.includes(m.id))
                        .map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-ember-500/15 border border-ember-400/40"
                          >
                            <span>{m.avatar}</span>
                            <span className="text-sm font-medium text-white">{m.name}</span>
                            <span className="w-2 h-2 rounded-full bg-frost-400 animate-pulse" />
                          </div>
                        ))}
                    </div>
                  </div>
                </MagicCard>
              )}

              {(selectedFire.status === 'resolved' || selectedFire.status === 'failed') && (
                <MagicCard
                  glow={selectedFire.status === 'resolved' ? 'frost' : 'flame'}
                  title={selectedFire.status === 'resolved' ? '🔥 火灾已成功扑灭' : '⚠️ 救援未成功'}
                  subtitle={selectedFire.status === 'resolved' ? '所有被困人员已安全救出' : '火势失控等待二次响应'}
                  icon={
                    selectedFire.status === 'resolved' ? <ShieldCheck className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />
                  }
                >
                  <div className="text-center py-6">
                    <div className="text-7xl mb-4 animate-float">
                      {selectedFire.status === 'resolved' ? '🏆' : '💔'}
                    </div>
                    <div className="text-xl font-display font-black magic-title mb-2">
                      {selectedFire.status === 'resolved' ? '任务完成！' : '救援失败'}
                    </div>
                    <div className="text-sm text-gray-400 mb-6">
                      {selectedFire.status === 'resolved'
                        ? `成功救援 ${selectedFire.trappedPeople} 名被困居民`
                        : `部分居民未能及时救出`}
                    </div>
                    {selectedFire.status === 'resolved' && (
                      <div className="inline-flex items-center gap-6 px-8 py-4 rounded-2xl bg-gradient-to-r from-ember-500/15 to-flame-500/15 border border-ember-400/40">
                        <div>
                          <div className="text-xs text-gray-400">获得积分</div>
                          <div className="text-2xl font-black text-ember-300 ember-glow-text">
                            +{selectedFire.rewards.points}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">获得金币</div>
                          <div className="text-2xl font-black text-flame-300 flame-glow-text">
                            +{selectedFire.rewards.coins.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">获得材料</div>
                          <div className="text-2xl font-black text-frost-300">
                            +{selectedFire.rewards.materials}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </MagicCard>
              )}
            </>
          ) : (
            <MagicCard>
              <div className="text-center py-20">
                <div className="text-6xl mb-4 opacity-40">🚨</div>
                <div className="text-lg text-gray-400">请从左侧列表选择火情详情</div>
              </div>
            </MagicCard>
          )}
        </div>
      </div>
    </div>
  );
}
