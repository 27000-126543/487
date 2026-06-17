import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Building2,
  Truck,
  Users,
  ShieldCheck,
  Wrench,
  Crown,
  Shield,
  Target,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import ProgressBar from '../components/common/ProgressBar';
import MemberCard from '../components/common/MemberCard';
import EquipmentCard from '../components/common/EquipmentCard';
import {
  getBuildingStyleInfo,
  formatNumber,
} from '../utils/calculator';
import type { BuildingStyle } from '../types';
import { cn } from '../lib/utils';

const styles: BuildingStyle[] = ['flame_fortress', 'water_tower', 'wind_fortress'];

export default function FireStation() {
  const {
    fireStation,
    updateBuildingStyle,
    equipItem,
    approveMemberPromotion,
  } = useGameStore();
  const [activeTab, setActiveTab] = useState<'building' | 'engines' | 'equipment' | 'members'>('building');
  const [selectedEq, setSelectedEq] = useState<string | null>(null);

  const info = getBuildingStyleInfo(fireStation.buildingStyle);
  const avgSkill = Math.round(fireStation.members.reduce((s, m) => s + m.skillLevel, 0) / fireStation.members.length * 1.2);
  const coinPct = Math.min(100, fireStation.coins / 2000);

  const radarOption = {
    tooltip: { backgroundColor: '#111827', borderColor: '#E8441C', textStyle: { color: '#fff' } },
    radar: {
      indicator: [
        { name: '灭火速度', max: 100 },
        { name: '救援范围', max: 100 },
        { name: '装备强度', max: 100 },
        { name: '人员技能', max: 100 },
        { name: '策略水平', max: 100 },
        { name: '资源储备', max: 100 },
      ],
      axisName: { color: '#9CA3AF', fontSize: 11 },
      splitArea: { areaStyle: { color: ['rgba(232,68,28,0.02)', 'rgba(232,68,28,0.05)'] } },
      splitLine: { lineStyle: { color: 'rgba(212,160,23,0.15)' } },
      axisLine: { lineStyle: { color: 'rgba(212,160,23,0.3)' } },
    },
    series: [{
      type: 'radar',
      data: [{
        value: [
          Math.round(fireStation.efficiency),
          Math.min(100, fireStation.rescueRange * 2),
          91,
          avgSkill,
          85,
          coinPct,
        ],
        name: fireStation.name,
        areaStyle: {
          color: { type: 'radial', x: 0.5, y: 0.5, r: 1, colorStops: [{ offset: 0, color: 'rgba(212,160,23,0.6)' }, { offset: 1, color: 'rgba(232,68,28,0.6)' }] },
        },
        lineStyle: { color: '#D4A017', width: 2 },
        itemStyle: { color: '#F0C040' },
      }],
    }],
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-black magic-title">{fireStation.name}</h2>
          <p className="text-sm text-gray-400 mt-1">
            成立于炎历 247 年 · 综合评级 <span className="text-ember-300 font-bold">{fireStation.efficiency}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ember-500/15 border border-ember-400/40">
            <Shield className="w-4 h-4 text-ember-300" />
            <span className="text-sm text-white font-bold">排名 #{Math.ceil(fireStation.score / 10000)}</span>
          </div>
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-flame-500/15 border border-flame-400/40">
            <Target className="w-4 h-4 text-flame-300" />
            <span className="text-sm text-white font-bold">{formatNumber(fireStation.totalFirePoints)} 积分</span>
          </div>
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-frost-500/15 border border-frost-400/40">
            <Users className="w-4 h-4 text-frost-300" />
            <span className="text-sm text-white font-bold">{fireStation.members.length} 人</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-1">
          <div className="flex gap-1 p-1 rounded-xl bg-abyss-800/60 border border-gray-700/40">
            {[
              { k: 'building', l: '建筑', i: Building2 },
              { k: 'engines', l: '消防车', i: Truck },
              { k: 'equipment', l: '装备', i: Wrench },
              { k: 'members', l: '成员', i: Users },
            ].map((t) => (
              <button
                key={t.k}
                onClick={() => setActiveTab(t.k as typeof activeTab)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-sm transition-all',
                  activeTab === t.k
                    ? 'bg-flame-gradient text-white shadow-flame'
                    : 'text-gray-400 hover:text-white hover:bg-abyss-700/50'
                )}
              >
                <t.i className="w-4 h-4" />
                <span className="hidden sm:inline">{t.l}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2">
          {activeTab === 'building' && (
            <MagicCard title="建筑风格" subtitle="建筑加成影响全局属性" icon={<Building2 className="w-5 h-5" />}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {styles.map((s) => {
                  const style = getBuildingStyleInfo(s);
                  const selected = fireStation.buildingStyle === s;
                  return (
                    <button
                      key={s}
                      onClick={() => updateBuildingStyle(s)}
                      className={cn(
                        'group relative overflow-hidden rounded-2xl p-4 text-left border-2 transition-all duration-300',
                        selected
                          ? 'border-transparent scale-[1.02] shadow-gold'
                          : 'border-gray-700/60 bg-abyss-800/50 hover:border-ember-400/40 hover:bg-abyss-700/50',
                        selected && 'pointer-events-none'
                      )}
                    >
                      {selected && (
                        <div className={cn('absolute inset-0 bg-gradient-to-br opacity-20', style.gradient)} />
                      )}
                      {selected && (
                        <div
                          className="absolute -inset-px rounded-2xl p-px pointer-events-none"
                          style={{
                            background: 'linear-gradient(135deg, #E8441C, #D4A017, #8B1A1A)',
                            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                            WebkitMaskComposite: 'xor',
                            maskComposite: 'exclude',
                          }}
                        />
                      )}
                      <div className="relative">
                        <div className={cn('w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-3xl mb-3', style.gradient)}>
                          {style.icon}
                        </div>
                        <div className="font-display font-bold text-white text-base">{style.name}</div>
                        <div className="text-xs text-gray-400 mt-1.5 min-h-[48px]">{style.description}</div>
                        <div className="flex flex-col gap-1.5 mt-3 pt-3 border-t border-gray-700/50">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-400">效率加成</span>
                            <span className="text-flame-300 font-bold">+{style.efficiencyBonus}%</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-400">范围加成</span>
                            <span className="text-frost-300 font-bold">+{style.rangeBonus}km</span>
                          </div>
                        </div>
                        {selected && (
                          <div className="absolute top-0 right-0 w-8 h-8 rounded-full bg-ember-400 flex items-center justify-center shadow-gold">
                            <Crown className="w-4 h-4 text-abyss-900" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </MagicCard>
          )}

          {activeTab === 'engines' && (
            <MagicCard title="消防车库" subtitle={`${fireStation.fireEngines.length} 辆在役`} icon={<Truck className="w-5 h-5" />}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {fireStation.fireEngines.map((e) => (
                  <div key={e.id} className="flex flex-col gap-3">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-abyss-700/60 to-abyss-800/40 border border-gray-700/40 hover:border-ember-400/30 transition group hover:shadow-gold">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-flame-600/30 to-ember-500/30 border border-ember-400/40 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                          {e.icon}
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm">{e.name}</div>
                          <span className="level-bar mt-1 inline-flex">Lv.{e.level}</span>
                        </div>
                      </div>
                      <div className="mt-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400">容量</span>
                          <span className="text-frost-300 font-mono font-bold">{(e.waterCapacity / 1000).toFixed(1)}T</span>
                        </div>
                        <ProgressBar value={e.waterCapacity} max={15000} variant="frost" height="3px" />
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400">速度</span>
                          <span className="text-ember-300 font-mono font-bold">{e.speed}km/h</span>
                        </div>
                        <ProgressBar value={e.speed} max={100} variant="gold" height="3px" />
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400">战力</span>
                          <span className="text-flame-300 font-mono font-bold">{e.attackPower}</span>
                        </div>
                        <ProgressBar value={e.attackPower} max={150} variant="flame" height="3px" />
                      </div>
                    </div>
                    <button className="magic-btn-primary w-full text-xs py-1.5">
                      升级强化
                    </button>
                  </div>
                ))}
              </div>
            </MagicCard>
          )}

          {activeTab === 'equipment' && (
            <MagicCard
              title="装备库"
              subtitle={`已装备 ${fireStation.equipment.filter(e => e.isEquipped).length} / ${fireStation.equipment.length}`}
              icon={<Wrench className="w-5 h-5" />}
              headerRight={
                <div className="text-xs text-gray-400">
                  总加成 <span className="text-ember-300 font-bold">
                    +{fireStation.equipment.filter(e => e.isEquipped).reduce((s, e) => s + e.efficiencyBonus, 0)}%
                  </span>
                </div>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {fireStation.equipment.map((e) => (
                  <EquipmentCard
                    key={e.id}
                    item={e}
                    selected={selectedEq === e.id}
                    onClick={() => setSelectedEq(e.id === selectedEq ? null : e.id)}
                    showAction
                    actionLabel={e.isEquipped ? '卸下' : '装备'}
                    actionVariant={e.isEquipped ? 'ghost' : 'gold'}
                    onAction={() => equipItem(e.id)}
                  />
                ))}
              </div>
            </MagicCard>
          )}

          {activeTab === 'members' && (
            <MagicCard
              title="消防人员"
              subtitle={`${fireStation.members.length} 名成员`}
              icon={<Users className="w-5 h-5" />}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {fireStation.members.map((m) => (
                  <MemberCard
                    key={m.id}
                    member={m}
                    showPromote
                    canPromote={m.role === 'firefighter' && m.skillLevel >= 50}
                    onPromote={() => approveMemberPromotion(m.id)}
                  />
                ))}
              </div>
              <button className="magic-btn-gold w-full mt-4">
                + 招募新成员
              </button>
            </MagicCard>
          )}
        </div>

        <div className="lg:col-span-1 space-y-4">
          <MagicCard glow="flame" title="全局属性" subtitle="实时计算面板" icon={<ShieldCheck className="w-5 h-5" />}>
            <div className="h-60">
              <ReactECharts option={radarOption} style={{ height: '100%' }} notMerge />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="p-3 rounded-lg bg-abyss-700/50 border border-gray-700/50">
                <div className="text-xs text-gray-400">灭火效率</div>
                <div className="text-xl font-black magic-title mt-0.5">{fireStation.efficiency}</div>
                <ProgressBar value={fireStation.efficiency} max={99.9} variant="gold" height="4px" />
              </div>
              <div className="p-3 rounded-lg bg-abyss-700/50 border border-gray-700/50">
                <div className="text-xs text-gray-400">救援范围</div>
                <div className="text-xl font-black text-frost-300 mt-0.5">{fireStation.rescueRange}<span className="text-sm font-normal text-gray-400">km</span></div>
                <ProgressBar value={fireStation.rescueRange} max={100} variant="frost" height="4px" />
              </div>
            </div>
          </MagicCard>

          <MagicCard title="建筑详情" icon={<span className="text-xl">{info.icon}</span>}>
            <div className="p-4 rounded-xl mb-3"
              style={{ background: 'linear-gradient(135deg, rgba(232,68,28,0.15), rgba(212,160,23,0.1), rgba(139,26,26,0.1))' }}>
              <div className="text-6xl text-center animate-float">{info.icon}</div>
              <div className="text-center font-display font-bold text-lg magic-title mt-2">{info.name}</div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-gray-700/50">
                <span className="text-gray-400">风格加成</span>
                <span className="text-ember-300">效率 +{fireStation.buildingBonus.efficiency}%</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-700/50">
                <span className="text-gray-400">范围加成</span>
                <span className="text-frost-300">+{fireStation.buildingBonus.range}km</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-700/50">
                <span className="text-gray-400">等级</span>
                <span className="text-flame-300">精英级建筑</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-400">耐久</span>
                <span className="text-ember-300">98.5%</span>
              </div>
            </div>
          </MagicCard>
        </div>
      </div>
    </div>
  );
}
