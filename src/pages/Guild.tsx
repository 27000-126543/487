import { useState } from 'react';
import {
  Users,
  Crown,
  Shield,
  Package,
  Coins,
  Gem,
  TrendingUp,
  Plus,
  Wrench,
  Building2,
  Zap,
  Flame,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import ProgressBar from '../components/common/ProgressBar';
import MemberCard from '../components/common/MemberCard';
import EquipmentCard from '../components/common/EquipmentCard';
import { formatNumber, getRoleLabel } from '../utils/calculator';
import { cn } from '../lib/utils';

export default function Guild() {
  const { guild, fireStation, contributeGuild } = useGameStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'vault' | 'members' | 'upgrade'>('overview');
  const [contribType, setContribType] = useState<'coins' | 'materials'>('coins');
  const [contribAmount, setContribAmount] = useState('');

  const coinPct = (guild.upgradeProgress.coins / guild.upgradeProgress.target.coins) * 100;
  const matPct = (guild.upgradeProgress.materials / guild.upgradeProgress.target.materials) * 100;

  const handleContribute = () => {
    const amt = parseInt(contribAmount);
    if (!amt || amt <= 0) return;
    contributeGuild(contribType, amt);
    setContribAmount('');
  };

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl border-2 border-transparent"
        style={{
          background: 'linear-gradient(135deg, rgba(139,26,26,0.4), rgba(212,160,23,0.25), rgba(139,26,26,0.35))',
          boxShadow: '0 0 40px rgba(212,160,23,0.15)',
        }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-ember-400/20 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-flame-500/15 to-transparent rounded-full blur-3xl" />
        </div>
        <div className="relative p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-flame-500 via-ember-400 to-flame-600 flex items-center justify-center text-4xl shadow-gold animate-float border-4 border-ember-300/40">
                🔥
              </div>
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-3xl font-display font-black magic-title">{guild.name}</h2>
                  <span className="level-bar !text-sm !px-3 !py-1">
                    <Crown className="w-3 h-3" /> Lv.{guild.level}
                  </span>
                </div>
                <p className="text-sm text-gray-300 mt-2 max-w-xl">{guild.description}</p>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
                  <div className="flex items-center gap-1.5 text-frost-300">
                    <Users className="w-3.5 h-3.5" /> {guild.members.length} 名成员
                  </div>
                  <div className="text-gray-500">·</div>
                  <div className="flex items-center gap-1.5 text-ember-300">
                    <Shield className="w-3.5 h-3.5" /> 联合中心 Lv.{guild.jointCenterLevel}
                  </div>
                  <div className="text-gray-500">·</div>
                  <div className="flex items-center gap-1.5 text-flame-300">
                    <Package className="w-3.5 h-3.5" /> 装备库 Lv.{guild.equipmentVaultLevel}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-abyss-900/50 backdrop-blur border border-flame-400/30">
                <div className="text-xs text-gray-400 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> 速度加成
                </div>
                <div className="text-2xl font-black text-flame-300 flame-glow-text mt-1">+{guild.buffs.speedBonus}%</div>
              </div>
              <div className="p-3 rounded-xl bg-abyss-900/50 backdrop-blur border border-frost-400/30">
                <div className="text-xs text-gray-400 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> 效果加成
                </div>
                <div className="text-2xl font-black text-frost-300 ember-glow-text mt-1">+{guild.buffs.effectBonus}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 p-1.5 rounded-xl bg-abyss-800/60 border border-gray-700/40 flex-wrap">
        {[
          { k: 'overview', l: '总览', i: Building2 },
          { k: 'upgrade', l: '升级中心', i: Wrench },
          { k: 'vault', l: '装备库', i: Package },
          { k: 'members', l: '成员', i: Users },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setActiveTab(t.k as typeof activeTab)}
            className={cn(
              'flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm transition-all',
              activeTab === t.k
                ? 'bg-flame-gradient text-white shadow-flame font-bold'
                : 'text-gray-400 hover:text-white hover:bg-abyss-700/50'
            )}
          >
            <t.i className="w-4 h-4" />
            {t.l}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <MagicCard title="公会建设进度" subtitle="升级联合中心获得全体加成" icon={<Building2 className="w-5 h-5" />}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-ember-500/10 to-transparent border border-ember-400/30">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-ember-500 to-flame-400 flex items-center justify-center text-white">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-white">联合消防中心</div>
                        <div className="text-xs text-gray-400">当前 Lv.{guild.jointCenterLevel}</div>
                      </div>
                    </div>
                    <span className="text-2xl">🏛️</span>
                  </div>
                  <div className="space-y-2">
                    <ProgressBar
                      value={guild.upgradeProgress.coins}
                      max={guild.upgradeProgress.target.coins}
                      variant="gold"
                      label={`金币 ${formatNumber(guild.upgradeProgress.coins)} / ${formatNumber(guild.upgradeProgress.target.coins)}`}
                      showLabel
                    />
                    <ProgressBar
                      value={guild.upgradeProgress.materials}
                      max={guild.upgradeProgress.target.materials}
                      variant="frost"
                      label={`材料 ${formatNumber(guild.upgradeProgress.materials)} / ${formatNumber(guild.upgradeProgress.target.materials)}`}
                      showLabel
                    />
                  </div>
                  <div className="mt-3 p-2.5 rounded-lg bg-abyss-900/50 border border-gray-700/50">
                    <div className="text-xs text-gray-400">升级至 Lv.{guild.jointCenterLevel + 1} 奖励:</div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-ember-300">
                      <span>⏱️ 速度 +5%</span>
                      <span>🎯 效果 +5%</span>
                      <span>📦 装备位 +20</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-frost-500/10 to-transparent border border-frost-400/30">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-frost-500 to-frost-300 flex items-center justify-center text-white">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-white">共享装备库</div>
                        <div className="text-xs text-gray-400">当前 Lv.{guild.equipmentVaultLevel}</div>
                      </div>
                    </div>
                    <span className="text-2xl">🎒</span>
                  </div>
                  <div className="space-y-2">
                    <ProgressBar
                      value={Math.min(100, coinPct * 0.8)}
                      max={100}
                      variant="frost"
                      label={`容量 ${guild.vaultEquipment.length} / ${20 + guild.equipmentVaultLevel * 10}`}
                      showLabel
                    />
                    <ProgressBar
                      value={Math.min(100, matPct * 0.8)}
                      max={100}
                      variant="flame"
                      label="使用率"
                      showLabel
                    />
                  </div>
                  <div className="mt-3 p-2.5 rounded-lg bg-abyss-900/50 border border-gray-700/50">
                    <div className="text-xs text-gray-400">升级至 Lv.{guild.equipmentVaultLevel + 1} 奖励:</div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-frost-300">
                      <span>📦 容量 +10</span>
                      <span>⚔️ 借出上限 +2</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-xl bg-abyss-700/40 border border-gray-700/50">
                <div className="text-sm text-gray-400 mb-3 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-flame-400" />
                  贡献资源 (你拥有: 💰 {formatNumber(fireStation.coins)} · ⚒️ {formatNumber(fireStation.materials)})
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="flex gap-1 p-1 rounded-lg bg-abyss-800/60">
                    <button
                      onClick={() => setContribType('coins')}
                      className={cn(
                        'flex items-center gap-1 px-3 py-1.5 rounded-md text-xs transition',
                        contribType === 'coins'
                          ? 'bg-ember-500/30 text-ember-300 border border-ember-400/40'
                          : 'text-gray-400 hover:text-white'
                      )}
                    >
                      <Coins className="w-3 h-3" /> 金币
                    </button>
                    <button
                      onClick={() => setContribType('materials')}
                      className={cn(
                        'flex items-center gap-1 px-3 py-1.5 rounded-md text-xs transition',
                        contribType === 'materials'
                          ? 'bg-frost-500/30 text-frost-300 border border-frost-400/40'
                          : 'text-gray-400 hover:text-white'
                      )}
                    >
                      <Gem className="w-3 h-3" /> 材料
                    </button>
                  </div>
                  <input
                    type="number"
                    value={contribAmount}
                    onChange={(e) => setContribAmount(e.target.value)}
                    placeholder="输入贡献数量..."
                    className="flex-1 px-4 py-2 rounded-lg bg-abyss-800/60 border border-gray-700/50 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-ember-400/40 transition"
                  />
                  <div className="flex gap-2">
                    {[100, 1000, 10000].map((n) => (
                      <button
                        key={n}
                        onClick={() => setContribAmount(n.toString())}
                        className="px-3 py-2 rounded-lg bg-abyss-800/60 border border-gray-700/50 text-xs text-gray-400 hover:text-white hover:border-ember-400/30 transition"
                      >
                        {n >= 1000 ? n / 1000 + 'K' : n}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleContribute}
                    disabled={!contribAmount || parseInt(contribAmount) <= 0}
                    className="magic-btn-gold text-sm py-2 px-4"
                  >
                    <Plus className="w-4 h-4" /> 贡献
                  </button>
                </div>
              </div>
            </MagicCard>

            <MagicCard
              title="装备共享库"
              subtitle={`${guild.vaultEquipment.length} 件装备供全员调配`}
              icon={<Package className="w-5 h-5" />}
              headerRight={
                <span className="text-xs text-frost-300">后勤官审批借出</span>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {guild.vaultEquipment.map((e, i) => (
                  <EquipmentCard
                    key={e.id}
                    item={{ ...e, price: 0 }}
                    showAction
                    actionLabel="申请借出"
                    actionVariant="frost"
                    onAction={() => {}}
                    compact
                  />
                ))}
              </div>
            </MagicCard>
          </div>

          <div className="space-y-4">
            <MagicCard
              title="贡献排行榜"
              subtitle="本周公会贡献 TOP 6"
              icon={<TrendingUp className="w-5 h-5" />}
            >
              <div className="space-y-2">
                {[...guild.members]
                  .sort((a, b) => (b.coinContribution + b.materialContribution * 10) - (a.coinContribution + a.materialContribution * 10))
                  .slice(0, 6)
                  .map((m, i) => {
                    const total = m.coinContribution + m.materialContribution * 10;
                    const role = getRoleLabel(m.role);
                    return (
                      <div
                        key={m.id}
                        className={cn(
                          'flex items-center gap-3 p-2.5 rounded-xl transition',
                          i === 0 ? 'bg-gradient-to-r from-ember-500/20 to-transparent border border-ember-400/40' :
                          i === 1 ? 'bg-gradient-to-r from-gray-400/15 to-transparent border border-gray-500/30' :
                          i === 2 ? 'bg-gradient-to-r from-amber-700/15 to-transparent border border-amber-600/30' :
                          'bg-abyss-700/40 border border-gray-700/40 hover:border-ember-400/20'
                        )}
                      >
                        <div className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center text-sm font-black flex-shrink-0',
                          i === 0 ? 'bg-gradient-to-br from-ember-400 to-flame-500 text-white shadow-gold' :
                          i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-abyss-900' :
                          i === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white' :
                          'bg-abyss-600 text-gray-400'
                        )}>
                          {i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
                        </div>
                        <div className="text-xl flex-shrink-0">{m.avatar}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-white truncate">{m.name}</span>
                          </div>
                          <span className={cn('tag text-[9px]', role.className)}>{role.label}</span>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xs font-mono font-bold text-ember-300">
                            {formatNumber(total)}
                          </div>
                          <div className="text-[10px] text-gray-500">🔥{m.fireContribution}次</div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </MagicCard>

            <MagicCard title="我的公会数据" icon={<Crown className="w-5 h-5" />}>
              <div className="space-y-3">
                {[
                  { l: '金币贡献', v: '125,800', pct: 72, c: 'gold' },
                  { l: '材料贡献', v: '2,840', pct: 45, c: 'frost' },
                  { l: '灭火贡献', v: '48 次', pct: 86, c: 'flame' },
                ].map((s) => (
                  <div key={s.l}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-gray-400">{s.l}</span>
                      <span className="text-xs font-bold text-white">{s.v}</span>
                    </div>
                    <ProgressBar
                      value={s.pct}
                      variant={s.c as any}
                      height="6px"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-ember-500/15 to-flame-500/10 border border-ember-400/30">
                <div className="text-xs text-gray-400">综合贡献评级</div>
                <div className="flex items-center justify-between mt-1">
                  <div className="text-xl font-black magic-title">S+ 精英级</div>
                  <div className="text-xs text-ember-300">超越 98% 成员</div>
                </div>
              </div>
            </MagicCard>
          </div>
        </div>
      )}

      {activeTab === 'upgrade' && (
        <MagicCard title="升级中心" subtitle="共同建设强大的公会消防中心" icon={<Wrench className="w-5 h-5" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                name: '联合消防中心', icon: '🏛️', level: guild.jointCenterLevel, maxLevel: 10,
                cost: { coins: guild.upgradeProgress.target.coins, materials: guild.upgradeProgress.target.materials },
                progress: { coins: guild.upgradeProgress.coins, materials: guild.upgradeProgress.materials },
                perks: ['灭火速度 +5%', '救援效果 +5%', '装备库 +20格'],
              },
              {
                name: '公会装备库', icon: '🎒', level: guild.equipmentVaultLevel, maxLevel: 10,
                cost: { coins: Math.round(guild.upgradeProgress.target.coins * 0.6), materials: Math.round(guild.upgradeProgress.target.materials * 1.2) },
                progress: { coins: Math.round(guild.upgradeProgress.coins * 0.55), materials: Math.round(guild.upgradeProgress.materials * 0.7) },
                perks: ['装备位 +10', '借出数 +2', '耐久加成 +10%'],
              },
              {
                name: '魔法祭坛', icon: '🔮', level: 3, maxLevel: 8,
                cost: { coins: 800000, materials: 35000 },
                progress: { coins: 352000, materials: 12800 },
                perks: ['奥术属性 +8%', '魔法抗性 +12%', '专属技能解锁'],
              },
              {
                name: '训练营地', icon: '⚔️', level: 5, maxLevel: 10,
                cost: { coins: 600000, materials: 28000 },
                progress: { coins: 485000, materials: 21500 },
                perks: ['新兵加成 +15%', '技能升级 +8%', '特殊任务解锁'],
              },
            ].map((b) => (
              <div key={b.name} className="p-5 rounded-2xl bg-gradient-to-br from-abyss-700/60 to-abyss-800/40 border border-gray-700/50 hover:border-ember-400/30 transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-ember-500/40 to-flame-500/30 border border-ember-400/40 flex items-center justify-center text-3xl animate-float">
                      {b.icon}
                    </div>
                    <div>
                      <div className="font-display font-bold text-white text-lg">{b.name}</div>
                      <div className="text-xs text-gray-400">等级 Lv.{b.level} / {b.maxLevel}</div>
                    </div>
                  </div>
                  <div className="level-bar">Lv.{b.level}</div>
                </div>

                <div className="space-y-2 mb-4">
                  <ProgressBar
                    value={b.level}
                    max={b.maxLevel}
                    variant="gold"
                    label="总等级进度"
                    showLabel
                  />
                  <ProgressBar
                    value={b.progress.coins}
                    max={b.cost.coins}
                    variant="flame"
                    label={`金币 ${formatNumber(b.progress.coins)} / ${formatNumber(b.cost.coins)}`}
                    showLabel
                  />
                  <ProgressBar
                    value={b.progress.materials}
                    max={b.cost.materials}
                    variant="frost"
                    label={`材料 ${formatNumber(b.progress.materials)} / ${formatNumber(b.cost.materials)}`}
                    showLabel
                  />
                </div>

                <div className="p-3 rounded-xl bg-abyss-900/60 border border-gray-700/50">
                  <div className="text-xs text-ember-300 font-bold mb-2">下一级解锁加成:</div>
                  <div className="space-y-1">
                    {b.perks.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-300">
                        <span className="text-frost-300">✓</span> {p}
                      </div>
                    ))}
                  </div>
                </div>

                <button className="magic-btn-primary w-full mt-4 text-sm">
                  {b.level >= b.maxLevel ? '已满级' : `加速升级 (贡献资源)`}
                </button>
              </div>
            ))}
          </div>
        </MagicCard>
      )}

      {activeTab === 'vault' && (
        <MagicCard
          title="共享装备库"
          subtitle={`已存入 ${guild.vaultEquipment.length} 件 · 容量 ${20 + guild.equipmentVaultLevel * 10} 件`}
          icon={<Package className="w-5 h-5" />}
          headerRight={
            <button className="magic-btn-ghost text-xs py-1.5 px-3">
              <Plus className="w-3.5 h-3.5" /> 存入装备
            </button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[...guild.vaultEquipment, ...guild.vaultEquipment.slice(0, 3)].map((e, i) => (
              <div key={`${e.id}-${i}`} className="p-4 rounded-xl bg-abyss-700/50 border border-gray-700/50 hover:border-frost-400/40 transition group">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-frost-500/30 to-abyss-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      {({ helmet: '🪖', hose: '🧵', extinguisher: '🧯', magic_tool: '🪄', blueprint: '📜' } as Record<string, string>)[e.type]}
                    </div>
                  </div>
                  <span className="tag tag-frost text-[10px]">库存: 3</span>
                </div>
                <div className="font-bold text-white">{e.name}</div>
                <div className="text-xs text-gray-400 mt-1 min-h-[32px]">{e.description}</div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700/50">
                  <span className="text-xs text-flame-300 font-bold">+{e.efficiencyBonus}%</span>
                  <button className="magic-btn-frost text-xs py-1 px-3">申请借出</button>
                </div>
              </div>
            ))}
          </div>
        </MagicCard>
      )}

      {activeTab === 'members' && (
        <MagicCard
          title={`公会成员 (${guild.members.length}人)`}
          subtitle="三级审批权限管理体系"
          icon={<Users className="w-5 h-5" />}
          headerRight={
            <button className="magic-btn-gold text-xs py-1.5 px-3">
              <Plus className="w-3.5 h-3.5" /> 招募新成员
            </button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {guild.members.map((m) => (
              <MemberCard key={m.id} member={m} type="guild" />
            ))}
          </div>
        </MagicCard>
      )}
    </div>
  );
}
