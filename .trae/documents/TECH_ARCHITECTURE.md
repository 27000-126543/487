## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层 (React + Vite)"
        A["指挥中心首页"] --> B["实时状态管理器 (Context)"]
        C["消防局管理"] --> B
        D["火情响应中心"] --> B
        E["交易市场"] --> B
        F["公会大厅"] --> B
        G["数据报告中心"] --> B
        H["全服排行榜"] --> B
        I["图表与可视化 (ECharts)"] --> A
        I --> G
        J["PDF生成 (jsPDF)"] --> G
    end

    subgraph "数据层 (Mock + WebSocket模拟)"
        K["Mock数据模块"] --> L["本地存储 (localStorage)"]
        M["事件引擎 (定时器模拟)"] --> B
        N["实时数据推送模拟"] --> B
    end

    subgraph "组件层"
        O["UI组件库 (自定义)"]
        P["地图组件"]
        Q["粒子动画组件 (Canvas)"]
        R["3D建筑预览组件"]
    end

    B --> O
    B --> P
    B --> Q
    B --> R
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：TailwindCSS@3 + 自定义CSS变量主题
- **图表可视化**：ECharts@5 (热力图、折线图、雷达图、柱状图)
- **PDF导出**：jsPDF + html2canvas
- **状态管理**：React Context + useReducer
- **路由**：React Router@6
- **图标**：Lucide React + 自定义魔法主题图标
- **动画**：CSS动画 + Framer Motion (可选，用于复杂转场)
- **后端**：无后端，纯前端Mock数据 + 定时器模拟实时事件
- **数据持久化**：localStorage

## 3. 路由定义

| 路由 | 页面组件 | 用途 |
|------|----------|------|
| `/` | CommandCenter | 指挥中心首页，火情地图与任务总览 |
| `/fire-station` | FireStation | 消防局管理，建筑风格与装备配置 |
| `/fire-response` | FireResponse | 火情响应中心，火灾事件与派遣操作 |
| `/market` | Market | 交易市场，装备图纸与灭火剂交易 |
| `/guild` | Guild | 公会大厅，联合中心与装备库 |
| `/reports` | Reports | 数据报告中心，图表与PDF导出 |
| `/leaderboard` | Leaderboard | 全服排行榜，三类榜单展示 |

## 4. 数据模型

### 4.1 核心数据类型定义

```typescript
// 用户与消防局
interface FireStation {
  id: string;
  name: string;
  buildingStyle: 'flame_fortress' | 'water_tower' | 'wind_fortress';
  buildingBonus: { efficiency: number; range: number };
  fireEngines: FireEngine[];
  equipment: Equipment[];
  members: Member[];
  efficiency: number;
  rescueRange: number;
  score: number;
  totalFirePoints: number;
  createdAt: number;
}

interface FireEngine {
  id: string;
  type: 'magic_water' | 'dragon_fire' | 'frost_chariot';
  name: string;
  waterCapacity: number;
  speed: number;
  attackPower: number;
  level: number;
}

interface Equipment {
  id: string;
  name: string;
  type: 'helmet' | 'hose' | 'extinguisher' | 'magic_tool' | 'blueprint';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  efficiencyBonus: number;
  price: number;
  isEquipped: boolean;
}

interface Member {
  id: string;
  name: string;
  role: 'chief' | 'lieutenant' | 'firefighter';
  skillLevel: number;
  status: 'idle' | 'on_mission' | 'resting';
  joinedAt: number;
}

// 火灾事件
interface FireEvent {
  id: string;
  type: 'building' | 'forest' | 'magic_flame' | 'underground' | 'dragon';
  typeName: string;
  level: 1 | 2 | 3 | 4 | 5;
  spreadSpeed: number;
  trappedPeople: number;
  remainingTime: number;
  totalTime: number;
  position: { x: number; y: number; name: string };
  status: 'active' | 'assigned' | 'resolved' | 'failed';
  strategy?: 'water' | 'magic_isolate' | 'breach';
  assignedTeams?: string[];
  progress: number;
  rewards: { points: number; coins: number; materials: number };
}

// 交易
interface MarketListing {
  id: string;
  sellerId: string;
  sellerName: string;
  item: Equipment;
  price: number;
  suggestedPriceRange: { min: number; max: number; avg: number };
  listedAt: number;
  status: 'active' | 'sold' | 'expired';
}

interface TradeDeal {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  itemName: string;
  price: number;
  dealTime: number;
}

// 公会
interface Guild {
  id: string;
  name: string;
  level: number;
  jointCenterLevel: number;
  equipmentVaultLevel: number;
  members: GuildMember[];
  upgradeProgress: { coins: number; materials: number; target: { coins: number; materials: number } };
  buffs: { speedBonus: number; effectBonus: number };
  totalContribution: number;
}

interface GuildMember {
  id: string;
  name: string;
  role: 'leader' | 'vice_leader' | 'logistics' | 'member';
  coinContribution: number;
  materialContribution: number;
  fireContribution: number;
}

// 报告数据
interface WeeklyReport {
  week: number;
  fireDistribution: { type: string; count: number }[];
  heatmapData: { x: number; y: number; value: number }[];
  efficiencyCurve: { day: string; value: number }[];
  priceTrends: { item: string; prices: { day: string; value: number }[] }[];
  stationRadar: { dim: string; value: number }[];
  rescueTrend: { day: string; rescued: number; lost: number }[];
}

// 排行榜
interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  score: number;
  change: number;
  avatar?: string;
}

// 城市安全
interface CitySecurity {
  todayScore: number;
  overallRank: number;
  rankChange: number;
  firesResolved: number;
  firesFailed: number;
  peopleRescued: number;
  trend: { day: string; score: number }[];
}
```

### 4.2 ER关系图

```mermaid
erDiagram
    FIRE_STATION ||--o{ FIRE_ENGINE : has
    FIRE_STATION ||--o{ EQUIPMENT : owns
    FIRE_STATION ||--o{ MEMBER : employs
    FIRE_STATION }o--o| GUILD : "belongs to"
    FIRE_EVENT }o--|| FIRE_STATION : "assigned to"
    MARKET_LISTING ||--|| EQUIPMENT : lists
    TRADE_DEAL ||--|| MARKET_LISTING : closes
    GUILD ||--o{ GUILD_MEMBER : has
    WEEKLY_REPORT }o--|| FIRE_STATION : "generated for"
```

## 5. 模拟引擎架构

### 5.1 实时事件引擎

使用 `setInterval` 模拟实时火灾事件生成与状态更新：

- **火灾生成器**：每60秒检查，以70%概率生成新火灾事件
- **火势蔓延器**：每2秒更新活跃火灾的剩余时间、蔓延进度
- **任务进度器**：每1秒更新已派遣任务的灭火进度
- **市场模拟器**：每30秒模拟一笔随机成交以生成历史数据

### 5.2 状态管理架构

```
App (顶层状态容器)
├── fireStationReducer (消防局状态)
├── fireEventReducer (火灾事件状态)
├── marketReducer (交易市场状态)
├── guildReducer (公会状态)
├── reportReducer (报告数据)
├── leaderboardReducer (排行榜)
└── citySecurityReducer (城市安全)
```

## 6. 目录结构

```
src/
├── components/
│   ├── common/         # 通用UI组件 (卡片、按钮、进度条等)
│   ├── map/            # 火情地图相关组件
│   ├── particles/      # 粒子动画组件
│   └── charts/         # 图表封装组件
├── pages/
│   ├── CommandCenter.tsx
│   ├── FireStation.tsx
│   ├── FireResponse.tsx
│   ├── Market.tsx
│   ├── Guild.tsx
│   ├── Reports.tsx
│   └── Leaderboard.tsx
├── store/
│   ├── index.tsx       # Context + Provider
│   ├── reducers/
│   └── actions.ts
├── mock/
│   ├── generators.ts   # 数据生成器
│   ├── initialData.ts  # 初始Mock数据
│   └── engine.ts       # 实时事件引擎
├── types/
│   └── index.ts        # 类型定义
├── utils/
│   ├── calculator.ts   # 效率与范围计算
│   ├── pdfExport.ts    # PDF导出工具
│   └── helpers.ts
├── styles/
│   ├── theme.css       # CSS变量主题
│   └── animations.css  # 动画关键帧
├── App.tsx
├── main.tsx
└── index.css
```
