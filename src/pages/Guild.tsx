import { useState, useMemo } from 'react';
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
  ShieldCheck,
  Check,
  X,
  Clock,
  ArrowUpRight,
  ArrowDownToLine,
  Eye,
  AlertTriangle,
  ChevronDown,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import ProgressBar from '../components/common/ProgressBar';
import MemberCard from '../components/common/MemberCard';
import EquipmentCard from '../components/common/EquipmentCard';
import { formatNumber, getRoleLabel, formatTime } from '../utils/calculator';
import type { GuildApplicationType, GuildRole, Equipment, GuildApplication } from '../types';
import { cn } from '../lib/utils';

export default function Guild() {
  const {
    guild,
    fireStation,
    contributeGuild,
    createGuildBorrowApplication,
    createGuildDepositApplication,
    createGuildUpgradeApplication,
    approveGuildApplication,
    rejectGuildApplication,
    currentGuildRole,
    setCurrentGuildRole,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'vault' | 'members' | 'upgrade' | 'approvals'>('overview');
  const [contribType, setContribType] = useState<'coins' | 'materials'>('coins');
  const [contribAmount, setContribAmount] = useState('');

  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedVaultEquip, setSelectedVaultEquip] = useState<Equipment | null>(null);
  const [borrowPurpose, setBorrowPurpose] = useState('');
  const [borrowReturnHours, setBorrowReturnHours] = useState(24);
  const [selectedDepositIds, setSelectedDepositIds] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  const roleOptions: { k: GuildRole; label: string; icon: string }[] = [
    { k: 'leader', label: '会长', icon: '👑' },
    { k: 'vice_leader', label: '副会长', icon: '🛡️' },
    { k: 'logistics', label: '后勤官', icon: '📦' },
    { k: 'member', label: '普通成员', icon: '🔥' },
  ];

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToastMsg({ type, msg });
    setTimeout(() => setToastMsg(null), 2500);
  };

  const coinPct = (guild.upgradeProgress.coins / guild.upgradeProgress.target.coins) * 100;
  const matPct = (guild.upgradeProgress.materials / guild.upgradeProgress.target.materials) * 100;
  const canUpgrade = guild.upgradeProgress.coins >= guild.upgradeProgress.target.coins &&
    guild.upgradeProgress.materials >= guild.upgradeProgress.target.materials;

  const canReview = (requiresRole: GuildRole): boolean => {
    if (currentGuildRole === 'leader') return true;
    if (currentGuildRole === 'vice_leader') return requiresRole === 'vice_leader' || requiresRole === 'logistics';
    if (currentGuildRole === 'logistics') return requiresRole === 'logistics';
    return false;
  };

  const visibleApprovals = useMemo(() => {
    return guild.guildApplications.filter((a) => {
      if (a.status !== 'pending') return false;
      return canReview(a.requiresRole);
    });
  }, [guild.guildApplications, currentGuildRole]);

  const historyApprovals = useMemo(
    () => guild.guildApplications.filter((a) => a.status !== 'pending').slice(0, 15),
    [guild.guildApplications]
  );

  const pendingCount = visibleApprovals.length;

  const handleContribute = () => {
    const amt = parseInt(contribAmount, 10);
    if (!amt || amt <= 0) return;
    contributeGuild(contribType, amt);
    setContribAmount('');
    showToast('success', `已贡献 ${amt.toLocaleString()} ${contribType === 'coins' ? '金币' : '材料'}`);
  };

  const handleSubmitBorrow = () => {
    if (!selectedVaultEquip || !borrowPurpose.trim()) {
      showToast('error', '请选择装备并填写用途');
      return;
    }
    const result = createGuildBorrowApplication({
      equipmentId: selectedVaultEquip.id,
      equipmentName: selectedVaultEquip.name,
      purpose: borrowPurpose.trim(),
      expectedReturnHours: borrowReturnHours,
    });
    if (result.ok) {
      showToast('success', '借出申请已提交，等待后勤官审批');
      setShowBorrowModal(false);
      setSelectedVaultEquip(null);
      setBorrowPurpose('');
      setBorrowReturnHours(24);
    } else {
      showToast('error', result.error || '提交失败');
    }
  };

  const handleToggleDeposit = (id: string) => {
    setSelectedDepositIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmitDeposit = () => {
    if (selectedDepositIds.length === 0) {
      showToast('error', '请至少选择一件装备');
      return;
    }
    const equips = fireStation.equipment.filter((e) => !e.isEquipped && selectedDepositIds.includes(e.id));
    const result = createGuildDepositApplication({
      equipmentIds: equips.map((e) => e.id),
      equipmentNames: equips.map((e) => e.name),
    });
    if (result.ok) {
      showToast('success', `已提交 ${equips.length} 件装备的存入申请`);
      setShowDepositModal(false);
      setSelectedDepositIds([]);
    } else {
      showToast('error', result.error || '提交失败');
    }
  };

  const handleSubmitUpgrade = () => {
    const result = createGuildUpgradeApplication();
    if (result.ok) {
      showToast('success', '升级申请已提交，等待会长审批');
      setShowUpgradeModal(false);
    } else {
      showToast('error', result.error || '提交失败');
    }
  };

  const handleApprove = (app: GuildApplication) => {
    const result = approveGuildApplication(app.id);
    if (result.ok) {
      showToast('success', `已批准：${app.type === 'guild_borrow' ? '装备借出' : app.type === 'guild_deposit' ? '装备存入' : '联合中心升级'}`);
    } else {
      showToast('error', result.error || '批准失败');
    }
  };

  const handleReject = (appId: string) => {
    rejectGuildApplication(appId);
    showToast('success', '已拒绝申请');
  };

  const getTypeIcon = (type: GuildApplicationType) => {
    if (type === 'guild_borrow') return <ArrowDownToLine className="w-3.5 h-3.5" />;
    if (type === 'guild_deposit') return <ArrowUpRight className="w-3.5 h-3.5" />;
    return <TrendingUp className="w-3.5 h-3.5" />;
  };
  const getTypeLabel = (type: GuildApplicationType) =>
    type === 'guild_borrow' ? '装备借出' : type === 'guild_deposit' ? '装备存入' : '中心升级';
  const getTypeTagClass = (type: GuildApplicationType) =>
    type === 'guild_borrow'
      ? 'bg-frost-500/20 text-frost-300 border-frost-400/40'
      : type === 'guild_deposit'
      ? 'bg-ember-500/20 text-ember-300 border-ember-400/40'
      : 'bg-flame-500/20 text-flame-300 border-flame-400/40';

  const getStatusBadge = (status: GuildApplication['status']) => {
    if (status === 'pending')
      return <span className="px-2 py-0.5 text-[10px] rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">待审批</span>;
    if (status === 'approved')
      return <span className="px-2 py-0.5 text-[10px] rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">已批准</span>;
    return <span className="px-2 py-0.5 text-[10px] rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/30">已拒绝</span>;
  };

  const getRoleBadgeClass = (role: GuildRole) =>
    role === 'leader'
      ? 'bg-flame-500/20 text-flame-200 border-flame-400/40'
      : role === 'vice_leader'
      ? 'bg-ember-500/20 text-ember-200 border-ember-400/40'
      : role === 'logistics'
      ? 'bg-frost-500/20 text-frost-200 border-frost-400/40'
      : 'bg-gray-500/20 text-gray-300 border-gray-400/40';

  const currentRoleInfo = roleOptions.find((r) => r.k === currentGuildRole)!;
  const canSubmitApplication = currentGuildRole !== 'leader' || true;
  const showApproveButtons = currentGuildRole !== 'member';

  const unequippedStationItems = fireStation.equipment.filter((e) => !e.isEquipped);

  const tabList = [
    { k: 'overview' as const, label: '总览', icon: <Building2 className="w-4 h-4" /> },
    { k: 'upgrade' as const, label: '升级中心', icon: <TrendingUp className="w-4 h-4" /> },
    { k: 'vault' as const, label: '装备库', icon: <Package className="w-4 h-4" /> },
    { k: 'members' as const, label: '成员', icon: <Users className="w-4 h-4" /> },
    { k: 'approvals' as const, label: `审批中心${pendingCount > 0 ? ` ${pendingCount}` : ''}`, icon: <ShieldCheck className="w-4 h-4" />, badge: pendingCount },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-5">
      {toastMsg && (
        <div className={cn(
          'fixed top-4 right-4 z-50 px-5 py-3 rounded-xl shadow-2xl border backdrop-blur-xl animate-bounce-in',
          toastMsg.type === 'success'
            ? 'bg-emerald-900/70 border-emerald-500/40 text-emerald-100'
            : 'bg-rose-900/70 border-rose-500/40 text-rose-100'
        )}>
          <div className="flex items-center gap-2 text-sm font-medium">
            {toastMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            {toastMsg.msg}
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-display text-white tracking-wide">{guild.name}</h1>
          <p className="text-sm text-gray-400 mt-1">{guild.description}</p>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown((v) => !v)}
            className="magic-btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <span className="text-lg">{currentRoleInfo.icon}</span>
            <span className="font-medium">当前身份：{currentRoleInfo.label}</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          {showRoleDropdown && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-gray-700/60 bg-abyss-800/95 backdrop-blur-xl shadow-2xl overflow-hidden z-40">
              {roleOptions.map((r) => (
                <button
                  key={r.k}
                  onClick={() => { setCurrentGuildRole(r.k); setShowRoleDropdown(false); }}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-abyss-600/60 transition',
                    currentGuildRole === r.k ? 'bg-ember-500/15 text-ember-200' : 'text-gray-300'
                  )}
                >
                  <span className="text-lg">{r.icon}</span>
                  <span>{r.label}</span>
                  {currentGuildRole === r.k && <Check className="w-3.5 h-3.5 ml-auto text-ember-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabList.map((t) => (
          <button
            key={t.k}
            onClick={() => setActiveTab(t.k)}
            className={cn(
              'magic-tab flex items-center gap-2 px-4 py-2 text-sm',
              activeTab === t.k && 'magic-tab-active'
            )}
          >
            {t.icon}
            <span>{t.label}</span>
            {t.badge && t.badge > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-flame-500/30 text-flame-200 font-bold">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 总览 */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <MagicCard className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-ember-400" />
              <h3 className="text-lg font-bold text-white">公会建设进度</h3>
            </div>
            <p className="text-xs text-gray-400 mb-4">升级联合中心获得全体加成</p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-300">联合消防中心 Lv.{guild.jointCenterLevel}</span>
                  <span className="text-flame-300 font-mono">{formatNumber(guild.upgradeProgress.coins)} / {formatNumber(guild.upgradeProgress.target.coins)} 💰</span>
                </div>
                <ProgressBar value={coinPct} variant="flame" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-300">装备库 Lv.{guild.equipmentVaultLevel}</span>
                  <span className="text-frost-300 font-mono">{formatNumber(guild.upgradeProgress.materials)} / {formatNumber(guild.upgradeProgress.target.materials)} 💎</span>
                </div>
                <ProgressBar value={matPct} variant="frost" />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-flame-500/10 border border-flame-500/20 text-center">
                <div className="text-flame-300 text-xl font-bold font-display">+{guild.buffs.speedBonus}%</div>
                <div className="text-[11px] text-gray-400 mt-1">速度加成</div>
              </div>
              <div className="p-3 rounded-xl bg-ember-500/10 border border-ember-500/20 text-center">
                <div className="text-ember-300 text-xl font-bold font-display">+{guild.buffs.effectBonus}%</div>
                <div className="text-[11px] text-gray-400 mt-1">效果加成</div>
              </div>
              <div className="p-3 rounded-xl bg-frost-500/10 border border-frost-500/20 text-center">
                <div className="text-frost-300 text-xl font-bold font-display">Lv.{guild.level}</div>
                <div className="text-[11px] text-gray-400 mt-1">公会等级</div>
              </div>
            </div>
          </MagicCard>

          <MagicCard>
            <div className="flex items-center gap-2 mb-3">
              <Coins className="w-5 h-5 text-ember-400" />
              <h3 className="text-lg font-bold text-white">贡献资源</h3>
            </div>
            <p className="text-xs text-gray-400 mb-4">金币和材料共同推动公会建设</p>

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setContribType('coins')}
                className={cn(
                  'flex-1 py-2 rounded-lg text-sm border transition',
                  contribType === 'coins'
                    ? 'bg-ember-500/20 border-ember-400/40 text-ember-200'
                    : 'border-gray-700/60 text-gray-400 hover:border-gray-600'
                )}
              >
                💰 金币
              </button>
              <button
                onClick={() => setContribType('materials')}
                className={cn(
                  'flex-1 py-2 rounded-lg text-sm border transition',
                  contribType === 'materials'
                    ? 'bg-frost-500/20 border-frost-400/40 text-frost-200'
                    : 'border-gray-700/60 text-gray-400 hover:border-gray-600'
                )}
              >
                💎 材料
              </button>
            </div>

            <div className="flex gap-2 mb-3">
              <input
                type="number"
                placeholder="输入贡献数量..."
                value={contribAmount}
                onChange={(e) => setContribAmount(e.target.value)}
                className="magic-input flex-1 text-sm py-2.5"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[100, 1000, 10000].map((n) => (
                <button
                  key={n}
                  onClick={() => setContribAmount(n.toString())}
                  className="py-1.5 rounded-lg text-xs border border-gray-700/60 text-gray-400 hover:border-ember-400/50 hover:text-ember-300 transition"
                >
                  {n >= 1000 ? `${n / 1000}K` : n}
                </button>
              ))}
            </div>

            <button
              onClick={handleContribute}
              disabled={!contribAmount || parseInt(contribAmount, 10) <= 0}
              className="magic-btn-primary w-full py-2.5 text-sm"
            >
              贡献
            </button>
          </MagicCard>
        </div>
      )}

      {/* 升级中心 */}
      {activeTab === 'upgrade' && (
        <MagicCard>
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-ember-400" />
                <h3 className="text-lg font-bold text-white">联合消防中心 Lv.{guild.jointCenterLevel}</h3>
              </div>
              <p className="text-xs text-gray-400 mt-1">资源达标后可发起升级申请，会长批准后全员获得加成</p>
            </div>
            <button
              onClick={() => setShowUpgradeModal(true)}
              disabled={currentGuildRole === 'member'}
              className="magic-btn-primary px-4 py-2 text-sm disabled:opacity-50"
            >
              <Plus className="w-4 h-4 inline mr-1" /> 申请升级
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div className="p-4 rounded-xl bg-abyss-800/40 border border-gray-700/50">
              <div className="text-xs text-gray-400 mb-2">当前加成</div>
              <div className="flex gap-4">
                <div>
                  <div className="text-flame-300 text-2xl font-bold font-display">+{guild.buffs.speedBonus}%</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">速度加成</div>
                </div>
                <div>
                  <div className="text-ember-300 text-2xl font-bold font-display">+{guild.buffs.effectBonus}%</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">效果加成</div>
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-abyss-800/40 border border-gray-700/50">
              <div className="text-xs text-gray-400 mb-2">升级后加成</div>
              <div className="flex gap-4">
                <div>
                  <div className="text-flame-300 text-2xl font-bold font-display">
                    +{guild.buffs.speedBonus + 5}%
                    <span className="text-xs ml-1 text-emerald-400">+5%</span>
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">速度加成</div>
                </div>
                <div>
                  <div className="text-ember-300 text-2xl font-bold font-display">
                    +{guild.buffs.effectBonus + 5}%
                    <span className="text-xs ml-1 text-emerald-400">+5%</span>
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">效果加成</div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-300">金币进度</span>
                <span className={coinPct >= 100 ? 'text-emerald-300' : 'text-flame-300'}>
                  {formatNumber(guild.upgradeProgress.coins)} / {formatNumber(guild.upgradeProgress.target.coins)}
                </span>
              </div>
              <ProgressBar value={coinPct} variant="flame" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-300">材料进度</span>
                <span className={matPct >= 100 ? 'text-emerald-300' : 'text-frost-300'}>
                  {formatNumber(guild.upgradeProgress.materials)} / {formatNumber(guild.upgradeProgress.target.materials)}
                </span>
              </div>
              <ProgressBar value={matPct} variant="frost" />
            </div>
          </div>

          {!canUpgrade && (
            <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-200/90">
                资源未凑齐时无法提交升级申请。还差
                <span className="font-bold text-amber-100 mx-1">
                  {Math.max(0, guild.upgradeProgress.target.coins - guild.upgradeProgress.coins).toLocaleString()} 金币
                </span>
                和
                <span className="font-bold text-amber-100 mx-1">
                  {Math.max(0, guild.upgradeProgress.target.materials - guild.upgradeProgress.materials).toLocaleString()} 材料
                </span>
              </p>
            </div>
          )}
        </MagicCard>
      )}

      {/* 装备库 */}
      {activeTab === 'vault' && (
        <div className="space-y-5">
          <MagicCard>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-frost-400" />
                  <h3 className="text-lg font-bold text-white">装备共享库</h3>
                </div>
                <p className="text-xs text-gray-400 mt-1">{guild.vaultEquipment.length} 件装备供全员调配</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDepositModal(true)}
                  className="magic-btn-secondary px-4 py-2 text-sm"
                >
                  <ArrowUpRight className="w-4 h-4 inline mr-1" /> 申请存入
                </button>
                <button
                  onClick={() => { setSelectedVaultEquip(null); setShowBorrowModal(true); }}
                  disabled={guild.vaultEquipment.length === 0}
                  className="magic-btn-primary px-4 py-2 text-sm disabled:opacity-50"
                >
                  <ArrowDownToLine className="w-4 h-4 inline mr-1" /> 申请借出
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {guild.vaultEquipment.map((e) => (
                <EquipmentCard
                  key={e.id}
                  item={e}
                  showAction
                  actionLabel="申请借出"
                  actionVariant="ghost"
                  onAction={() => { setSelectedVaultEquip(e); setShowBorrowModal(true); }}
                />
              ))}
              {guild.vaultEquipment.length === 0 && (
                <div className="col-span-full text-center py-10 text-gray-500 text-sm">
                  <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  装备库暂无装备
                </div>
              )}
            </div>
          </MagicCard>

          {unequippedStationItems.length > 0 && (
            <MagicCard>
              <div className="flex items-center gap-2 mb-3">
                <Wrench className="w-5 h-5 text-gray-400" />
                <h3 className="text-base font-bold text-white">我的未装备物品</h3>
                <span className="text-xs text-gray-500">（{unequippedStationItems.length}件）</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {unequippedStationItems.map((e) => (
                  <EquipmentCard
                    key={e.id}
                    item={e}
                    showAction
                    actionLabel="申请存入"
                    actionVariant="ghost"
                    onAction={() => { setSelectedDepositIds([e.id]); setShowDepositModal(true); }}
                  />
                ))}
              </div>
            </MagicCard>
          )}
        </div>
      )}

      {/* 成员 */}
      {activeTab === 'members' && (
        <MagicCard>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-ember-400" />
            <h3 className="text-lg font-bold text-white">公会成员</h3>
            <span className="text-xs text-gray-500">（{guild.members.length}人）</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {guild.members.map((m) => (
              <MemberCard key={m.id} member={m} />
            ))}
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-ember-400" />
              <h3 className="text-base font-bold text-white">贡献排行榜</h3>
            </div>
            <div className="space-y-2">
              {[...guild.members]
                .sort((a, b) => b.coinContribution + b.materialContribution - a.coinContribution - a.materialContribution)
                .slice(0, 6)
                .map((m, i) => (
                  <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-abyss-800/40 border border-gray-700/40">
                    <div className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                      i === 0 ? 'bg-amber-500/30 text-amber-200 border border-amber-400/40' :
                      i === 1 ? 'bg-gray-300/20 text-gray-200 border border-gray-400/40' :
                      i === 2 ? 'bg-orange-700/30 text-orange-300 border border-orange-500/40' :
                      'bg-gray-700/30 text-gray-400 border border-gray-600/40'
                    )}>
                      {i + 1}
                    </div>
                    <span className="text-xl">{m.avatar}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-white truncate">{m.name}</span>
                        <span className={cn('px-1.5 py-0.5 text-[9px] rounded-full border', getRoleBadgeClass(m.role))}>
                          {getRoleLabel(m.role).label}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500">
                        扑救 {m.fireContribution} 场 · 贡献 {formatNumber(m.coinContribution)}💰 {formatNumber(m.materialContribution)}💎
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </MagicCard>
      )}

      {/* 审批中心 */}
      {activeTab === 'approvals' && (
        <div className="space-y-5">
          <MagicCard>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-ember-400" />
                  <h3 className="text-lg font-bold text-white">待处理审批</h3>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {currentGuildRole === 'member'
                    ? '普通成员仅可查看审批记录，无审批权限'
                    : `${visibleApprovals.length} 项等待您的决定（当前身份：${currentRoleInfo.label}）`}
                </p>
              </div>
            </div>

            {currentGuildRole === 'member' ? (
              <div className="p-6 text-center rounded-xl bg-gray-800/30 border border-gray-700/40">
                <Eye className="w-10 h-10 mx-auto mb-2 opacity-40 text-gray-400" />
                <p className="text-sm text-gray-400">您当前为普通成员，仅可查看下方的审批历史记录</p>
              </div>
            ) : visibleApprovals.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-gray-800/30 border border-gray-700/40">
                <Check className="w-10 h-10 mx-auto mb-2 text-emerald-400 opacity-60" />
                <p className="text-sm text-gray-400">暂无需要您处理的申请</p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleApprovals.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-xl bg-abyss-800/60 border border-gray-700/60 hover:border-ember-400/30 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={cn('px-2 py-0.5 text-[10px] rounded-full border flex items-center gap-1', getTypeTagClass(app.type))}>
                            {getTypeIcon(app.type)} {getTypeLabel(app.type)}
                          </span>
                          {getStatusBadge(app.status)}
                          <span className={cn('px-1.5 py-0.5 text-[9px] rounded-full border', getRoleBadgeClass(app.requiresRole))}>
                            需{getRoleLabel(app.requiresRole).label}审批
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-lg">{app.applicantAvatar}</span>
                          <span className="text-sm font-medium text-white">{app.applicantName}</span>
                          <span className="text-xs text-gray-500">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {formatTime(Math.floor((Date.now() - app.createdAt) / 1000))}前提交
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-gray-300">{app.description}</p>
                        {app.type === 'guild_borrow' && app.purpose && (
                          <p className="mt-1 text-xs text-frost-300/90">
                            📌 用途：{app.purpose}
                            {app.expectedReturnAt && (
                              <span className="ml-3">
                                ⏰ 预计归还：{formatTime(Math.max(0, Math.floor((app.expectedReturnAt - Date.now()) / 1000)))}
                              </span>
                            )}
                          </p>
                        )}
                        {app.type === 'guild_deposit' && app.equipmentNames && (
                          <p className="mt-1 text-xs text-ember-300/90">
                            📦 存入清单：{app.equipmentNames.join('、')}
                          </p>
                        )}
                        {app.type === 'guild_upgrade' && app.upgradeDelta && (
                          <div className="mt-2 p-2 rounded-lg bg-flame-500/10 border border-flame-500/20">
                            <div className="text-xs text-flame-200 flex flex-wrap gap-3">
                              <span>等级：Lv.{app.upgradeDelta.levelFrom} → Lv.{app.upgradeDelta.levelTo}</span>
                              <span>速度+{app.upgradeDelta.speedBonus}%</span>
                              <span>效果+{app.upgradeDelta.effectBonus}%</span>
                            </div>
                          </div>
                        )}
                      </div>
                      {showApproveButtons && canReview(app.requiresRole) && (
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => handleReject(app.id)}
                            className="px-3 py-1.5 text-xs rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 transition flex items-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" /> 拒绝
                          </button>
                          <button
                            onClick={() => handleApprove(app)}
                            className="px-3 py-1.5 text-xs rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> 批准
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </MagicCard>

          {historyApprovals.length > 0 && (
            <MagicCard>
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-gray-400" />
                <h3 className="text-base font-bold text-white">审批历史</h3>
              </div>
              <div className="space-y-2">
                {historyApprovals.map((app) => (
                  <div key={app.id} className="p-3 rounded-xl bg-abyss-800/40 border border-gray-700/50">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span className={cn('px-1.5 py-0.5 text-[9px] rounded-full border flex items-center gap-0.5', getTypeTagClass(app.type))}>
                          {getTypeIcon(app.type)} {getTypeLabel(app.type)}
                        </span>
                        {getStatusBadge(app.status)}
                        <span className="text-sm font-medium text-white truncate">{app.applicantName}</span>
                        {app.reviewerName && (
                          <span className="text-[11px] text-gray-400">
                            → {app.reviewerName}
                            {app.reviewerRole && (
                              <span className={cn('ml-1 px-1 py-0.5 rounded-full border text-[9px]', getRoleBadgeClass(app.reviewerRole))}>
                                {getRoleLabel(app.reviewerRole).label}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      {app.reviewedAt && (
                        <span className="text-[11px] text-gray-500 shrink-0">
                          {formatTime(Math.floor((Date.now() - app.reviewedAt) / 1000))}前
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-gray-300">{app.description}</p>
                    {app.type === 'guild_upgrade' && app.upgradeDelta && (
                      <div className="mt-1.5 flex flex-wrap gap-3 text-[11px]">
                        <span className="text-flame-300">等级 Lv.{app.upgradeDelta.levelFrom}→Lv.{app.upgradeDelta.levelTo}</span>
                        <span className="text-ember-300">速度+{app.upgradeDelta.speedBonus}%</span>
                        <span className="text-ember-300">效果+{app.upgradeDelta.effectBonus}%</span>
                        {app.upgradeDelta.resourcesSpent && (
                          <span className="text-gray-400">
                            消耗 {app.upgradeDelta.resourcesSpent.coins.toLocaleString()}💰 + {app.upgradeDelta.resourcesSpent.materials.toLocaleString()}💎
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </MagicCard>
          )}
        </div>
      )}

      {/* 借出 Modal */}
      {showBorrowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="magic-card w-full max-w-lg">
            <div className="flex items-center gap-2 mb-4">
              <ArrowDownToLine className="w-5 h-5 text-frost-400" />
              <h3 className="text-lg font-bold text-white">申请借出装备</h3>
            </div>

            {!selectedVaultEquip ? (
              <div>
                <p className="text-sm text-gray-400 mb-3">选择要借出的装备：</p>
                <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                  {guild.vaultEquipment.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => setSelectedVaultEquip(e)}
                      className="w-full text-left p-3 rounded-xl bg-abyss-700/50 border border-gray-700/50 hover:border-frost-400/40 hover:bg-abyss-600/40 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">
                          {({ helmet: '🪖', hose: '🧵', extinguisher: '🧯', magic_tool: '🪄', blueprint: '📜' } as Record<string, string>)[e.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white">{e.name}</div>
                          <div className="text-xs text-gray-400">效率 +{e.efficiencyBonus}% · {getRarityLabel(e.rarity)}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-abyss-700/50 border border-gray-700/50">
                  <div className="text-xs text-gray-400 mb-1">已选择装备</div>
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">
                      {({ helmet: '🪖', hose: '🧵', extinguisher: '🧯', magic_tool: '🪄', blueprint: '📜' } as Record<string, string>)[selectedVaultEquip.type]}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{selectedVaultEquip.name}</div>
                      <div className="text-xs text-gray-400">效率 +{selectedVaultEquip.efficiencyBonus}% · {getRarityLabel(selectedVaultEquip.rarity)}</div>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-300 block mb-1.5">使用用途</label>
                  <textarea
                    value={borrowPurpose}
                    onChange={(e) => setBorrowPurpose(e.target.value)}
                    placeholder="详细说明使用场景，例如：参与远古火龙苏醒救援任务..."
                    rows={3}
                    className="magic-input w-full text-sm resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-300 block mb-1.5">预计归还时间（{borrowReturnHours}小时后）</label>
                  <input
                    type="range"
                    min={1}
                    max={72}
                    value={borrowReturnHours}
                    onChange={(e) => setBorrowReturnHours(parseInt(e.target.value, 10))}
                    className="w-full accent-ember-400"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                    <span>1小时</span>
                    <span>24小时</span>
                    <span>72小时</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setShowBorrowModal(false); setSelectedVaultEquip(null); setBorrowPurpose(''); }} className="magic-btn-ghost flex-1 py-2 text-sm">
                    取消
                  </button>
                  <button
                    onClick={() => setSelectedVaultEquip(null)}
                    className="magic-btn-secondary px-4 py-2 text-sm"
                  >
                    重新选择
                  </button>
                  <button
                    onClick={handleSubmitBorrow}
                    disabled={!borrowPurpose.trim()}
                    className="magic-btn-primary flex-1 py-2 text-sm disabled:opacity-50"
                  >
                    提交申请
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 存入 Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="magic-card w-full max-w-lg max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-ember-400" />
                <h3 className="text-lg font-bold text-white">申请存入装备</h3>
              </div>
              {selectedDepositIds.length > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-ember-500/20 text-ember-300 border border-ember-400/40">
                  已选 {selectedDepositIds.length} 件
                </span>
              )}
            </div>

            {unequippedStationItems.length === 0 ? (
              <div className="py-10 text-center">
                <Package className="w-10 h-10 mx-auto mb-2 opacity-30 text-gray-400" />
                <p className="text-sm text-gray-500">您暂无可存入的未装备物品</p>
              </div>
            ) : (
              <>
                <p className="text-xs text-gray-400 mb-3">可多选，提交后等待副会长审批：</p>
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {unequippedStationItems.map((e) => {
                    const checked = selectedDepositIds.includes(e.id);
                    return (
                      <button
                        key={e.id}
                        onClick={() => handleToggleDeposit(e.id)}
                        className={cn(
                          'w-full text-left p-3 rounded-xl border transition flex items-center gap-3',
                          checked
                            ? 'bg-ember-500/15 border-ember-400/40'
                            : 'bg-abyss-700/50 border-gray-700/50 hover:border-ember-400/30'
                        )}
                      >
                        <div className={cn(
                          'w-5 h-5 rounded flex items-center justify-center border shrink-0 transition',
                          checked
                            ? 'bg-ember-500 border-ember-400 text-white'
                            : 'border-gray-600'
                        )}>
                          {checked && <Check className="w-3 h-3" />}
                        </div>
                        <div className="text-2xl">
                          {({ helmet: '🪖', hose: '🧵', extinguisher: '🧯', magic_tool: '🪄', blueprint: '📜' } as Record<string, string>)[e.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white">{e.name}</div>
                          <div className="text-xs text-gray-400">效率 +{e.efficiencyBonus}% · {getRarityLabel(e.rarity)}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-700/40">
                  <button onClick={() => { setShowDepositModal(false); setSelectedDepositIds([]); }} className="magic-btn-ghost flex-1 py-2 text-sm">
                    取消
                  </button>
                  <button
                    onClick={handleSubmitDeposit}
                    disabled={selectedDepositIds.length === 0}
                    className="magic-btn-primary flex-1 py-2 text-sm disabled:opacity-50"
                  >
                    提交申请（{selectedDepositIds.length}件）
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 升级 Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="magic-card w-full max-w-md">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-flame-400" />
              <h3 className="text-lg font-bold text-white">申请升级联合消防中心</h3>
            </div>

            <div className="space-y-3 mb-5">
              <div className="p-4 rounded-xl bg-abyss-800/60 border border-gray-700/50">
                <div className="text-xs text-gray-400 mb-2">目标等级</div>
                <div className="text-flame-300 text-2xl font-bold font-display">
                  Lv.{guild.jointCenterLevel} → Lv.{guild.jointCenterLevel + 1}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-flame-500/10 border border-flame-500/20">
                  <div className="text-[11px] text-gray-400">当前速度</div>
                  <div className="text-flame-300 text-lg font-bold">+{guild.buffs.speedBonus}%</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-[11px] text-gray-400">升级后速度</div>
                  <div className="text-emerald-300 text-lg font-bold">+{guild.buffs.speedBonus + 5}%</div>
                </div>
                <div className="p-3 rounded-xl bg-ember-500/10 border border-ember-500/20">
                  <div className="text-[11px] text-gray-400">当前效果</div>
                  <div className="text-ember-300 text-lg font-bold">+{guild.buffs.effectBonus}%</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-[11px] text-gray-400">升级后效果</div>
                  <div className="text-emerald-300 text-lg font-bold">+{guild.buffs.effectBonus + 5}%</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-gray-800/40 border border-gray-700/50">
                <div className="text-xs text-gray-400 mb-1.5">资源消耗（批准时从公会库扣除）</div>
                <div className="flex gap-4 text-sm">
                  <span className="text-flame-300">💰 {guild.upgradeProgress.target.coins.toLocaleString()} 金币</span>
                  <span className="text-frost-300">💎 {guild.upgradeProgress.target.materials.toLocaleString()} 材料</span>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">金币进度</span>
                    <span className={coinPct >= 100 ? 'text-emerald-300' : 'text-flame-300'}>
                      {guild.upgradeProgress.coins.toLocaleString()} / {guild.upgradeProgress.target.coins.toLocaleString()}
                    </span>
                  </div>
                  <ProgressBar value={coinPct} variant="flame" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">材料进度</span>
                    <span className={matPct >= 100 ? 'text-emerald-300' : 'text-frost-300'}>
                      {guild.upgradeProgress.materials.toLocaleString()} / {guild.upgradeProgress.target.materials.toLocaleString()}
                    </span>
                  </div>
                  <ProgressBar value={matPct} variant="frost" />
                </div>
              </div>

              {!canUpgrade && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                  <p className="text-xs text-amber-200/90">资源不足，暂无法提交升级申请</p>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={() => setShowUpgradeModal(false)} className="magic-btn-ghost flex-1 py-2 text-sm">
                取消
              </button>
              <button
                onClick={handleSubmitUpgrade}
                disabled={!canUpgrade || currentGuildRole === 'member'}
                className="magic-btn-primary flex-1 py-2 text-sm disabled:opacity-50"
              >
                提交升级申请
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getRarityLabel(r: string) {
  return r === 'legendary' ? '传说' : r === 'epic' ? '史诗' : r === 'rare' ? '稀有' : '普通';
}
