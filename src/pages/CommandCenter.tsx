import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Siren,
  Store,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  Users2,
  Flame,
  Clock,
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import ProgressBar from '../components/common/ProgressBar';
import FireMap from '../components/map/FireMap';
import TradeAnnouncement from '../components/common/TradeAnnouncement';
import { formatTime, formatNumber, getStatusLabel } from '../utils/calculator';
import { cn } from '../lib/utils';

export default function CommandCenter() {
  const navigate = useNavigate();
  const { fireEvents, fireStation, citySecurity, weeklyReport, setSelectedFire, selectedFireId } =
    useGameStore();

  const activeEvents = fireEvents.filter((f) => f.status === 'active' || f.status === 'assigned');
  const urgentEvents = activeEvents.filter((f) => f.level >= 4 || f.remainingTime < 180);

  const trendOption = {
    grid: { top: 10, right: 8, bottom: 20, left: 30 },
    xAxis: {
      type: 'category',
      data: citySecurity.trend.map((t) => t.day),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    series: [
      {
        type: 'line',
        data: citySecurity.trend.map((t) => t.score),
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          width: 2.5,
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#E8441C' },
              { offset: 0.5, color: '#D4A017' },
              { offset: 1, color: '#F0C040' },
            ],
          },
        },
        itemStyle: { color: '#F0C040', borderColor: '#111827', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(212,160,23,0.35)' },
              { offset: 1, color: 'rgba(212,160,23,0)' },
            ],
          },
        },
      },
    ],
    tooltip: { trigger: 'axis', backgroundColor: '#111827', borderColor: '#E8441C', textStyle: { color: '#fff' } },
  };

  const quickActions = [
    { label: '消防局', desc: '管理建筑与装备', icon: Building2, to: '/fire-station', color: 'from-flame-500 to-ember-400' },
    { label: '火情响应', desc: `${activeEvents.length} 起等待处理`, icon: Siren, to: '/fire-response', color: 'from-flame-600 to-flame-400', badge: activeEvents.length },
    { label: '交易市场', desc: '装备图纸与药剂', icon: Store, to: '/market', color: 'from-ember-500 to-ember-300' },
    { label: '公会大厅', desc: '联合消防中心', icon: Users, to: '/guild', color: 'from-frost-500 to-frost-300' },
  ];

  return (
    <div className="space-y-5">
      <TradeAnnouncement />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MagicCard glow="gold" className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-gray-400 mb-1 flex items-center gap-1"><Shield className="w-3 h-3" />安全积分</div>
              <div className="text-3xl font-black font-display magic-title">{formatNumber(citySecurity.todayScore)}</div>
            </div>
            <div className={cn(
              'flex items-center gap-0.5 text-sm font-bold px-2 py-1 rounded',
              citySecurity.rankChange >= 0 ? 'text-frost-300 bg-frost-500/15' : 'text-flame-300 bg-flame-500/15'
            )}>
              {citySecurity.rankChange >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              <span>#{citySecurity.overallRank}</span>
              <span className="text-xs opacity-70">+{Math.abs(citySecurity.rankChange)}</span>
            </div>
          </div>
          <div className="mt-4 h-16">
            <ReactECharts option={trendOption} style={{ height: '100%' }} notMerge />
          </div>
        </MagicCard>

        <MagicCard className="p-4">
          <div className="text-xs text-gray-400 mb-1 flex items-center gap-1"><Flame className="w-3 h-3" />已扑灭火灾</div>
          <div className="flex items-end gap-3">
            <div className="text-3xl font-black text-frost-300">{citySecurity.firesResolved}</div>
            <div className="text-sm text-flame-300 pb-1.5">失败 {citySecurity.firesFailed}</div>
          </div>
          <div className="mt-4">
            <ProgressBar
              value={citySecurity.firesResolved}
              max={citySecurity.firesResolved + citySecurity.firesFailed}
              variant="frost"
              label="成功率"
              showLabel
            />
          </div>
        </MagicCard>

        <MagicCard className="p-4">
          <div className="text-xs text-gray-400 mb-1 flex items-center gap-1"><Users2 className="w-3 h-3" />救援人数</div>
          <div className="text-3xl font-black text-ember-300 ember-glow-text">{citySecurity.peopleRescued}</div>
          <div className="text-sm text-gray-400 mt-1">成功疏散 · 生命至上</div>
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
            <div className="flex-1 h-1.5 bg-abyss-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-flame-500 via-ember-400 to-frost-400" style={{ width: '87%' }} />
            </div>
            <span className="text-ember-300 font-bold">87%</span>
          </div>
        </MagicCard>

        <MagicCard className="p-4">
          <div className="text-xs text-gray-400 mb-1 flex items-center gap-1"><Clock className="w-3 h-3" />消防局评级</div>
          <div className="flex items-baseline gap-2">
            <div className="text-3xl font-black magic-title">{fireStation.efficiency}</div>
            <div className="text-lg text-gray-400">/ 99.9</div>
          </div>
          <div className="text-sm text-frost-300 mt-1">救援范围 {fireStation.rescueRange} 公里</div>
          <div className="mt-3">
            <ProgressBar value={fireStation.efficiency} max={99.9} variant="gold" label="效率指数" showLabel />
          </div>
        </MagicCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <MagicCard
            glow="flame"
            title="实时火情地图"
            subtitle={`${activeEvents.length} 起活跃 · ${urgentEvents.length} 起紧急`}
            icon={<Flame className="w-5 h-5" />}
            headerRight={
              <button onClick={() => navigate('/fire-response')} className="magic-btn-primary text-xs py-1.5 px-3">
                前往响应 →
              </button>
            }
            className="!p-0"
          >
            <div className="h-[420px]">
              <FireMap
                markers={fireEvents.map((f) => ({
                  id: f.id,
                  x: f.position.x,
                  y: f.position.y,
                  level: f.level,
                  status: f.status,
                  icon: f.icon,
                  onClick: () => {
                    setSelectedFire(f.id);
                    navigate('/fire-response');
                  },
                }))}
                heatmapData={weeklyReport.heatmapData}
                selectedId={selectedFireId}
              />
            </div>
          </MagicCard>
        </div>

        <div className="space-y-4">
          <MagicCard
            title="快捷行动"
            subtitle="快速进入核心功能"
            icon={<Siren className="w-5 h-5" />}
          >
            <div className="grid grid-cols-2 gap-2.5">
              {quickActions.map((q) => (
                <button
                  key={q.to}
                  onClick={() => navigate(q.to)}
                  className="relative group text-left p-3 rounded-xl bg-abyss-700/50 border border-gray-700/40 hover:border-ember-400/50 transition-all duration-300 hover:shadow-gold"
                >
                  <div className={cn('w-10 h-10 rounded-lg bg-gradient-to-br', q.color, 'flex items-center justify-center text-white shadow-lg mb-2.5 group-hover:scale-110 transition-transform')}>
                    <q.icon className="w-5 h-5" />
                    {q.badge && q.badge > 0 && (
                      <span className="absolute top-2 right-2 min-w-[20px] h-5 px-1 rounded-full bg-flame-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                        {q.badge}
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-white text-sm">{q.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">{q.desc}</div>
                </button>
              ))}
            </div>
          </MagicCard>

          <MagicCard
            title="当前任务"
            subtitle={`${activeEvents.length} 个进行中`}
            icon={<Clock className="w-5 h-5" />}
          >
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {activeEvents.slice(0, 4).map((f) => {
                const status = getStatusLabel(f.status);
                return (
                  <div
                    key={f.id}
                    className="p-2.5 rounded-lg bg-abyss-700/40 border border-gray-700/40 hover:border-flame-400/40 transition cursor-pointer"
                    onClick={() => {
                      setSelectedFire(f.id);
                      navigate('/fire-response');
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="text-2xl flex-shrink-0">{f.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-white truncate">{f.typeName}</span>
                          <span className="level-bar flex-shrink-0">Lv.{f.level}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs">
                          <span className={cn('tag text-[10px]', status.className)}>{status.label}</span>
                          <span className={cn(
                            'flex items-center gap-0.5 font-mono font-bold',
                            f.remainingTime < 180 ? 'text-flame-300 animate-pulse' : 'text-ember-300'
                          )}>
                            <Clock className="w-3 h-3" />
                            {formatTime(f.remainingTime)}
                          </span>
                          <span className="text-frost-300">👤{f.trappedPeople}</span>
                        </div>
                        {f.status === 'assigned' && (
                          <div className="mt-1.5">
                            <ProgressBar value={f.progress} variant="frost" height="4px" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {activeEvents.length === 0 && (
                <div className="text-center py-8 text-gray-500 text-sm">
                  🎉 当前无活跃火情
                </div>
              )}
            </div>
          </MagicCard>
        </div>
      </div>
    </div>
  );
}
