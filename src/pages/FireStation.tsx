import { useState, useMemo } from 'react';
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
  Plus,
  X,
  Check,
  Clock,
  AlertTriangle,
  ChevronDown,
  Lock,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import ProgressBar from '../components/common/ProgressBar';
import MemberCard from '../components/common/MemberCard';
import EquipmentCard from '../components/common/EquipmentCard';
import {
  getBuildingStyleInfo,
  formatNumber,
  formatTime,
} from '../utils/calculator';
import type { BuildingStyle, MemberRole } from '../types';
import { cn } from '../lib/utils';

const styles: BuildingStyle[] = ['flame_fortress', 'water_tower', 'wind_fortress'];
const AVATARS = ['🔥', '❄️', '⚡', '🌪️', '🛡️', '✨', '💎', '🪨', '🌟', '💠', '🔮', '⚔️'];
const ROLES: { k: MemberRole; l: string }[] = [
  { k: 'firefighter', l: '消防员' },
  { k: 'lieutenant', l: '副官' },
  { k: 'chief', l: '首席消防官' },
];

const STATION_ROLE_OPTIONS: { role: MemberRole; label: string; icon: string }[] = [
  { role: 'chief', label: '首席消防官', icon: '👑' },
  { role: 'lieutenant', label: '副官', icon: '🛡️' },
  { role: 'firefighter', label: '消防员', icon: '🔥' },
];

const getStationRoleLabel = (role?: MemberRole) => {
  if (!role) return '—';
  const r = STATION_ROLE_OPTIONS.find((o) => o.role === role);
  return r ? r.label : role;
};

export default function FireStation() {
  const {
    fireStation,
    currentStationRole,
    setCurrentStationRole,
    updateBuildingStyle,
    equipItem,
    createRecruitApproval,
    createPromoteApproval,
    approveApproval,
    rejectApproval,
  } = useGameStore();
  const [activeTab, setActiveTab] = useState<'building' | 'engines' | 'equipment' | 'members' | 'approvals'>('building');
  const [selectedEq, setSelectedEq] = useState<string | null>(null);
  const [showRecruitModal, setShowRecruitModal] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [recruitForm, setRecruitForm] = useState({
    name: '',
    avatar: '🔥',
    skillLevel: 30,
    targetRole: 'firefighter' as MemberRole,
  });

  const info = getBuildingStyleInfo(fireStation.buildingStyle);
  const avgSkill = Math.round(fireStation.members.reduce((s, m) => s + m.skillLevel, 0) / fireStation.members.length * 1.2);
  const coinPct = Math.min(100, fireStation.coins / 2000);

  const canReviewApprovals = currentStationRole === 'chief';
  const canViewApprovalsTab = true;
  const currentRoleMeta = STATION_ROLE_OPTIONS.find((r) => r.role === currentStationRole)!;

  const pendingApprovals = useMemo(
    () => fireStation.approvalRecords.filter((a) => a.status === 'pending'),
    [fireStation.approvalRecords]
  );
  const historyApprovals = useMemo(
    () => fireStation.approvalRecords.filter((a) => a.status !== 'pending').slice(0, 15),
    [fireStation.approvalRecords]
  );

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

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 2500);
  };

  const handleRecruitSubmit = () => {
    if (!recruitForm.name.trim()) return;
    createRecruitApproval(recruitForm);
    setShowRecruitModal(false);
    setRecruitForm({ name: '', avatar: '🔥', skillLevel: 30, targetRole: 'firefighter' });
    showToast('success', '招募申请已提交，等待首席审批');
  };

  const handlePromote = (memberId: string) => {
    if (!canReviewApprovals && currentStationRole !== 'firefighter') {
      createPromoteApproval(memberId);
      showToast('success', '晋升申请已提交，等待首席审批');
    } else if (currentStationRole === 'firefighter') {
      showToast('error', '普通消防员无权限发起晋升');
    } else {
      createPromoteApproval(memberId);
      showToast('success', '晋升申请已提交');
    }
  };

  const handleApprove = (id: string) => {
    if (!canReviewApprovals) {
      showToast('error', '仅首席消防官可批准申请');
      return;
    }
    approveApproval(id);
    showToast('success', '申请已批准');
  };

  const handleReject = (id: string) => {
    if (!canReviewApprovals) {
      showToast('error', '仅首席消防官可拒绝申请');
      return;
    }
    rejectApproval(id);
    showToast('success', '申请已拒绝');
  };

  const renderPromoteChange = (prev?: MemberRole, target?: MemberRole) => {
    if (!prev || !target) return null;
    return (
      <div className="flex items-center gap-1.5 mt-1.5 text-xs">
        <span className="text-gray-400">职位变更:</span>
        <span className="text-gray-300 font-bold">{getStationRoleLabel(prev)}</span>
        <span className="text-ember-400">→</span>
        <span className="text-ember-300 font-bold">{getStationRoleLabel(target)}</span>
      </div>
    );
  };

  return (
    <div className="space-y-5 relative">
      {toast && (
        <div className={cn(
          'fixed top-5 right-5 z-[100] px-5 py-3 rounded-xl shadow-2xl text-sm font-bold flex items-center gap-2 animate-pulse',
          toast.type === 'success'
            ? 'bg-gradient-to-r from-ember-500/30 to-flame-500/30 border border-ember-400/50 text-ember-200'
            : 'bg-gradient-to-r from-flame-600/30 to-red-700/30 border border-flame-400/50 text-flame-200'
        )}>
          {toast.type === 'success' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-black magic-title">{fireStation.name}</h2>
          <p className="text-sm text-gray-400 mt-1">
            成立于炎历 247 年 · 综合评级 <span className="text-ember-300 font-bold">{fireStation.efficiency}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-ember-500/20 to-flame-500/20 border border-ember-400/40 hover:border-ember-300/60 transition"
            >
              <span className="text-lg">{currentRoleMeta.icon}</span>
              <span className="text-sm font-bold text-white">{currentRoleMeta.label}</span>
              <ChevronDown className={cn('w-4 h-4 text-gray-400 transition', showRoleDropdown && 'rotate-180')} />
            </button>
            {showRoleDropdown && (
              <div className="absolute top-full right-0 mt-2 w-44 rounded-xl bg-abyss-800 border border-gray-700/60 shadow-2xl overflow-hidden z-50">
                {STATION_ROLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.role}
                    onClick={() => {
                      setCurrentStationRole(opt.role);
                      setShowRoleDropdown(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-2 px-4 py-2.5 text-sm transition',
                      currentStationRole === opt.role
                        ? 'bg-gradient-to-r from-ember-500/25 to-flame-500/25 text-ember-200 font-bold'
                        : 'text-gray-300 hover:bg-abyss-700/60 hover:text-white'
                    )}
                  >
                    <span className="text-base">{opt.icon}</span>
                    <span>{opt.label}</span>
                    {currentStationRole === opt.role && <Check className="w-4 h-4 ml-auto text-ember-300" />}
                  </button>
                ))}
              </div>
            )}
          </div>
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
          <div className="flex flex-col gap-1 p-1 rounded-xl bg-abyss-800/60 border border-gray-700/40">
            {[
              { k: 'building', l: '建筑', i: Building2 },
              { k: 'engines', l: '消防车', i: Truck },
              { k: 'equipment', l: '装备', i: Wrench },
              { k: 'members', l: '成员', i: Users },
              { k: 'approvals', l: '审批', i: ShieldCheck, badge: pendingApprovals.length },
            ].map((t) => (
              <button
                key={t.k}
                onClick={() => setActiveTab(t.k as typeof activeTab)}
                className={cn(
                  'flex items-center justify-between gap-1.5 py-2.5 px-3 rounded-lg text-sm transition-all relative',
                  activeTab === t.k
                    ? 'bg-flame-gradient text-white shadow-flame font-bold'
                    : 'text-gray-400 hover:text-white hover:bg-abyss-700/50'
                )}
              >
                <div className="flex items-center gap-1.5">
                  <t.i className="w-4 h-4" />
                  <span>{t.l}</span>
                </div>
                {t.badge && t.badge > 0 && (
                  <span className="w-5 h-5 rounded-full bg-flame-500 text-white text-[10px] flex items-center justify-center font-bold animate-pulse">
                    {t.badge}
                  </span>
                )}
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
                          ? 'border-transparent scale-[1.02] shadow-gold pointer-events-none'
                          : 'border-gray-700/60 bg-abyss-800/50 hover:border-ember-400/40 hover:bg-abyss-700/50'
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
              headerRight={
                canReviewApprovals && (
                  <button
                    onClick={() => setShowRecruitModal(true)}
                    className="magic-btn-gold text-xs py-1.5 px-3"
                  >
                    <Plus className="w-3.5 h-3.5" /> 招募新成员
                  </button>
                )
              }
            >
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-abyss-700/50 border border-gray-700/50 text-center">
                    <div className="text-ember-300 font-bold">{fireStation.members.filter(m => m.status === 'idle').length}</div>
                    <div className="text-gray-400">待命</div>
                  </div>
                  <div className="p-2 rounded-lg bg-flame-500/15 border border-flame-400/40 text-center">
                    <div className="text-flame-300 font-bold">{fireStation.members.filter(m => m.status === 'on_mission').length}</div>
                    <div className="text-gray-400">任务中</div>
                  </div>
                  <div className="p-2 rounded-lg bg-frost-500/15 border border-frost-400/40 text-center">
                    <div className="text-frost-300 font-bold">{fireStation.members.filter(m => m.status === 'resting').length}</div>
                    <div className="text-gray-400">休整中</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {fireStation.members.map((m) => (
                    <div key={m.id} className="relative">
                      <MemberCard
                        member={m}
                        showPromote
                        canPromote={m.role === 'firefighter' && m.skillLevel >= 50 && m.status === 'idle' && (canReviewApprovals || currentStationRole === 'lieutenant')}
                        onPromote={() => handlePromote(m.id)}
                      />
                      {m.status === 'resting' && m.restTimer > 0 && (
                        <div className="absolute top-2 right-2 z-10 flex items-center gap-1 px-2 py-1 rounded-full bg-frost-500/20 border border-frost-400/40 text-[10px] text-frost-300">
                          <Clock className="w-3 h-3" /> {formatTime(m.restTimer)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </MagicCard>
          )}

          {activeTab === 'approvals' && (
            <div className="space-y-4">
              {!canReviewApprovals && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-frost-500/10 border border-frost-400/30 text-sm text-frost-200">
                  <Lock className="w-4 h-4 flex-shrink-0" />
                  <span>
                    当前身份：<span className="font-bold">{currentRoleMeta.label}</span>
                    {currentStationRole === 'lieutenant' ? ' · 仅可查看记录，批准/拒绝请联系首席消防官' : ' · 无审批权限'}
                  </span>
                </div>
              )}

              <MagicCard
                title="待处理审批"
                subtitle={`${pendingApprovals.length} 项等待处理`}
                icon={<ShieldCheck className="w-5 h-5" />}
                glow="flame"
              >
                {pendingApprovals.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Check className="w-12 h-12 mx-auto mb-2 text-ember-300 opacity-50" />
                    <p>暂无待处理审批</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {pendingApprovals.map((a) => (
                      <div
                        key={a.id}
                        className="p-4 rounded-xl bg-gradient-to-r from-abyss-700/60 to-abyss-800/40 border border-gray-700/40 hover:border-ember-400/40 transition"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-ember-500/30 to-flame-500/30 border border-ember-400/40 flex items-center justify-center text-2xl flex-shrink-0">
                            {a.applicantAvatar}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-white">{a.applicantName}</span>
                              <span className={cn('tag text-[10px]', a.type === 'recruit' ? 'tag-frost' : 'tag-epic')}>
                                {a.type === 'recruit' ? '招募申请' : '晋升申请'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">{a.description}</p>
                            {a.type === 'promote' && a.previousRole && a.targetRole && renderPromoteChange(a.previousRole, a.targetRole)}
                            {a.targetRole && (
                              <div className="flex items-center gap-2 mt-2 text-xs">
                                <span className="text-gray-400">申请职位:</span>
                                <span className="text-ember-300 font-bold">
                                  {getStationRoleLabel(a.targetRole)}
                                </span>
                                {a.targetSkill && (
                                  <>
                                    <span className="text-gray-500">·</span>
                                    <span className="text-gray-400">技能等级:</span>
                                    <span className="text-frost-300 font-bold">{a.targetSkill}</span>
                                  </>
                                )}
                              </div>
                            )}
                            <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-500">
                              <Clock className="w-3 h-3" />
                              申请于 {new Date(a.createdAt).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <button
                              onClick={() => handleReject(a.id)}
                              disabled={!canReviewApprovals}
                              className={cn(
                                'magic-btn-ghost !px-3 !py-1.5 text-xs',
                                !canReviewApprovals && 'opacity-50 cursor-not-allowed'
                              )}
                            >
                              <X className="w-3.5 h-3.5" /> 拒绝
                            </button>
                            <button
                              onClick={() => handleApprove(a.id)}
                              disabled={!canReviewApprovals}
                              className={cn(
                                'magic-btn-gold !px-3 !py-1.5 text-xs',
                                !canReviewApprovals && 'opacity-50 cursor-not-allowed'
                              )}
                            >
                              <Check className="w-3.5 h-3.5" /> 批准
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </MagicCard>

              {historyApprovals.length > 0 && (
                <MagicCard title="审批历史" subtitle="最近15条处理记录" icon={<Clock className="w-5 h-5" />}>
                  <div className="space-y-2">
                    {historyApprovals.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-start gap-3 p-3 rounded-lg bg-abyss-700/30 border border-gray-700/30"
                      >
                        <div className="text-xl flex-shrink-0 mt-0.5">{a.applicantAvatar}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs flex-wrap">
                            <span className="font-bold text-white">{a.applicantName}</span>
                            <span className={cn('tag text-[9px]', a.type === 'recruit' ? 'tag-frost' : 'tag-epic')}>
                              {a.type === 'recruit' ? '招募' : '晋升'}
                            </span>
                            <span className={cn('tag text-[9px]', a.status === 'approved' ? 'tag-rare' : 'tag-common')}>
                              {a.status === 'approved' ? '已批准' : '已拒绝'}
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-400 mt-1">{a.description}</div>
                          {a.type === 'promote' && a.previousRole && a.targetRole && renderPromoteChange(a.previousRole, a.targetRole)}
                          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-500">
                            {a.reviewerName && (
                              <>
                                <span>审批人: <span className="text-gray-300">{a.reviewerName}</span></span>
                                {a.reviewerRole && (
                                  <span className="text-ember-300">({getStationRoleLabel(a.reviewerRole)})</span>
                                )}
                                <span>·</span>
                              </>
                            )}
                            <span>
                              {a.reviewedAt ? new Date(a.reviewedAt).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </MagicCard>
              )}
            </div>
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

      {showRecruitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-gradient-to-br from-abyss-800 to-abyss-900 border border-ember-400/30 rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-gray-700/50">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-display font-black magic-title">招募新成员</h3>
                <button
                  onClick={() => setShowRecruitModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-abyss-700/50 flex items-center justify-center text-gray-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-sm text-gray-300 block mb-1.5">姓名</label>
                <input
                  type="text"
                  value={recruitForm.name}
                  onChange={(e) => setRecruitForm({ ...recruitForm, name: e.target.value })}
                  placeholder="输入新成员姓名..."
                  className="w-full px-4 py-2.5 rounded-xl bg-abyss-700/60 border border-gray-700/50 text-white placeholder:text-gray-500 focus:outline-none focus:border-ember-400/50 transition"
                />
              </div>
              <div>
                <label className="text-sm text-gray-300 block mb-1.5">选择头像</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATARS.map((av) => (
                    <button
                      key={av}
                      onClick={() => setRecruitForm({ ...recruitForm, avatar: av })}
                      className={cn(
                        'w-10 h-10 rounded-lg border-2 transition flex items-center justify-center text-xl',
                        recruitForm.avatar === av
                          ? 'border-ember-400 bg-ember-500/20 shadow-gold scale-110'
                          : 'border-gray-700/50 bg-abyss-700/40 hover:border-ember-400/40'
                      )}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-300 block mb-1.5">
                  初始技能等级: <span className="text-ember-300 font-bold">{recruitForm.skillLevel}</span>
                </label>
                <input
                  type="range"
                  min="20"
                  max="70"
                  value={recruitForm.skillLevel}
                  onChange={(e) => setRecruitForm({ ...recruitForm, skillLevel: parseInt(e.target.value) })}
                  className="w-full"
                />
                <ProgressBar value={recruitForm.skillLevel} max={70} variant="gold" height="4px" />
              </div>
              <div>
                <label className="text-sm text-gray-300 block mb-1.5">申请职位</label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r.k}
                      onClick={() => setRecruitForm({ ...recruitForm, targetRole: r.k })}
                      className={cn(
                        'py-2 px-3 rounded-lg border text-xs transition',
                        recruitForm.targetRole === r.k
                          ? 'border-ember-400 bg-ember-500/20 text-ember-300 font-bold shadow-gold'
                          : 'border-gray-700/50 bg-abyss-700/40 text-gray-400 hover:border-ember-400/40'
                      )}
                    >
                      {r.l}
                    </button>
                  ))}
                </div>
              </div>
              {recruitForm.skillLevel < 50 && recruitForm.targetRole !== 'firefighter' && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-flame-500/15 border border-flame-400/30">
                  <AlertTriangle className="w-4 h-4 text-flame-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-gray-300">
                    副官及以上职位需要技能等级50+，该申请可能会被首席消防官拒绝
                  </p>
                </div>
              )}
            </div>
            <div className="p-5 border-t border-gray-700/50 flex gap-3">
              <button
                onClick={() => setShowRecruitModal(false)}
                className="magic-btn-ghost flex-1"
              >
                取消
              </button>
              <button
                onClick={handleRecruitSubmit}
                disabled={!recruitForm.name.trim()}
                className="magic-btn-gold flex-1"
              >
                提交申请
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
