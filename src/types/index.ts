export type BuildingStyle = 'flame_fortress' | 'water_tower' | 'wind_fortress';
export type FireEngineType = 'magic_water' | 'dragon_fire' | 'frost_chariot';
export type EquipmentType = 'helmet' | 'hose' | 'extinguisher' | 'magic_tool' | 'blueprint';
export type EquipmentRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type MemberRole = 'chief' | 'lieutenant' | 'firefighter';
export type MemberStatus = 'idle' | 'on_mission' | 'resting';
export type FireEventType = 'building' | 'forest' | 'magic_flame' | 'underground' | 'dragon';
export type FireEventStatus = 'active' | 'assigned' | 'resolved' | 'failed';
export type Strategy = 'water' | 'magic_isolate' | 'breach';
export type ListingStatus = 'active' | 'sold' | 'expired';
export type GuildRole = 'leader' | 'vice_leader' | 'logistics' | 'member';
export type ApprovalType = 'recruit' | 'promote' | 'guild_borrow' | 'guild_deposit' | 'guild_upgrade';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface FireEngine {
  id: string;
  type: FireEngineType;
  name: string;
  waterCapacity: number;
  speed: number;
  attackPower: number;
  level: number;
  icon: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: EquipmentType;
  rarity: EquipmentRarity;
  efficiencyBonus: number;
  price: number;
  isEquipped: boolean;
  description: string;
}

export interface Member {
  id: string;
  name: string;
  role: MemberRole;
  skillLevel: number;
  status: MemberStatus;
  restTimer: number;
  joinedAt: number;
  avatar: string;
}

export interface ApprovalRecord {
  id: string;
  type: ApprovalType;
  status: ApprovalStatus;
  applicantId: string;
  applicantName: string;
  applicantAvatar: string;
  targetRole?: MemberRole;
  targetSkill?: number;
  previousRole?: MemberRole;
  equipment?: Equipment;
  upgradeType?: 'joint_center' | 'equipment_vault';
  upgradeLevel?: number;
  upgradeDelta?: {
    speedBonus?: number;
    effectBonus?: number;
    levelFrom?: number;
    levelTo?: number;
    resourcesSpent?: { coins: number; materials: number };
  };
  contributeAmount?: { coins?: number; materials?: number };
  createdAt: number;
  reviewedAt?: number;
  reviewerName?: string;
  reviewerRole?: MemberRole;
  description: string;
}

export type GuildApplicationType = 'guild_borrow' | 'guild_deposit' | 'guild_upgrade';

export interface GuildApplication {
  id: string;
  type: GuildApplicationType;
  status: ApprovalStatus;
  applicantId: string;
  applicantName: string;
  applicantAvatar: string;
  equipmentId?: string;
  equipmentName?: string;
  equipmentIds?: string[];
  equipmentNames?: string[];
  equipment?: Equipment;
  purpose?: string;
  expectedReturnAt?: number;
  targetLevel?: number;
  upgradeDelta?: {
    speedBonus?: number;
    effectBonus?: number;
    levelFrom?: number;
    levelTo?: number;
    resourcesSpent?: { coins: number; materials: number };
  };
  requiresRole: GuildRole;
  createdAt: number;
  reviewedAt?: number;
  reviewerName?: string;
  reviewerRole?: GuildRole;
  description: string;
}

export interface FireStation {
  id: string;
  name: string;
  buildingStyle: BuildingStyle;
  buildingBonus: { efficiency: number; range: number };
  fireEngines: FireEngine[];
  equipment: Equipment[];
  members: Member[];
  approvalRecords: ApprovalRecord[];
  efficiency: number;
  rescueRange: number;
  score: number;
  totalFirePoints: number;
  coins: number;
  materials: number;
  createdAt: number;
}

export interface FireEvent {
  id: string;
  type: FireEventType;
  typeName: string;
  level: 1 | 2 | 3 | 4 | 5;
  spreadSpeed: number;
  trappedPeople: number;
  remainingTime: number;
  totalTime: number;
  position: { x: number; y: number; name: string };
  status: FireEventStatus;
  strategy?: Strategy;
  assignedTeams?: string[];
  progress: number;
  rewards: { points: number; coins: number; materials: number };
  icon: string;
  startedAt: number;
}

export interface MarketListing {
  id: string;
  sellerId: string;
  sellerName: string;
  item: Equipment;
  price: number;
  suggestedPriceRange: { min: number; max: number; avg: number };
  listedAt: number;
  status: ListingStatus;
  priceHistory: { day: string; value: number }[];
}

export interface TradeDeal {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  itemName: string;
  itemType: EquipmentType;
  itemRarity: EquipmentRarity;
  price: number;
  dealTime: number;
}

export interface GuildMember {
  id: string;
  name: string;
  role: GuildRole;
  coinContribution: number;
  materialContribution: number;
  fireContribution: number;
  avatar: string;
}

export interface Guild {
  id: string;
  name: string;
  level: number;
  jointCenterLevel: number;
  equipmentVaultLevel: number;
  members: GuildMember[];
  guildApplications: GuildApplication[];
  upgradeProgress: {
    coins: number;
    materials: number;
    target: { coins: number; materials: number };
  };
  buffs: { speedBonus: number; effectBonus: number };
  totalContribution: number;
  vaultEquipment: Equipment[];
  description: string;
}

export interface WeeklyReport {
  week: number;
  fireDistribution: { type: string; count: number; color: string }[];
  heatmapData: [number, number, number][];
  efficiencyCurve: { day: string; value: number }[];
  priceTrends: { item: string; prices: { day: string; value: number }[] }[];
  stationRadar: { dim: string; value: number }[];
  rescueTrend: { day: string; rescued: number; lost: number }[];
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  score: number;
  change: number;
  avatar?: string;
  subInfo?: string;
}

export interface CitySecurity {
  todayScore: number;
  overallRank: number;
  rankChange: number;
  firesResolved: number;
  firesFailed: number;
  peopleRescued: number;
  trend: { day: string; score: number }[];
}
