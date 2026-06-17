import { useState } from 'react';
import {
  Trophy,
  Crown,
  Award,
  Users,
  Flame,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  Medal,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import { cn } from '../lib/utils';
import { formatNumber } from '../utils/calculator';

type TabKey = 'station' | 'firePoints' | 'guild';

const tabs: { k: TabKey; l: string; i: any; desc: string }[] = [
  { k: 'station', l: '消防局评分', i: Award, desc: '综合实力评分榜' },
  { k: 'firePoints', l: '火灾处理积分', i: Flame, desc: '灭火积分累积榜' },
  { k: 'guild', l: '公会贡献', i: Users, desc: '公会总贡献榜' },
];

export default function Leaderboard() {
  const { leaderboard, fireStation, guild } = useGameStore();
  const [tab, setTab] = useState<TabKey>('station');

  const data = leaderboard[tab];
  const myId = tab === 'guild' ? 'g3' : tab === 'firePoints' ? 'p3' : 's4';
  const myEntry = data.find((e) => e.id === myId);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank.toString();
  };

  const getRankClass = (rank: number) => {
    if (rank === 1) return 'from-ember-400 via-yellow-300 to-amber-500 border-ember-300';
    if (rank === 2) return 'from-gray-300 via-slate-200 to-gray-400 border-gray-300';
    if (rank === 3) return 'from-amber-700 via-amber-500 to-yellow-700 border-amber-500';
    return 'from-abyss-600 to-abyss-700 border-gray-600';
  };

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl border-2 border-ember-400/40"
        style={{
          background: 'linear-gradient(135deg, rgba(139,101,8,0.35), rgba(212,160,23,0.2), rgba(232,68,28,0.25))',
          boxShadow: '0 0 60px rgba(212,160,23,0.15)',
        }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-gradient-to-br from-ember-400/30 to-transparent rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-gradient-to-tl from-flame-500/20 to-transparent rounded-full blur-3xl" />
        </div>
        <div className="relative p-6 md:p-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Trophy className="w-10 h-10 text-ember-300 animate-float drop-shadow-[0_0_15px_rgba(240,192,64,0.6)]" />
            <h2 className="text-3xl md:text-4xl font-display font-black magic-title">
              全服荣耀排行榜
            </h2>
            <Trophy className="w-10 h-10 text-ember-300 animate-float drop-shadow-[0_0_15px_rgba(240,192,64,0.6)]" style={{ animationDelay: '1s' }} />
          </div>
          <p className="text-sm text-gray-300 max-w-2xl mx-auto">
            七王国消防总署官方认证 · 实时数据同步至魔法水晶网络 · 每周一零点重置
          </p>
          <div className="flex items-center justify-center gap-8 mt-5 text-xs flex-wrap">
            <div className="flex items-center gap-1.5 text-gray-300">
              <Users className="w-3.5 h-3.5" /> 3,842 名消防官在榜
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <Target className="w-3.5 h-3.5" /> 巅峰积分 156,820
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <Flame className="w-3.5 h-3.5" /> 本周赛事 1,284 场
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex gap-1.5 p-1.5 rounded-xl bg-abyss-800/60 border border-gray-700/40 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={cn(
                'flex items-center gap-2 py-2.5 px-4 rounded-lg text-sm transition-all',
                tab === t.k
                  ? 'bg-gold-gradient text-abyss-900 shadow-gold font-bold scale-[1.02]'
                  : 'text-gray-400 hover:text-white hover:bg-abyss-700/50'
              )}
            >
              <t.i className="w-4 h-4" />
              {t.l}
            </button>
          ))}
        </div>
        <div className="text-sm text-gray-400 flex items-center gap-2 justify-center sm:justify-end">
          <span>{tabs.find(x => x.k === tab)?.desc}</span>
          <span className="text-gray-600">|</span>
          <span className="text-ember-300 font-bold">每30秒更新</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((rank) => {
          const entry = data.find((e) => e.rank === rank);
          if (!entry) return null;
          const platformClass = rank === 1 ? 'md:-mt-4 md:order-2 h-full' : rank === 2 ? 'md:order-1' : 'md:order-3';
          const sizeClass = rank === 1 ? 'md:h-auto' : '';
          return (
            <div key={rank} className={cn(platformClass, sizeClass)}>
              <MagicCard
                glow={rank === 1 ? 'gold' : 'none'}
                className={cn('!p-0 overflow-hidden h-full relative', rank === 1 && 'flame-border')}
              >
                <div className={cn(
                  'h-3 bg-gradient-to-r',
                  rank === 1 ? 'from-ember-500 via-yellow-400 to-ember-500 animate-pulse' :
                  rank === 2 ? 'from-gray-400 via-slate-300 to-gray-500' :
                  'from-amber-700 via-amber-500 to-amber-800'
                )} />
                <div className="p-5 md:p-6 flex flex-col items-center">
                  <div className={cn(
                    'relative w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center text-4xl md:text-5xl border-4 shadow-gold animate-float mb-4',
                    rank === 1 ? 'bg-gradient-to-br from-ember-400 via-yellow-300 to-amber-500 border-ember-300' :
                    rank === 2 ? 'bg-gradient-to-br from-gray-300 via-slate-200 to-gray-400 border-gray-300 text-abyss-900' :
                    'bg-gradient-to-br from-amber-700 via-amber-500 to-yellow-700 border-amber-500'
                  )}
                    style={{ animationDelay: `${rank * 0.3}s` }}
                  >
                    {entry.avatar ?? '🔥'}
                    <div className={cn(
                      'absolute -top-3 -left-3 w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-lg',
                      getRankClass(rank)
                    )}>
                      {getRankIcon(rank)}
                    </div>
                    {rank === 1 && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-3xl animate-bounce">
                        👑
                      </div>
                    )}
                  </div>

                  <div className="text-center mb-2">
                    <div className="text-lg md:text-xl font-display font-black text-white truncate max-w-[200px]">
                      {entry.name}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">{entry.subInfo}</div>
                  </div>

                  <div className="my-3 px-4 py-2 rounded-xl bg-abyss-700/60 border border-gray-700/50 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-ember-300" />
                    <span className="text-2xl md:text-3xl font-black font-mono magic-title">
                      {formatNumber(entry.score)}
                    </span>
                  </div>

                  <div className={cn(
                    'flex items-center gap-1.5 text-xs px-3 py-1 rounded-full',
                    entry.change > 0 ? 'bg-frost-500/20 text-frost-300 border border-frost-400/40' :
                    entry.change < 0 ? 'bg-flame-500/20 text-flame-300 border border-flame-400/40' :
                    'bg-gray-500/20 text-gray-400 border border-gray-500/40'
                  )}>
                    {entry.change > 0 ? <TrendingUp className="w-3.5 h-3.5" /> :
                     entry.change < 0 ? <TrendingDown className="w-3.5 h-3.5" /> :
                     <Minus className="w-3.5 h-3.5" />}
                    排名{entry.change > 0 ? `上升 ${entry.change}` : entry.change < 0 ? `下降 ${Math.abs(entry.change)}` : '不变'}
                  </div>

                  {rank === 1 && (
                    <div className="mt-4 w-full p-3 rounded-xl bg-gradient-to-r from-ember-500/15 via-ember-400/10 to-flame-500/15 border border-ember-400/40 text-center">
                      <div className="text-xs text-ember-300 font-bold flex items-center justify-center gap-1">
                        <Medal className="w-3.5 h-3.5" /> 卫冕冠军 · 连续 3 周
                      </div>
                    </div>
                  )}
                </div>
              </MagicCard>
            </div>
          );
        })}
      </div>

      <MagicCard
        title={tabs.find(x => x.k === tab)?.l + ' · 详细榜单'}
        subtitle={`全服前 ${data.length} 名`}
        icon={<Award className="w-5 h-5" />}
      >
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700/50">
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">排名</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">名称</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">详情</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{tab === 'station' ? '综合评分' : tab === 'firePoints' ? '灭火积分' : '总贡献'}</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">变化</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {data.map((entry) => {
                const isMe = entry.id === myId;
                return (
                  <tr
                    key={entry.id}
                    className={cn(
                      'transition-all group',
                      isMe ? 'bg-ember-500/10 border-l-4 border-l-ember-400' : 'hover:bg-abyss-700/40'
                    )}
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm border',
                          entry.rank <= 3 ? getRankClass(entry.rank) : 'bg-abyss-700/60 border-gray-600/50 text-gray-400'
                        )}>
                          {entry.rank <= 3 ? getRankIcon(entry.rank) : entry.rank}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center text-xl border-2 shadow-md group-hover:scale-110 transition-transform',
                          entry.rank === 1 ? 'bg-gradient-to-br from-ember-500/40 to-ember-400/30 border-ember-400/60' :
                          entry.rank === 2 ? 'bg-gradient-to-br from-gray-400/30 to-gray-300/20 border-gray-400/50' :
                          entry.rank === 3 ? 'bg-gradient-to-br from-amber-700/30 to-amber-500/20 border-amber-500/50' :
                          'bg-abyss-700/60 border-gray-600/50'
                        )}>
                          {entry.avatar ?? '🔥'}
                        </div>
                        <div>
                          <div className={cn('font-bold', isMe ? 'text-ember-300 ember-glow-text' : 'text-white')}>
                            {entry.name}
                            {isMe && <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-ember-400/30 text-ember-200 border border-ember-400/50">我</span>}
                          </div>
                          <div className="text-xs text-gray-500 md:hidden">{entry.subInfo}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap hidden md:table-cell text-gray-400 text-xs">
                      {entry.subInfo}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <span className="font-mono font-black text-lg magic-title">
                        {formatNumber(entry.score)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className={cn(
                        'inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold',
                        entry.change > 0 ? 'bg-frost-500/15 text-frost-300' :
                        entry.change < 0 ? 'bg-flame-500/15 text-flame-300' :
                        'bg-gray-500/15 text-gray-400'
                      )}>
                        {entry.change > 0 ? <TrendingUp className="w-3.5 h-3.5" /> :
                         entry.change < 0 ? <TrendingDown className="w-3.5 h-3.5" /> :
                         <Minus className="w-3.5 h-3.5" />}
                        {entry.change !== 0 && Math.abs(entry.change)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </MagicCard>

      {myEntry && (
        <MagicCard
          glow="gold"
          title="我的排名"
          subtitle="继续努力，向着冠军前进！"
          icon={<Crown className="w-5 h-5" />}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 p-4 md:p-6 rounded-2xl bg-gradient-to-r from-ember-500/10 via-ember-400/10 to-flame-500/10 border border-ember-400/40">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-ember-500/40 via-flame-500/30 to-ember-400/30 flex items-center justify-center text-4xl border-3 border-ember-400/60 shadow-gold animate-float">
                🔥
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-display font-black text-ember-300 ember-glow-text">
                    {tab === 'guild' ? guild.name : fireStation.name}
                  </span>
                </div>
                <div className="text-sm text-gray-400 mt-1">
                  {tab === 'station' ? `效率 ${fireStation.efficiency} · 范围 ${fireStation.rescueRange}km` :
                   tab === 'firePoints' ? `总积分 ${formatNumber(fireStation.totalFirePoints)}` :
                   `总贡献 ${formatNumber(guild.totalContribution)}`}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-8 md:gap-12 flex-wrap justify-center md:justify-end">
              <div className="text-center">
                <div className="text-xs text-gray-400 mb-1">当前排名</div>
                <div className="flex items-center gap-1">
                  <span className="text-4xl font-black font-display magic-title">#{myEntry.rank}</span>
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-400 mb-1">分数</div>
                <div className="text-4xl font-black font-mono text-frost-300">{formatNumber(myEntry.score)}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-400 mb-1">距上一名</div>
                <div className="text-2xl font-black font-mono text-flame-300">
                  {formatNumber(Math.max(0, (data.find(e => e.rank === myEntry.rank - 1)?.score ?? myEntry.score) - myEntry.score))}
                </div>
              </div>
              <button className="magic-btn-gold px-5 py-3 text-base">
                <TrendingUp className="w-5 h-5" /> 冲击更高排名
              </button>
            </div>
          </div>
        </MagicCard>
      )}
    </div>
  );
}
