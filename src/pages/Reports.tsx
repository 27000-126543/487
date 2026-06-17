import { useRef, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  FileBarChart,
  Flame,
  FileDown,
  Calendar,
  TrendingUp,
  PieChart,
  Activity,
  BarChart3,
  Radar,
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import { formatNumber } from '../utils/calculator';
import { cn } from '../lib/utils';

export default function Reports() {
  const report = useGameStore((s) => s.weeklyReport);
  const fireStation = useGameStore((s) => s.fireStation);
  const [week, setWeek] = useState(24);
  const [exporting, setExporting] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const fireDistOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#111827',
      borderColor: '#E8441C',
      textStyle: { color: '#fff' },
      formatter: '{b}: {c} 起 ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: '#9CA3AF', fontSize: 11 },
      itemGap: 12,
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '72%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#111827',
          borderWidth: 3,
        },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#fff' },
          itemStyle: { shadowBlur: 20, shadowColor: 'rgba(212,160,23,0.4)' },
        },
        labelLine: { show: false },
        data: report.fireDistribution.map((d) => ({
          name: d.type,
          value: d.count,
          itemStyle: { color: d.color },
        })),
      },
    ],
  };

  const heatmapOption = {
    grid: { top: 10, right: 10, bottom: 30, left: 40 },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 10 }, (_, i) => `区${i + 1}`),
      splitArea: { show: true },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    yAxis: {
      type: 'category',
      data: Array.from({ length: 10 }, (_, i) => `${i + 1}环`),
      splitArea: { show: true },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    visualMap: {
      min: 1,
      max: 10,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: { color: ['#1A2744', '#4FC3F7', '#D4A017', '#E8441C', '#8B1A1A'] },
      textStyle: { color: '#9CA3AF', fontSize: 10 },
    },
    series: [
      {
        name: '火灾密度',
        type: 'heatmap',
        data: report.heatmapData.slice(0, 60).map(([x, y, v]) => [
          Math.floor((x / 100) * 9),
          Math.floor((y / 100) * 9),
          v,
        ]),
        label: { show: false },
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(212,160,23,0.6)' },
        },
      },
    ],
  };

  const efficiencyOption = {
    grid: { top: 20, right: 20, bottom: 30, left: 40 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#111827',
      borderColor: '#4FC3F7',
      textStyle: { color: '#fff' },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: report.efficiencyCurve.map((d) => d.day),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      min: 60,
      max: 100,
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    series: [
      {
        name: '灭火效率',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: report.efficiencyCurve.map((d) => d.value),
        lineStyle: {
          width: 3,
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#4FC3F7' },
              { offset: 0.5, color: '#D4A017' },
              { offset: 1, color: '#E8441C' },
            ],
          },
        },
        itemStyle: { color: '#F0C040', borderColor: '#111827', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(212,160,23,0.4)' },
              { offset: 1, color: 'rgba(79,195,247,0.05)' },
            ],
          },
        },
        markLine: {
          silent: true,
          data: [{ type: 'average', name: '平均值' }],
          lineStyle: { color: '#D4A017', type: 'dashed' },
          label: { color: '#D4A017', fontSize: 10, formatter: '均值 {c}' },
        },
      },
    ],
  };

  const priceOption = {
    legend: {
      data: report.priceTrends.map((p) => p.item),
      textStyle: { color: '#9CA3AF', fontSize: 10 },
      top: 0,
    },
    grid: { top: 40, right: 20, bottom: 30, left: 50 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#111827',
      borderColor: '#AB47BC',
      textStyle: { color: '#fff' },
      valueFormatter: (v: number) => v.toLocaleString() + ' 金币',
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: report.priceTrends[0].prices.map((p) => p.day),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#9CA3AF', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: {
        color: '#9CA3AF',
        fontSize: 10,
        formatter: (v: number) => (v / 1000).toFixed(0) + 'K',
      },
    },
    series: report.priceTrends.map((p, i) => ({
      name: p.item,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: p.prices.map((pp) => pp.value),
      lineStyle: {
        width: 2.5,
        color: ['#E8441C', '#4FC3F7', '#D4A017'][i],
      },
      itemStyle: {
        color: ['#FF7A45', '#81D4FA', '#F0C040'][i],
        borderColor: '#111827',
        borderWidth: 2,
      },
    })),
  };

  const radarOption = {
    tooltip: { backgroundColor: '#111827', borderColor: '#E8441C', textStyle: { color: '#fff' } },
    legend: {
      data: ['本局表现', '全服平均'],
      textStyle: { color: '#9CA3AF', fontSize: 10 },
      bottom: 0,
    },
    radar: {
      indicator: report.stationRadar.map((r) => ({ name: r.dim, max: 100 })),
      axisName: { color: '#9CA3AF', fontSize: 11 },
      splitArea: {
        areaStyle: { color: ['rgba(232,68,28,0.03)', 'rgba(212,160,23,0.05)'] },
      },
      splitLine: { lineStyle: { color: 'rgba(212,160,23,0.15)' } },
      axisLine: { lineStyle: { color: 'rgba(212,160,23,0.3)' } },
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: report.stationRadar.map((r) => r.value),
            name: '本局表现',
            areaStyle: {
              color: {
                type: 'radial',
                x: 0.5, y: 0.5, r: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(240,192,64,0.5)' },
                  { offset: 1, color: 'rgba(232,68,28,0.2)' },
                ],
              },
            },
            lineStyle: { color: '#D4A017', width: 2.5 },
            itemStyle: { color: '#F0C040' },
          },
          {
            value: report.stationRadar.map((r) => Math.max(50, r.value - 15)),
            name: '全服平均',
            areaStyle: { color: 'rgba(79,195,247,0.15)' },
            lineStyle: { color: '#4FC3F7', width: 2, type: 'dashed' },
            itemStyle: { color: '#81D4FA' },
          },
        ],
      },
    ],
  };

  const rescueOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#111827',
      borderColor: '#E8441C',
      textStyle: { color: '#fff' },
    },
    legend: {
      data: ['救援成功', '未救援'],
      textStyle: { color: '#9CA3AF', fontSize: 10 },
      top: 0,
    },
    grid: { top: 35, right: 20, bottom: 30, left: 40 },
    xAxis: {
      type: 'category',
      data: report.rescueTrend.map((d) => d.day),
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
        name: '救援成功',
        type: 'bar',
        stack: 'total',
        barWidth: '50%',
        data: report.rescueTrend.map((d) => d.rescued),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#4FC3F7' },
              { offset: 1, color: '#1A2744' },
            ],
          },
          borderRadius: [6, 6, 0, 0],
        },
      },
      {
        name: '未救援',
        type: 'bar',
        stack: 'total',
        data: report.rescueTrend.map((d) => d.lost),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#E8441C' },
              { offset: 1, color: '#6B1111' },
            ],
          },
          borderRadius: [6, 6, 0, 0],
        },
      },
    ],
  };

  const handleExportPDF = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const canvas = await html2canvas(exportRef.current, {
        backgroundColor: '#0A0E1A',
        scale: 2,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      pdf.save(`Fire_Station_Report_W${week}.pdf`);
    } catch (e) {
      console.error('PDF Export failed', e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-black magic-title flex items-center gap-2">
            <FileBarChart className="w-7 h-7" />
            消防产业数据报告
          </h2>
          <div className="flex items-center gap-3 mt-2 text-sm text-gray-400">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              炎历 487 年 第 {week} 周 · 6月9日 - 6月15日
            </div>
            <div className="text-gray-600">·</div>
            <div className="text-gray-400">{fireStation.name}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 p-1 rounded-lg bg-abyss-800/60 border border-gray-700/40">
            {[22, 23, 24, 25].map((w) => (
              <button
                key={w}
                onClick={() => setWeek(w)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-xs transition',
                  week === w
                    ? 'bg-flame-gradient text-white shadow-flame font-bold'
                    : 'text-gray-400 hover:text-white'
                )}
              >
                第{w}周
              </button>
            ))}
          </div>
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className={cn(
              'magic-btn-gold py-2.5 px-4',
              exporting && 'opacity-60'
            )}
          >
            <FileDown className="w-4 h-4" />
            {exporting ? '生成中...' : '导出PDF报告'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { l: '总火灾数', v: report.fireDistribution.reduce((s, d) => s + d.count, 0), c: 'text-flame-300', i: Flame },
          { l: '平均效率', v: `${(report.efficiencyCurve.reduce((s, d) => s + d.value, 0) / 7).toFixed(1)}%`, c: 'text-ember-300', i: Activity },
          { l: '救援总数', v: report.rescueTrend.reduce((s, d) => s + d.rescued, 0), c: 'text-frost-300', i: TrendingUp },
          { l: '交易均价', v: '28.6K', c: 'text-arcane-300', i: PieChart },
        ].map((m) => (
          <MagicCard key={m.l} className="p-4">
            <div className="flex items-start justify-between">
              <div className={cn('w-10 h-10 rounded-xl bg-abyss-700/60 flex items-center justify-center', m.c)}>
                <m.i className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xs text-gray-400">{m.l}</div>
              <div className={cn('text-2xl font-black font-mono mt-0.5', m.c)}>{m.v}</div>
            </div>
          </MagicCard>
        ))}
      </div>

      <div ref={exportRef} className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <MagicCard
            title="火灾类型分布"
            subtitle={`全服共 ${report.fireDistribution.reduce((s, d) => s + d.count, 0)} 起`}
            icon={<PieChart className="w-5 h-5" />}
          >
            <div className="h-72">
              <ReactECharts option={fireDistOption} style={{ height: '100%' }} notMerge />
            </div>
            <div className="grid grid-cols-5 gap-2 mt-2 pt-3 border-t border-gray-700/50">
              {report.fireDistribution.map((d) => (
                <div key={d.type} className="text-center">
                  <div className="w-3 h-3 rounded-full mx-auto" style={{ background: d.color }} />
                  <div className="text-[10px] text-gray-400 mt-1">{d.type.slice(0, 2)}</div>
                  <div className="text-xs font-bold text-white mt-0.5">{d.count}</div>
                </div>
              ))}
            </div>
          </MagicCard>

          <MagicCard
            title="火灾分布热力图"
            subtitle="全城高风险区域分布"
            icon={<Flame className="w-5 h-5" />}
          >
            <div className="h-72">
              <ReactECharts option={heatmapOption} style={{ height: '100%' }} notMerge />
            </div>
          </MagicCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <MagicCard
            title="灭火效率曲线"
            subtitle="本周每日平均灭火效率"
            icon={<Activity className="w-5 h-5" />}
          >
            <div className="h-72">
              <ReactECharts option={efficiencyOption} style={{ height: '100%' }} notMerge />
            </div>
          </MagicCard>

          <MagicCard
            title="消防站属性雷达"
            subtitle="综合能力评估 vs 全服平均"
            icon={<Radar className="w-5 h-5" />}
          >
            <div className="h-72">
              <ReactECharts option={radarOption} style={{ height: '100%' }} notMerge />
            </div>
          </MagicCard>
        </div>

        <MagicCard
          title="救援趋势统计"
          subtitle={`本周共救援 ${report.rescueTrend.reduce((s, d) => s + d.rescued, 0)} 人`}
          icon={<BarChart3 className="w-5 h-5" />}
        >
          <div className="h-64">
            <ReactECharts option={rescueOption} style={{ height: '100%' }} notMerge />
          </div>
        </MagicCard>

        <MagicCard
          title="交易市场价格走势"
          subtitle="热门消防装备近7日价格变化"
          icon={<TrendingUp className="w-5 h-5" />}
        >
          <div className="h-64">
            <ReactECharts option={priceOption} style={{ height: '100%' }} notMerge />
          </div>
        </MagicCard>
      </div>

      <MagicCard title="关键数据摘要" subtitle="本周核心指标回顾" icon={<FileBarChart className="w-5 h-5" />}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: '灭火表现',
              items: [
                ['火灾响应率', '97.8%', 'text-ember-300'],
                ['平均灭火时间', '12.4分', 'text-flame-300'],
                ['成功率', '95.2%', 'text-frost-300'],
                ['最佳策略', '魔法隔离', 'text-arcane-300'],
              ],
            },
            {
              title: '救援表现',
              items: [
                ['累计救援', `${report.rescueTrend.reduce((s, d) => s + d.rescued, 0)}人`, 'text-frost-300'],
                ['救援率', '98.4%', 'text-ember-300'],
                ['最佳区域', '中央区', 'text-flame-300'],
                ['黄金响应', '3分钟内', 'text-arcane-300'],
              ],
            },
            {
              title: '市场表现',
              items: [
                ['市场成交额', `2,847,600 金币`, 'text-ember-300'],
                ['成交笔数', '472 笔', 'text-flame-300'],
                ['涨幅最大', '龙息图纸 +24%', 'text-frost-300'],
                ['你的交易', '3 笔盈利', 'text-arcane-300'],
              ],
            },
          ].map((sec) => (
            <div key={sec.title} className="p-4 rounded-xl bg-abyss-700/40 border border-gray-700/50">
              <div className="text-sm font-bold text-white mb-3">{sec.title}</div>
              <div className="space-y-2">
                {sec.items.map(([l, v, c]) => (
                  <div key={l} className="flex items-center justify-between py-1.5 border-b border-gray-700/30 last:border-0">
                    <span className="text-xs text-gray-400">{l}</span>
                    <span className={cn('text-xs font-mono font-bold', c as string)}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-ember-500/10 via-flame-500/10 to-frost-500/10 border border-ember-400/30">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ember-500 to-flame-500 flex items-center justify-center text-xl flex-shrink-0">
              💡
            </div>
            <div>
              <div className="font-bold text-ember-300 mb-1">AI 智能分析师建议</div>
              <div className="text-sm text-gray-300 leading-relaxed">
                本周魔法烈焰事件占比上升，建议<span className="text-arcane-300 font-bold">增加奥术隔离魔杖储备</span>，
                同时冰霜战车价格处于近7日低点，可考虑在交易市场<span className="text-frost-300 font-bold">抄底购买冰霜相关装备</span>。
                东南3环区域火灾密度最高，建议<span className="text-flame-300 font-bold">派遣精英队伍常驻巡逻</span>。
              </div>
            </div>
          </div>
        </div>
      </MagicCard>
    </div>
  );
}
