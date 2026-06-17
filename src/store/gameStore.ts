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
} from '../types';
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

  setSelectedFire: (id: string | null) => void;
  updateBuildingStyle: (style: BuildingStyle) => void;
  dispatchTeam: (fireId: string, teamIds: string[], strategy: Strategy) => void;
  buyItem: (listingId: string) => void;
  listItem: (item: Equipment, price: number) => void;
  contributeGuild: (type: 'coins' | 'materials', amount: number) => void;
  contributeMember: (memberId: string, type: 'coins' | 'materials', amount: number) => void;
  tickEngine: () => void;
  generateNewFire: () => void;
  simulateTradeDeal: () => void;
  approveMemberPromotion: (memberId: string) => void;
  equipItem: (equipmentId: string) => void;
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
        teamIds.includes(m.id) ? { ...m, status: 'on_mission' as const } : m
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
        tradeDeals: [deal, ...state.tradeDeals].slice(0, 20),
        fireStation: {
          ...state.fireStation,
          coins: state.fireStation.coins - listing.price,
          equipment: [...state.fireStation.equipment, newItem],
        },
      };
    });
  },

  listItem: (item, price) => {
    set((state) => {
      const avg = Math.round(price * (0.9 + Math.random() * 0.2));
      const listing: MarketListing = {
        id: `list-${Date.now()}`,
        sellerId: state.fireStation.id,
        sellerName: state.fireStation.name,
        item: { ...item, isEquipped: false },
        price,
        suggestedPriceRange: {
          min: Math.round(avg * 0.8),
          max: Math.round(avg * 1.2),
          avg,
        },
        listedAt: Date.now(),
        status: 'active',
        priceHistory: Array.from({ length: 7 }, (_, i) => ({
          day: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'][i],
          value: Math.round(avg * (0.85 + Math.random() * 0.3)),
        })),
      };
      return {
        marketListings: [listing, ...state.marketListings],
        fireStation: {
          ...state.fireStation,
          equipment: state.fireStation.equipment.filter((e) => e.id !== item.id),
        },
      };
    });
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
          const baseProgress = 1.5 * strat.multiplier * (state.fireStation.efficiency / 70);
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
      const members = state.fireStation.members.map((m) => {
        const assigned = teamMemberIds.has(m.id);
        const wasAssigned = state.fireStation.members.find((mm) => mm.id === m.id)?.status === 'on_mission';
        if (assigned) return { ...m, status: 'on_mission' as const };
        if (wasAssigned && !assigned) return { ...m, status: 'resting' as const };
        return m;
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
        price: Math.round(listing.price * (0.95 + Math.random() * 0.1)),
        dealTime: Date.now(),
      };
      return { tradeDeals: [deal, ...state.tradeDeals].slice(0, 30) };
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
}));
