import { NavLink } from 'react-router-dom';
import {
  Flame,
  Building2,
  Siren,
  Store,
  Users,
  FileBarChart,
  Trophy,
  Coins,
  Gem,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { formatNumber } from '../../utils/calculator';

const navItems = [
  { to: '/', label: '指挥中心', icon: Flame, end: true },
  { to: '/fire-station', label: '消防局', icon: Building2 },
  { to: '/fire-response', label: '火情响应', icon: Siren },
  { to: '/market', label: '交易市场', icon: Store },
  { to: '/guild', label: '公会大厅', icon: Users },
  { to: '/reports', label: '数据报告', icon: FileBarChart },
  { to: '/leaderboard', label: '全服排行', icon: Trophy },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const station = useGameStore((s) => s.fireStation);
  const activeFires = useGameStore((s) =>
    s.fireEvents.filter((f) => f.status === 'active' || f.status === 'assigned').length
  );

  return (
    <div className="relative min-h-screen z-10">
      <header className="sticky top-0 z-50 bg-abyss-900/95 backdrop-blur-xl border-b border-flame-500/20">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-flame-500 via-ember-400 to-flame-600 flex items-center justify-center shadow-gold animate-flame-flicker">
                <Flame className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-display font-black text-xl magic-title leading-none">
                  炎龙消防总署
                </h1>
                <p className="text-[10px] text-gray-500 mt-0.5">FLAME GUILD · MAGIC FIRE DEPT</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-link text-sm ${isActive ? 'active' : ''}`
                  }
                >
                  <item.icon className="w-4 h-4" />
                  <span className="hidden lg:inline">{item.label}</span>
                  {item.to === '/fire-response' && activeFires > 0 && (
                    <span className="ml-0.5 w-4 h-4 rounded-full bg-flame-500 text-white text-[10px] flex items-center justify-center font-bold animate-pulse">
                      {activeFires}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="hidden sm:flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ember-500/10 border border-ember-400/30">
                  <Coins className="w-4 h-4 text-ember-300" />
                  <span className="font-bold text-ember-300 font-mono">
                    {formatNumber(station.coins)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-frost-500/10 border border-frost-400/30">
                  <Gem className="w-4 h-4 text-frost-300" />
                  <span className="font-bold text-frost-300 font-mono">
                    {formatNumber(station.materials)}
                  </span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-flame-600 to-ember-500 flex items-center justify-center text-lg border-2 border-ember-400/50 shadow-flame cursor-pointer hover:scale-105 transition-transform">
                🔥
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="md:hidden sticky top-16 z-40 bg-abyss-900/95 backdrop-blur-xl border-b border-gray-800 overflow-x-auto">
        <div className="flex gap-1 px-3 py-2 min-w-max">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-link text-xs whitespace-nowrap ${isActive ? 'active' : ''}`
              }
            >
              <item.icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 lg:px-6 py-6">{children}</main>

      <footer className="mt-12 py-8 border-t border-gray-800/60">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 text-center">
          <p className="text-sm text-gray-500">
            © 炎历 487 年 · 七王国消防总署 · 所有火灾数据实时同步至魔法水晶网络
          </p>
          <p className="text-xs text-gray-600 mt-1">
            🔥 服务 3,842 名消防官 · 今日已扑灭 1,284 起火灾 · 救援 8,562 名居民
          </p>
        </div>
      </footer>
    </div>
  );
}
