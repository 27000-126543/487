import type { Equipment, FireEngine, Member, BuildingStyle, FireStation, Strategy } from '../types';

export const calculateEfficiency = (
  buildingBonus: number,
  engines: FireEngine[],
  equipment: Equipment[],
  members: Member[]
): number => {
  const engineBonus = engines.reduce((sum, e) => sum + e.attackPower * e.level * 0.5, 0);
  const equipBonus = equipment
    .filter(e => e.isEquipped)
    .reduce((sum, e) => sum + e.efficiencyBonus, 0);
  const skillBonus = members.reduce((sum, m) => sum + m.skillLevel * (m.role === 'chief' ? 0.8 : m.role === 'lieutenant' ? 0.6 : 0.4), 0) / members.length;
  
  const base = 50;
  const total = base + buildingBonus + engineBonus * 0.02 + equipBonus + skillBonus * 0.3;
  return Math.min(99.9, Math.round(total * 10) / 10);
};

export const calculateRescueRange = (
  buildingRangeBonus: number,
  engines: FireEngine[]
): number => {
  const avgSpeed = engines.reduce((sum, e) => sum + e.speed, 0) / engines.length;
  const base = 20;
  return Math.round(base + buildingRangeBonus + avgSpeed * 0.25);
};

export const getStrategyEffectiveness = (
  strategy: Strategy,
  fireType: string
): { multiplier: number; label: string; color: string } => {
  const map: Record<string, Record<Strategy, { multiplier: number; label: string; color: string }>> = {
    building: {
      water: { multiplier: 1.2, label: '推荐', color: 'text-frost-400' },
      magic_isolate: { multiplier: 0.8, label: '一般', color: 'text-gray-400' },
      breach: { multiplier: 1.0, label: '适用', color: 'text-ember-300' },
    },
    forest: {
      water: { multiplier: 1.3, label: '推荐', color: 'text-frost-400' },
      magic_isolate: { multiplier: 1.1, label: '良好', color: 'text-arcane-300' },
      breach: { multiplier: 0.6, label: '较差', color: 'text-flame-300' },
    },
    magic_flame: {
      water: { multiplier: 0.5, label: '较差', color: 'text-flame-300' },
      magic_isolate: { multiplier: 1.5, label: '最佳', color: 'text-ember-300' },
      breach: { multiplier: 0.7, label: '较差', color: 'text-gray-400' },
    },
    underground: {
      water: { multiplier: 0.9, label: '一般', color: 'text-gray-400' },
      magic_isolate: { multiplier: 1.0, label: '适用', color: 'text-arcane-300' },
      breach: { multiplier: 1.4, label: '推荐', color: 'text-ember-300' },
    },
    dragon: {
      water: { multiplier: 1.0, label: '适用', color: 'text-frost-400' },
      magic_isolate: { multiplier: 1.3, label: '推荐', color: 'text-arcane-300' },
      breach: { multiplier: 1.1, label: '良好', color: 'text-ember-300' },
    },
  };
  return map[fireType]?.[strategy] ?? { multiplier: 1.0, label: '标准', color: 'text-gray-400' };
};

export const getBuildingStyleInfo = (style: BuildingStyle): {
  name: string;
  description: string;
  icon: string;
  gradient: string;
  border: string;
  efficiencyBonus: number;
  rangeBonus: number;
} => {
  const map = {
    flame_fortress: {
      name: '火焰堡垒',
      description: '远古火龙骸骨构筑，攻击型建筑风格，极大提升灭火效率',
      icon: '🏯',
      gradient: 'from-flame-600 via-flame-400 to-ember-400',
      border: 'border-flame-500/60',
      efficiencyBonus: 15,
      rangeBonus: 5,
    },
    water_tower: {
      name: '水幕之塔',
      description: '瀑布环绕的神秘高塔，防御均衡型，救援范围显著提升',
      icon: '🗼',
      gradient: 'from-abyss-600 via-frost-500 to-frost-300',
      border: 'border-frost-400/60',
      efficiencyBonus: 8,
      rangeBonus: 15,
    },
    wind_fortress: {
      name: '风息要塞',
      description: '悬浮于云端的天空要塞，机动型风格，速度与范围双加成',
      icon: '🏰',
      gradient: 'from-abyss-600 via-arcane-500 to-arcane-300',
      border: 'border-arcane-400/60',
      efficiencyBonus: 10,
      rangeBonus: 12,
    },
  };
  return map[style];
};

export const getRarityLabel = (rarity: string) => {
  const map: Record<string, { label: string; className: string }> = {
    common: { label: '普通', className: 'tag-common' },
    rare: { label: '稀有', className: 'tag-rare' },
    epic: { label: '史诗', className: 'tag-epic' },
    legendary: { label: '传说', className: 'tag-legendary' },
  };
  return map[rarity] ?? map.common;
};

export const getRoleLabel = (role: string) => {
  const map: Record<string, { label: string; className: string }> = {
    chief: { label: '首席消防官', className: 'bg-flame-500/30 text-flame-300 border border-flame-400/40' },
    lieutenant: { label: '副官', className: 'bg-frost-500/30 text-frost-300 border border-frost-400/40' },
    firefighter: { label: '消防员', className: 'bg-gray-600/30 text-gray-300 border border-gray-500/40' },
    leader: { label: '公会会长', className: 'bg-ember-500/30 text-ember-300 border border-ember-400/50' },
    vice_leader: { label: '副会长', className: 'bg-flame-500/30 text-flame-300 border border-flame-400/40' },
    logistics: { label: '后勤官', className: 'bg-frost-500/30 text-frost-300 border border-frost-400/40' },
    member: { label: '公会成员', className: 'bg-gray-600/30 text-gray-300 border border-gray-500/40' },
  };
  return map[role] ?? { label: role, className: 'tag-common' };
};

export const getStatusLabel = (status: string) => {
  const map: Record<string, { label: string; className: string }> = {
    idle: { label: '待命', className: 'text-frost-300 bg-frost-500/15' },
    on_mission: { label: '任务中', className: 'text-flame-300 bg-flame-500/15 animate-pulse' },
    resting: { label: '休整中', className: 'text-gray-400 bg-gray-500/15' },
    active: { label: '待响应', className: 'text-flame-300 bg-flame-500/20 urgent-pulse' },
    assigned: { label: '进行中', className: 'text-ember-300 bg-ember-500/20' },
    resolved: { label: '已扑灭', className: 'text-frost-300 bg-frost-500/20' },
    failed: { label: '救援失败', className: 'text-red-400 bg-red-500/20' },
  };
  return map[status] ?? { label: status, className: '' };
};

export const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

export const calculateStationScore = (station: FireStation): number => {
  return Math.round(
    station.efficiency * 500 +
    station.rescueRange * 200 +
    station.totalFirePoints * 0.3 +
    station.members.length * 800
  );
};
