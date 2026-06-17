import { create } from 'zustand';
import type {
  FireStation,
  FireEvent,
  FireEventStatus,
  MarketListing,
  Guild,
  WeeklyReport,
  LeaderboardEntry,
  CitySecurity,
  TradeDeal,
  BuildingStyle,
  Strategy,
  Equipment,
  MemberRole,
  EquipmentType,
  EquipmentRarity,
  GuildApplication,
  GuildApplicationType,
  GuildRole,
} from '../types';
import type { ApprovalRecord, Member } from '../types';
import {
  buildInitialFireStation,
  buildInitialFireEvents,
  buildInitialMarketListings,
  buildInitialGuild,
  buildInitialWeeklyReport,
  buildLeaderboard,
  buildInitialCitySecurity,
  buildInitialTradeDeals,
} from '../mock/initialData';
import { calculateEfficiency, calculateRescueRange, getStrategyEffectiveness } from '../utils/calculator';

interface GameState {
  fireStation: FireStation;
  fireEvents: FireEvent[];
  marketListings: MarketListing[];
  tradeDeals: TradeDeal[];
  guild: Guild;
  weeklyReport: WeeklyReport;
  leaderboard: {
    station: LeaderboardEntry[];
    firePoints: LeaderboardEntry[];
    guild: LeaderboardEntry[];
  };
  citySecurity: CitySecurity;
  selectedFireId: string | null;
  tick: number;
  currentGuildRole: GuildRole;
  currentStationRole: MemberRole;

  setCurrentGuildRole: (role: GuildRole) => void;
  setCurrentStationRole: (role: MemberRole) => void;
  setSelectedFire: (id: string | null) => void;
  updateBuildingStyle: (style: BuildingStyle) => void;
  dispatchTeam: (fireId: string, teamIds: string[], strategy: Strategy) => void;
  buyItem: (listingId: string) => void;
  listItem: (item: Equipment, price: number) => MarketListing | null;
  contributeGuild: (type: 'coins' | 'materials', amount: number) => void;
  contributeMember: (memberId: string, type: 'coins' | 'materials', amount: number) => void;
  tickEngine: () => void;
  generateNewFire: () => void;
  simulateTradeDeal: () => void;
  approveMemberPromotion: (memberId: string) => void;
  equipItem: (equipmentId: string) => void;

  createRecruitApproval: (data: { name: string; avatar: string; skillLevel: number; targetRole: MemberRole }) => void;
  createPromoteApproval: (memberId: string) => void;
  approveApproval: (approvalId: string) => void;
  rejectApproval: (approvalId: string) => void;

  createGuildBorrowApplication: (data: { equipmentId: string; equipmentName: string; purpose: string; expectedReturnHours: number }) => { ok: boolean; error?: string };
  createGuildDepositApplication: (data: { equipmentIds: string[]; equipmentNames: string[] }) => { ok: boolean; error?: string };
  createGuildUpgradeApplication: () => { ok: boolean; error?: string };
  approveGuildApplication: (appId: string) => { ok: boolean; error?: string };
  rejectGuildApplication: (appId: string) => void;

  getPriceSuggestion: (itemType: EquipmentType, rarity: EquipmentRarity) => { avg: number; min: number; max: number; deals: TradeDeal[] };
}

const FIRE_TYPES: Array<{ type: FireEvent['type']; typeName: string; icon: string }> = [
  { type: 'building', typeName: '商铺连环起火', icon: '🏪' },
  { type: 'forest', typeName: '森林精灵领地大火', icon: '🌲' },
  { type: 'magic_flame', typeName: '奥术实验失控', icon: '🔮' },
  { type: 'underground', typeName: '矿道瓦斯爆炸', icon: '⛏️' },
  { type: 'dragon', typeName: '火龙过境袭击', icon: '🐲' },
  { type: 'building', typeName: '贵族宅邸火灾', icon: '🏰' },
  { type: 'magic_flame', typeName: '召唤阵烈焰', icon: '✨' },
];

const LOCATIONS = [
  { x: 22, y: 38, name: '老城区·西街' },
  { x: 72, y: 25, name: '魔法学院·实验楼' },
  { x: 45, y: 62, name: '中央集市·内圈' },
  { x: 85, y: 68, name: '东码头·仓库区' },
  { x: 15, y: 75, name: '翠绿边境·南林' },
  { x: 58, y: 15, name: '贵族区·山景台' },
  { x: 38, y: 88, name: '矮人领地·北矿' },
];

const AVATARS = ['🔥', '❄️', '⚡', '🌪️', '🛡️', '✨', '💎', '🪨', '🌟', '💠'];

export const useGameStore = create<GameState>((set, get) => ({
  fireStation: buildInitialFireStation(),
  fireEvents: buildInitialFireEvents(),
  marketListings: buildInitialMarketListings(),
  tradeDeals: buildInitialTradeDeals(),
  guild: buildInitialGuild(),
  weeklyReport: buildInitialWeeklyReport(),
  leaderboard: buildLeaderboard(),
  citySecurity: buildInitialCitySecurity(),
  selectedFireId: null,
  tick: 0,
  currentGuildRole: 'leader',
  currentStationRole: 'chief',

  setCurrentGuildRole: (role) => set({ currentGuildRole: role }),
  setCurrentStationRole: (role) => set({ currentStationRole: role }),

  setSelectedFire: (id) => set({ selectedFireId: id }),

  updateBuildingStyle: (style) => {
    const styleBonuses: Record<BuildingStyle, { efficiency: number; range: number }> = {
      flame_fortress: { efficiency: 15, range: 5 },
      water_tower: { efficiency: 8, range: 15 },
      wind_fortress: { efficiency: 10, range: 12 },
    };
    const bonus = styleBonuses[style];
    set((state) => {
      const station = { ...state.fireStation, buildingStyle: style, buildingBonus: bonus };
      station.efficiency = calculateEfficiency(
        bonus.efficiency,
        station.fireEngines,
        station.equipment,
        station.members
      );
      station.rescueRange = calculateRescueRange(bonus.range, station.fireEngines);
      return { fireStation: station };
    });
  },

  dispatchTeam: (fireId, teamIds, strategy) => {
    set((state) => {
      const events = state.fireEvents.map((f) => {
        if (f.id !== fireId) return f;
        const strat = getStrategyEffectiveness(strategy, f.type);
        return {
          ...f,
          status: 'assigned' as const,
          strategy,
          assignedTeams: teamIds,
          progress: 5,
        };
      });
      const station = { ...state.fireStation };
      station.members = station.members.map((m) =>
        teamIds.includes(m.id) ? { ...m, status: 'on_mission' as const, restTimer: 0 } : m
      );
      return { fireEvents: events, fireStation: station, selectedFireId: null };
    });
  },

  buyItem: (listingId) => {
    set((state) => {
      const listing = state.marketListings.find((l) => l.id === listingId);
      if (!listing || state.fireStation.coins < listing.price) return state;

      const deal: TradeDeal = {
        id: `deal-${Date.now()}`,
        listingId,
        buyerId: state.fireStation.id,
        buyerName: state.fireStation.name,
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        itemName: listing.item.name,
        itemType: listing.item.type,
        itemRarity: listing.item.rarity,
        price: listing.price,
        dealTime: Date.now(),
      };

      const newItem: Equipment = {
        ...listing.item,
        id: `eq-bought-${Date.now()}`,
        isEquipped: false,
      };

      return {
        marketListings: state.marketListings.filter((l) => l.id !== listingId),
        tradeDeals: [deal, ...state.tradeDeals].slice(0, 50),
        fireStation: {
          ...state.fireStation,
          coins: state.fireStation.coins - listing.price,
          equipment: [...state.fireStation.equipment, newItem],
        },
      };
    });
  },

  listItem: (item, price) => {
    const suggestion = get().getPriceSuggestion(item.type, item.rarity);
    let newListing: MarketListing | null = null;
    set((state) => {
      const avg = suggestion.avg > 0 ? suggestion.avg : Math.round(item.price * (0.9 + Math.random() * 0.2));
      const listing: MarketListing = {
        id: `list-${Date.now()}`,
        sellerId: state.fireStation.id,
        sellerName: state.fireStation.name,
        item: { ...item, isEquipped: false },
        price,
        suggestedPriceRange: {
          min: suggestion.min > 0 ? suggestion.min : Math.round(avg * 0.8),
          max: suggestion.max > 0 ? suggestion.max : Math.round(avg * 1.2),
          avg,
        },
        listedAt: Date.now(),
        status: 'active',
        priceHistory: suggestion.deals.length > 0
          ? suggestion.deals.slice(0, 7).reverse().map((d, i) => ({
              day: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'][6 - i],
              value: d.price,
            }))
          : Array.from({ length: 7 }, (_, i) => ({
              day: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'][i],
              value: Math.round(avg * (0.85 + Math.random() * 0.3)),
            })),
      };
      newListing = listing;
      return {
        marketListings: [listing, ...state.marketListings],
        fireStation: {
          ...state.fireStation,
          equipment: state.fireStation.equipment.filter((e) => e.id !== item.id),
        },
      };
    });
    return newListing;
  },

  contributeGuild: (type, amount) => {
    set((state) => {
      if (
        (type === 'coins' && state.fireStation.coins < amount) ||
        (type === 'materials' && state.fireStation.materials < amount)
      )
        return state;
      return {
        guild: {
          ...state.guild,
          upgradeProgress: {
            ...state.guild.upgradeProgress,
            [type]: state.guild.upgradeProgress[type] + amount,
          },
          totalContribution: state.guild.totalContribution + amount,
        },
        fireStation: {
          ...state.fireStation,
          [type]: state.fireStation[type] - amount,
        },
      };
    });
  },

  contributeMember: (memberId, type, amount) => {
    set((state) => ({
      guild: {
        ...state.guild,
        members: state.guild.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                [type === 'coins' ? 'coinContribution' : 'materialContribution']:
                  m[type === 'coins' ? 'coinContribution' : 'materialContribution'] + amount,
              }
            : m
        ),
      },
    }));
  },

  tickEngine: () => {
    set((state) => {
      const events = state.fireEvents.map((f) => {
        if (f.status === 'resolved' || f.status === 'failed') return f;
        let { remainingTime, progress, trappedPeople } = f;
        let status: FireEventStatus = f.status;
        remainingTime = Math.max(0, remainingTime - 2);

        if (status === 'assigned') {
          const strat = f.strategy ? getStrategyEffectiveness(f.strategy, f.type) : { multiplier: 1 };
          const guildBonus = 1 + state.guild.buffs.effectBonus / 100;
          const baseProgress = 1.5 * strat.multiplier * (state.fireStation.efficiency / 70) * guildBonus;
          progress = Math.min(100, progress + baseProgress + Math.random() * 0.8);
          if (progress >= 100) {
            status = 'resolved';
          }
        }

        if (remainingTime <= 0 && progress < 100 && status !== 'resolved') {
          status = 'failed';
          trappedPeople = Math.max(0, trappedPeople - Math.ceil(trappedPeople * 0.4));
        }

        return { ...f, remainingTime, progress, status, trappedPeople };
      });

      const activeCount = events.filter((e) => e.status === 'assigned').length;
      const newTrend = [...state.citySecurity.trend];
      if (state.tick % 30 === 0) {
        newTrend[6] = { ...newTrend[6], score: state.citySecurity.todayScore };
      }

      const resolvedIds = new Set(
        events.filter((e, i) => e.status === 'resolved' && state.fireEvents[i].status !== 'resolved').map((e) => e.id)
      );
      const failedIds = new Set(
        events.filter((e, i) => e.status === 'failed' && state.fireEvents[i].status !== 'failed').map((e) => e.id)
      );

      let { todayScore, firesResolved, firesFailed, peopleRescued, totalFirePoints, coins, materials } = {
        todayScore: state.citySecurity.todayScore,
        firesResolved: state.citySecurity.firesResolved,
        firesFailed: state.citySecurity.firesFailed,
        peopleRescued: state.citySecurity.peopleRescued,
        totalFirePoints: state.fireStation.totalFirePoints,
        coins: state.fireStation.coins,
        materials: state.fireStation.materials,
      };

      events.forEach((e) => {
        if (resolvedIds.has(e.id)) {
          firesResolved++;
          todayScore += Math.round(e.rewards.points * 0.3);
          peopleRescued += e.trappedPeople;
          totalFirePoints += e.rewards.points;
          coins += e.rewards.coins;
          materials += e.rewards.materials;
        }
        if (failedIds.has(e.id)) {
          firesFailed++;
          todayScore = Math.max(0, todayScore - Math.round(e.rewards.points * 0.5));
        }
      });

      const teamMemberIds = new Set(
        events.flatMap((e) => (e.status === 'assigned' ? e.assignedTeams ?? [] : []))
      );
      const justFinishedMemberIds = new Set(
        events.filter((e, i) =>
          (e.status === 'resolved' || e.status === 'failed') &&
          state.fireEvents[i].status === 'assigned'
        ).flatMap((e) => e.assignedTeams ?? [])
      );

      const members = state.fireStation.members.map((m) => {
        const assigned = teamMemberIds.has(m.id);
        const justFinished = justFinishedMemberIds.has(m.id);
        let newStatus = m.status;
        let newTimer = m.restTimer;

        if (assigned) {
          newStatus = 'on_mission';
          newTimer = 0;
        } else if (justFinished) {
          newStatus = 'resting';
          newTimer = 60;
        } else if (m.status === 'resting' && m.restTimer > 0) {
          newTimer = Math.max(0, m.restTimer - 2);
          if (newTimer <= 0) {
            newStatus = 'idle';
          }
        }

        return { ...m, status: newStatus, restTimer: newTimer };
      });

      return {
        fireEvents: events,
        tick: state.tick + 1,
        fireStation: {
          ...state.fireStation,
          members,
          totalFirePoints,
          coins,
          materials,
        },
        citySecurity: {
          ...state.citySecurity,
          todayScore,
          firesResolved,
          firesFailed,
          peopleRescued,
          trend: newTrend,
        },
      };
    });
  },

  generateNewFire: () => {
    set((state) => {
      if (state.fireEvents.filter((e) => e.status === 'active' || e.status === 'assigned').length >= 8)
        return state;
      const t = FIRE_TYPES[Math.floor(Math.random() * FIRE_TYPES.length)];
      const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
      const level = (Math.ceil(Math.random() * 5) as 1 | 2 | 3 | 4 | 5);
      const baseTime = 300 + level * 150;
      const newFire: FireEvent = {
        id: `fire-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: t.type,
        typeName: t.typeName,
        level,
        spreadSpeed: 0.6 + level * 0.5 + Math.random() * 0.4,
        trappedPeople: Math.ceil(Math.random() * 10 + level * 4),
        remainingTime: baseTime,
        totalTime: baseTime,
        position: {
          x: Math.max(5, Math.min(95, loc.x + (Math.random() - 0.5) * 15)),
          y: Math.max(5, Math.min(95, loc.y + (Math.random() - 0.5) * 15)),
          name: loc.name,
        },
        status: 'active',
        progress: 0,
        rewards: {
          points: 800 + level * 1200 + Math.floor(Math.random() * 800),
          coins: 2000 + level * 3000 + Math.floor(Math.random() * 2000),
          materials: 20 + level * 50 + Math.floor(Math.random() * 40),
        },
        icon: t.icon,
        startedAt: Date.now(),
      };
      return { fireEvents: [newFire, ...state.fireEvents] };
    });
  },

  simulateTradeDeal: () => {
    set((state) => {
      if (state.marketListings.length < 3) return state;
      const listing = state.marketListings[Math.floor(Math.random() * state.marketListings.length)];
      const buyerNames = [
        '凤凰涅槃总局',
        '水晶宫救援队',
        '雷霆机动队',
        '石峰矮人铁卫',
        '翠绿精灵卫队',
      ];
      const deal: TradeDeal = {
        id: `deal-sim-${Date.now()}`,
        listingId: listing.id,
        buyerId: `sim-${Date.now()}`,
        buyerName: buyerNames[Math.floor(Math.random() * buyerNames.length)],
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        itemName: listing.item.name,
        itemType: listing.item.type,
        itemRarity: listing.item.rarity,
        price: Math.round(listing.price * (0.95 + Math.random() * 0.1)),
        dealTime: Date.now(),
      };
      return { tradeDeals: [deal, ...state.tradeDeals].slice(0, 50) };
    });
  },

  approveMemberPromotion: (memberId) => {
    set((state) => ({
      fireStation: {
        ...state.fireStation,
        members: state.fireStation.members.map((m) => {
          if (m.id !== memberId) return m;
          if (m.role === 'firefighter') return { ...m, role: 'lieutenant' as const, skillLevel: m.skillLevel + 8 };
          return m;
        }),
      },
    }));
  },

  equipItem: (equipmentId) => {
    set((state) => {
      const target = state.fireStation.equipment.find((e) => e.id === equipmentId);
      if (!target) return state;
      const equip = state.fireStation.equipment.map((e) => {
        if (e.id === equipmentId) return { ...e, isEquipped: !e.isEquipped };
        return e;
      });
      const station = { ...state.fireStation, equipment: equip };
      station.efficiency = calculateEfficiency(
        station.buildingBonus.efficiency,
        station.fireEngines,
        equip,
        station.members
      );
      return { fireStation: station };
    });
  },

  createRecruitApproval: (data) => {
    set((state) => {
      const approval: ApprovalRecord = {
        id: `appr-${Date.now()}`,
        type: 'recruit',
        status: 'pending',
        applicantId: `recruit-${Date.now()}`,
        applicantName: data.name,
        applicantAvatar: data.avatar,
        targetRole: data.targetRole,
        targetSkill: data.skillLevel,
        createdAt: Date.now(),
        description: `申请加入${data.targetRole === 'firefighter' ? '消防员' : data.targetRole === 'lieutenant' ? '副官' : '首席消防官'}`,
      };
      return {
        fireStation: {
          ...state.fireStation,
          approvalRecords: [approval, ...state.fireStation.approvalRecords],
        },
      };
    });
  },

  createPromoteApproval: (memberId) => {
    set((state) => {
      const member = state.fireStation.members.find((m) => m.id === memberId);
      if (!member) return state;
      const targetRole: MemberRole = member.role === 'firefighter' ? 'lieutenant' : 'chief';
      const approval: ApprovalRecord = {
        id: `appr-${Date.now()}`,
        type: 'promote',
        status: 'pending',
        applicantId: member.id,
        applicantName: member.name,
        applicantAvatar: member.avatar,
        previousRole: member.role,
        targetRole,
        targetSkill: member.skillLevel + 5,
        createdAt: Date.now(),
        description: `申请晋升为${targetRole === 'lieutenant' ? '副官' : '首席消防官'}（${member.role === 'firefighter' ? '消防员' : member.role === 'lieutenant' ? '副官' : '首席消防官'} → ${targetRole === 'lieutenant' ? '副官' : '首席消防官'}）`,
      };
      return {
        fireStation: {
          ...state.fireStation,
          approvalRecords: [approval, ...state.fireStation.approvalRecords],
        },
      };
    });
  },

  approveApproval: (approvalId) => {
    set((state) => {
      const approval = state.fireStation.approvalRecords.find((a) => a.id === approvalId);
      if (!approval || approval.status !== 'pending') return state;

      let newMembers = [...state.fireStation.members];
      let finalApproval = { ...approval };

      if (approval.type === 'recruit' && approval.targetRole && approval.targetSkill) {
        const newMember: Member = {
          id: `m-${Date.now()}`,
          name: approval.applicantName,
          role: approval.targetRole,
          skillLevel: approval.targetSkill,
          status: 'idle',
          restTimer: 0,
          joinedAt: Date.now(),
          avatar: approval.applicantAvatar,
        };
        newMembers = [...newMembers, newMember];
      } else if (approval.type === 'promote') {
        newMembers = newMembers.map((m) => {
          if (m.id !== approval.applicantId) return m;
          const prevRole = m.role;
          const newRole: MemberRole = m.role === 'firefighter' ? 'lieutenant' : 'chief';
          finalApproval = {
            ...finalApproval,
            previousRole: prevRole,
            targetRole: newRole,
            description: `晋升成功：${prevRole === 'firefighter' ? '消防员' : prevRole === 'lieutenant' ? '副官' : '首席消防官'} → ${newRole === 'lieutenant' ? '副官' : '首席消防官'}，技能+8`,
          };
          return { ...m, role: newRole, skillLevel: m.skillLevel + 8 };
        });
      }

      const reviewerRole = state.currentStationRole;
      const newApprovalRecords = state.fireStation.approvalRecords.map((a) =>
        a.id === approvalId
          ? {
              ...finalApproval,
              status: 'approved' as const,
              reviewedAt: Date.now(),
              reviewerName: state.fireStation.name,
              reviewerRole,
            }
          : a
      );

      const station = { ...state.fireStation, members: newMembers, approvalRecords: newApprovalRecords };
      station.efficiency = calculateEfficiency(
        station.buildingBonus.efficiency,
        station.fireEngines,
        station.equipment,
        station.members
      );
      station.rescueRange = calculateRescueRange(station.buildingBonus.range, station.fireEngines);

      return { fireStation: station };
    });
  },

  rejectApproval: (approvalId) => {
    set((state) => ({
      fireStation: {
        ...state.fireStation,
        approvalRecords: state.fireStation.approvalRecords.map((a) =>
          a.id === approvalId
            ? {
                ...a,
                status: 'rejected' as const,
                reviewedAt: Date.now(),
                reviewerName: state.fireStation.name,
                reviewerRole: state.currentStationRole,
              }
            : a
        ),
      },
    }));
  },

  createGuildBorrowApplication: (data) => {
    const state = get();
    const equip = state.guild.vaultEquipment.find((e) => e.id === data.equipmentId);
    if (!equip) return { ok: false, error: '装备不存在' };

    const app: GuildApplication = {
      id: `gapp-${Date.now()}`,
      type: 'guild_borrow',
      status: 'pending',
      applicantId: state.fireStation.id,
      applicantName: state.fireStation.name,
      applicantAvatar: '🔥',
      equipmentId: data.equipmentId,
      equipmentName: data.equipmentName,
      purpose: data.purpose,
      expectedReturnAt: Date.now() + data.expectedReturnHours * 3600000,
      requiresRole: 'logistics',
      createdAt: Date.now(),
      description: `申请借出【${data.equipmentName}】，用途：${data.purpose}，预计${data.expectedReturnHours}小时后归还`,
    };

    set({
      guild: {
        ...state.guild,
        guildApplications: [app, ...state.guild.guildApplications],
      },
    });
    return { ok: true };
  },

  createGuildDepositApplication: (data) => {
    const state = get();
    const available = state.fireStation.equipment.filter((e) => !e.isEquipped);
    const selected = available.filter((e) => data.equipmentIds.includes(e.id));
    if (selected.length === 0) return { ok: false, error: '未选择有效的装备' };

    const app: GuildApplication = {
      id: `gapp-${Date.now()}`,
      type: 'guild_deposit',
      status: 'pending',
      applicantId: state.fireStation.id,
      applicantName: state.fireStation.name,
      applicantAvatar: '🔥',
      equipmentIds: data.equipmentIds,
      equipmentNames: data.equipmentNames,
      requiresRole: 'vice_leader',
      createdAt: Date.now(),
      description: `申请存入装备共${data.equipmentIds.length}件：${data.equipmentNames.join('、')}`,
    };

    set({
      guild: {
        ...state.guild,
        guildApplications: [app, ...state.guild.guildApplications],
      },
    });
    return { ok: true };
  },

  createGuildUpgradeApplication: () => {
    const state = get();
    const progress = state.guild.upgradeProgress;
    if (progress.coins < progress.target.coins || progress.materials < progress.target.materials) {
      return {
        ok: false,
        error: `资源不足，需${progress.target.coins.toLocaleString()}金币+${progress.target.materials.toLocaleString()}材料`,
      };
    }

    const app: GuildApplication = {
      id: `gapp-${Date.now()}`,
      type: 'guild_upgrade',
      status: 'pending',
      applicantId: state.fireStation.id,
      applicantName: state.fireStation.name,
      applicantAvatar: '🔥',
      targetLevel: state.guild.jointCenterLevel + 1,
      requiresRole: 'leader',
      createdAt: Date.now(),
      description: `申请升级联合消防中心至 Lv.${state.guild.jointCenterLevel + 1}（将消耗${progress.target.coins.toLocaleString()}金币+${progress.target.materials.toLocaleString()}材料，速度+5%、效果+5%）`,
    };

    set({
      guild: {
        ...state.guild,
        guildApplications: [app, ...state.guild.guildApplications],
      },
    });
    return { ok: true };
  },

  approveGuildApplication: (appId) => {
    const state = get();
    const app = state.guild.guildApplications.find((a) => a.id === appId);
    if (!app || app.status !== 'pending') return { ok: false, error: '申请不存在或已处理' };

    let newVaultEquipment = [...state.guild.vaultEquipment];
    let newUpgradeProgress = { ...state.guild.upgradeProgress };
    let newBuffs = { ...state.guild.buffs };
    let newJointCenterLevel = state.guild.jointCenterLevel;
    let newEquipmentVaultLevel = state.guild.equipmentVaultLevel;
    let newLevel = state.guild.level;
    let newStationEquipment = [...state.fireStation.equipment];
    let upgradeDelta: GuildApplication['upgradeDelta'] | undefined;

    if (app.type === 'guild_borrow' && app.equipmentId) {
      const equip = newVaultEquipment.find((e) => e.id === app.equipmentId);
      if (!equip) return { ok: false, error: '公会库中已无此装备' };
      newVaultEquipment = newVaultEquipment.filter((e) => e.id !== app.equipmentId);
      newStationEquipment = [...newStationEquipment, { ...equip, id: `eq-borrow-${Date.now()}`, isEquipped: false }];
    } else if (app.type === 'guild_deposit' && app.equipmentIds) {
      const selectedEquips = newStationEquipment.filter((e) => app.equipmentIds!.includes(e.id));
      if (selectedEquips.length === 0) return { ok: false, error: '所选装备不存在' };
      selectedEquips.forEach((equip, i) => {
        newVaultEquipment = [...newVaultEquipment, { ...equip, id: `vault-${Date.now()}-${i}` }];
      });
      newStationEquipment = newStationEquipment.filter((e) => !app.equipmentIds!.includes(e.id));
    } else if (app.type === 'guild_upgrade') {
      if (
        newUpgradeProgress.coins < newUpgradeProgress.target.coins ||
        newUpgradeProgress.materials < newUpgradeProgress.target.materials
      ) {
        return { ok: false, error: '资源不足，无法批准升级' };
      }
      const spent = { coins: newUpgradeProgress.target.coins, materials: newUpgradeProgress.target.materials };
      const oldLevel = newJointCenterLevel;
      newJointCenterLevel += 1;
      newBuffs.speedBonus += 5;
      newBuffs.effectBonus += 5;
      newUpgradeProgress = {
        ...newUpgradeProgress,
        coins: 0,
        materials: 0,
        target: {
          coins: Math.round(newUpgradeProgress.target.coins * 1.5),
          materials: Math.round(newUpgradeProgress.target.materials * 1.5),
        },
      };
      newLevel += 1;
      upgradeDelta = {
        speedBonus: 5,
        effectBonus: 5,
        levelFrom: oldLevel,
        levelTo: newJointCenterLevel,
        resourcesSpent: spent,
      };
    }

    const reviewerRole = state.currentGuildRole;
    const newApplications = state.guild.guildApplications.map((a) =>
      a.id === appId
        ? {
            ...a,
            status: 'approved' as const,
            reviewedAt: Date.now(),
            reviewerName: state.fireStation.name,
            reviewerRole,
            upgradeDelta,
            description:
              app.type === 'guild_upgrade' && upgradeDelta
                ? `联合消防中心升级完成：Lv.${upgradeDelta.levelFrom} → Lv.${upgradeDelta.levelTo}，速度+${upgradeDelta.speedBonus}%、效果+${upgradeDelta.effectBonus}%，消耗${upgradeDelta.resourcesSpent!.coins.toLocaleString()}金币+${upgradeDelta.resourcesSpent!.materials.toLocaleString()}材料`
                : a.description,
          }
        : a
    );

    set({
      guild: {
        ...state.guild,
        vaultEquipment: newVaultEquipment,
        upgradeProgress: newUpgradeProgress,
        buffs: newBuffs,
        jointCenterLevel: newJointCenterLevel,
        equipmentVaultLevel: newEquipmentVaultLevel,
        level: newLevel,
        guildApplications: newApplications,
      },
      fireStation: {
        ...state.fireStation,
        equipment: newStationEquipment,
      },
    });
    return { ok: true };
  },

  rejectGuildApplication: (appId) => {
    set((state) => ({
      guild: {
        ...state.guild,
        guildApplications: state.guild.guildApplications.map((a) =>
          a.id === appId
            ? {
                ...a,
                status: 'rejected' as const,
                reviewedAt: Date.now(),
                reviewerName: state.fireStation.name,
                reviewerRole: state.currentGuildRole,
              }
            : a
        ),
      },
    }));
  },

  getPriceSuggestion: (itemType, rarity) => {
    const SEVEN_DAYS = 7 * 86400000;
    const now = Date.now();
    const relevantDeals = get().tradeDeals.filter(
      (d) => now - d.dealTime <= SEVEN_DAYS && d.itemType === itemType && d.itemRarity === rarity
    );

    if (relevantDeals.length === 0) {
      const basePrices: Record<EquipmentRarity, number> = {
        common: 50,
        rare: 150,
        epic: 500,
        legendary: 2000,
      };
      const base = basePrices[rarity];
      return { avg: base, min: Math.round(base * 0.8), max: Math.round(base * 1.2), deals: [] };
    }

    const baseAvg = relevantDeals.reduce((sum, d) => sum + d.price, 0) / relevantDeals.length;

    return {
      avg: Math.round(baseAvg),
      min: Math.round(baseAvg * 0.8),
      max: Math.round(baseAvg * 1.2),
      deals: relevantDeals.slice(0, 7),
    };
  },
}));
