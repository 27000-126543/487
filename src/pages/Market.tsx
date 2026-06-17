import { useState, useMemo, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Store,
  Search,
  Filter,
  ShoppingCart,
  Tag,
  TrendingUp,
  TrendingDown,
  Coins,
  Package,
  Plus,
  X,
  History,
  Zap,
  AlertTriangle,
  CheckCircle,
  BarChart3,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import MagicCard from '../components/common/MagicCard';
import EquipmentCard from '../components/common/EquipmentCard';
import TradeAnnouncement from '../components/common/TradeAnnouncement';
import { formatNumber, getRarityLabel } from '../utils/calculator';
import type { Equipment, EquipmentType, EquipmentRarity } from '../types';
import { cn } from '../lib/utils';

const typeFilters: { k: EquipmentType | 'all'; l: string; i: string }[] = [
  { k: 'all', l: '全部', i: '📦' },
  { k: 'helmet', l: '头盔', i: '🪖' },
  { k: 'hose', l: '水带', i: '🧵' },
  { k: 'extinguisher', l: '灭火剂', i: '🧯' },
  { k: 'magic_tool', l: '奥术工具', i: '🪄' },
  { k: 'blueprint', l: '图纸', i: '📜' },
];

const rarityFilters: (EquipmentRarity | 'all')[] = ['all', 'common', 'rare', 'epic', 'legendary'];

export default function Market() {
  const { marketListings, fireStation, buyItem, listItem, getPriceSuggestion, tradeDeals } = useGameStore();
  const [typeFilter, setTypeFilter] = useState<EquipmentType | 'all'>('all');
  const [rarityFilter, setRarityFilter] = useState<EquipmentRarity | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'rarity'>('rarity');
  const [selected, setSelected] = useState<string | null>(null);
  const [showListModal, setShowListModal] = useState(false);
  const [listPrice, setListPrice] = useState('');
  const [listItemSel, setListItemSel] = useState<Equipment | null>(null);
  const [myListingCount, setMyListingCount] = useState(0);

  const priceSuggestion = useMemo(() => {
    if (!listItemSel) return null;
    return getPriceSuggestion(listItemSel.type, listItemSel.rarity as EquipmentRarity);
  }, [listItemSel, getPriceSuggestion]);

  useEffect(() => {
    const count = marketListings.filter((l) => l.sellerId === fireStation.id && l.status === 'active').length;
    setMyListingCount(count);
  }, [marketListings, fireStation.id]);

  const recentDealsForItem = useMemo(() => {
    if (!listItemSel) return [];
    return tradeDeals
      .filter((d) => d.itemType === listItemSel.type && d.itemRarity === listItemSel.rarity)
      .slice(-7)
      .reverse();
  }, [listItemSel, tradeDeals]);

  const priceStatus = useMemo(() => {
    if (!priceSuggestion || !listPrice) return null;
    const price = parseInt(listPrice, 10);
    if (isNaN(price)) return null;
    const { avg, min, max } = priceSuggestion;
    if (price < min) return { label: '偏低', color: 'text-frost-300', bg: 'bg-frost-500/20', border: 'border-frost-400/40', icon: TrendingDown, tip: '低于市场建议，可能快速成交但收益较少' };
    if (price > max) return { label: '偏高', color: 'text-flame-300', bg: 'bg-flame-500/20', border: 'border-flame-400/40', icon: TrendingUp, tip: '高于市场建议，可能需要更长时间出售' };
    return { label: '合理', color: 'text-ember-300', bg: 'bg-ember-500/20', border: 'border-ember-400/40', icon: CheckCircle, tip: '处于合理区间，预计30分钟内可成交' };
  }, [priceSuggestion, listPrice]);

  const filtered = useMemo(() => {
    let arr = [...marketListings.filter((l) => l.status === 'active')];
    if (typeFilter !== 'all') arr = arr.filter((l) => l.item.type === typeFilter);
    if (rarityFilter !== 'all') arr = arr.filter((l) => l.item.rarity === rarityFilter);
    if (search.trim()) arr = arr.filter((l) => l.item.name.includes(search.trim()));
    if (sortBy === 'price_asc') arr.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') arr.sort((a, b) => b.price - a.price);
    if (sortBy === 'rarity') {
      const r = { legendary: 0, epic: 1, rare: 2, common: 3 };
      arr.sort((a, b) => (r[a.item.rarity] ?? 9) - (r[b.item.rarity] ?? 9));
    }
    return arr;
  }, [marketListings, typeFilter, rarityFilter, search, sortBy]);

  const selectedListing = filtered.find((l) => l.id === selected);

  const priceChartOption = selectedListing
    ? {
        grid: { top: 10, right: 8, bottom: 24, left: 40 },
        xAxis: {
          type: 'category',
          data: selectedListing.priceHistory.map((p) => p.day),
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
        series: [
          {
            type: 'line',
            data: selectedListing.priceHistory.map((p) => p.value),
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: { width: 2.5, color: '#D4A017' },
            itemStyle: { color: '#F0C040', borderColor: '#111827', borderWidth: 2 },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(212,160,23,0.4)' },
                  { offset: 1, color: 'rgba(212,160,23,0)' },
                ],
              },
            },
            markLine: {
              silent: true,
              symbol: 'none',
              data: [
                {
                  yAxis: selectedListing.suggestedPriceRange.avg,
                  lineStyle: { color: '#4FC3F7', type: 'dashed' },
                  label: { formatter: '均价', color: '#4FC3F7', fontSize: 10 },
                },
              ],
            },
          },
        ],
        tooltip: {
          trigger: 'axis',
          backgroundColor: '#111827',
          borderColor: '#E8441C',
          textStyle: { color: '#fff', fontSize: 12 },
          valueFormatter: (v: number) => v.toLocaleString() + ' 金币',
        },
      }
    : null;

  const sellableItems = fireStation.equipment.filter((e) => !e.isEquipped && e.price > 0);

  const handleConfirmList = () => {
    if (!listItemSel || !listPrice) return;
    const price = parseInt(listPrice, 10);
    const newListing = listItem(listItemSel, price);
    if (newListing) {
      setMyListingCount((c) => c + 1);
    }
    setShowListModal(false);
    setListItemSel(null);
    setListPrice('');
  };

  const priceIndicatorPct = useMemo(() => {
    if (!priceSuggestion || !listPrice) return 50;
    const price = parseInt(listPrice, 10);
    if (isNaN(price)) return 50;
    const { min, max } = priceSuggestion;
    const range = max - min;
    const pct = ((price - min) / (range || 1)) * 100;
    return Math.min(100, Math.max(0, pct));
  }, [priceSuggestion, listPrice]);

  return (
    <div className="space-y-5">
      <TradeAnnouncement />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-black magic-title flex items-center gap-2">
            <Store className="w-7 h-7" />
            魔法装备交易市场
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            全服自由交易 · 智能定价 · 稀有物自动推荐
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ember-500/15 border border-ember-400/40">
            <Coins className="w-4 h-4 text-ember-300" />
            <span className="text-sm text-white font-bold font-mono">
              {formatNumber(fireStation.coins)} 金币
            </span>
          </div>
          <button
            onClick={() => setShowListModal(true)}
            className="magic-btn-gold"
            disabled={sellableItems.length === 0}
          >
            <Plus className="w-4 h-4" />
            挂牌出售
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { l: '在售数量', v: marketListings.filter((l) => l.status === 'active').length, s: '+12', i: Package, c: 'text-frost-300' },
          { l: '今日成交', v: 47, s: '+8', i: ShoppingCart, c: 'text-ember-300' },
          { l: '成交均价', v: '32.8K', s: '+5.2%', i: TrendingUp, c: 'text-flame-300' },
          { l: '我的在售', v: myListingCount, s: myListingCount > 0 ? `+${myListingCount}` : '0', i: Tag, c: 'text-arcane-300' },
        ].map((m) => (
          <MagicCard key={m.l} className="p-4">
            <div className="flex items-start justify-between">
              <div className={cn('w-10 h-10 rounded-xl bg-abyss-700/60 flex items-center justify-center', m.c)}>
                <m.i className="w-5 h-5" />
              </div>
              <div className="text-xs text-frost-300 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> {m.s}
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xs text-gray-400">{m.l}</div>
              <div className={cn('text-2xl font-black font-mono mt-0.5', m.c)}>{m.v}</div>
            </div>
          </MagicCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <MagicCard className="!p-0">
            <div className="p-4 border-b border-gray-700/50 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="搜索装备名称..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-abyss-700/60 border border-gray-700/50 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-ember-400/50 transition"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-4 py-2.5 rounded-xl bg-abyss-700/60 border border-gray-700/50 text-sm text-white focus:outline-none focus:border-ember-400/50 transition"
                >
                  <option value="rarity">按稀有度</option>
                  <option value="price_asc">价格升序</option>
                  <option value="price_desc">价格降序</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {typeFilters.map((f) => (
                  <button
                    key={f.k}
                    onClick={() => setTypeFilter(f.k)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5',
                      typeFilter === f.k
                        ? 'bg-flame-gradient text-white shadow-flame'
                        : 'bg-abyss-700/50 text-gray-400 hover:text-white border border-gray-700/50'
                    )}
                  >
                    <span>{f.i}</span> {f.l}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-gray-500" />
                <div className="text-xs text-gray-500 mr-1">稀有度:</div>
                {rarityFilters.map((r) => {
                  const info = getRarityLabel(r === 'all' ? 'common' : r);
                  return (
                    <button
                      key={r}
                      onClick={() => setRarityFilter(r)}
                      className={cn(
                        'px-3 py-1 rounded-md text-xs transition-all',
                        rarityFilter === r
                          ? r === 'all'
                            ? 'bg-ember-500/30 text-ember-300 border border-ember-400/50'
                            : info.className
                          : 'bg-abyss-700/30 text-gray-500 hover:text-gray-300 border border-transparent'
                      )}
                    >
                      {r === 'all' ? '全部' : info.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[580px] overflow-y-auto">
              {filtered.map((l) => {
                const info = getRarityLabel(l.item.rarity);
                const sel = selected === l.id;
                return (
                  <div key={l.id} onClick={() => setSelected(sel ? null : l.id)} className="relative">
                    <EquipmentCard
                      item={l.item}
                      showPrice
                      selected={sel}
                      showAction
                      actionLabel="购买"
                      actionVariant="gold"
                      onAction={(e) => {
                        e?.stopPropagation?.();
                        buyItem(l.id);
                      }}
                      compact
                    />
                    <div className="absolute top-2 right-2 z-10 flex flex-col items-end gap-1">
                      <div className="text-[10px] text-gray-400">
                        {l.sellerName.slice(0, 6)}...
                      </div>
                      <div className="flex items-center gap-1">
                        {l.price < l.suggestedPriceRange.min ? (
                          <span className="tag bg-frost-500/30 text-frost-300 border border-frost-400/40 text-[9px] flex items-center gap-0.5">
                            <TrendingDown className="w-2.5 h-2.5" /> 低价
                          </span>
                        ) : l.price > l.suggestedPriceRange.max ? (
                          <span className="tag bg-flame-500/30 text-flame-300 border border-flame-400/40 text-[9px] flex items-center gap-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 溢价
                          </span>
                        ) : (
                          <span className="tag bg-ember-500/20 text-ember-300 border border-ember-400/40 text-[9px] flex items-center gap-0.5">
                            <Zap className="w-2.5 h-2.5" /> 合理
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-16 text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <div className="text-sm">暂无符合条件的商品</div>
                </div>
              )}
            </div>
          </MagicCard>
        </div>

        <div className="space-y-4">
          {selectedListing ? (
            <MagicCard
              glow={selectedListing.item.rarity === 'legendary' ? 'gold' : 'none'}
              title="商品详情"
              icon={<ShoppingCart className="w-5 h-5" />}
            >
              <div className="text-center p-4 mb-4 rounded-xl"
                style={{
                  background:
                    selectedListing.item.rarity === 'legendary'
                      ? 'linear-gradient(135deg, rgba(212,160,23,0.2), rgba(232,68,28,0.15))'
                      : selectedListing.item.rarity === 'epic'
                      ? 'linear-gradient(135deg, rgba(171,71,188,0.15), rgba(212,160,23,0.1))'
                      : 'rgba(79,195,247,0.08)',
                }}
              >
                <div className="text-6xl mb-3 animate-float">
                  {({ helmet: '🪖', hose: '🧵', extinguisher: '🧯', magic_tool: '🪄', blueprint: '📜' } as Record<string, string>)[
                    selectedListing.item.type
                  ]}
                </div>
                <div className="font-display font-bold text-lg text-white">
                  {selectedListing.item.name}
                </div>
                <div className="flex items-center justify-center gap-2 mt-1.5">
                  <span className={cn('tag', getRarityLabel(selectedListing.item.rarity).className)}>
                    {getRarityLabel(selectedListing.item.rarity).label}
                  </span>
                  <span className="text-sm text-flame-300 font-bold">
                    +{selectedListing.item.efficiencyBonus}% 效率
                  </span>
                </div>
              </div>

              <div className="text-sm text-gray-400 mb-4 p-3 rounded-lg bg-abyss-700/40 border border-gray-700/50">
                {selectedListing.item.description}
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex items-center justify-between py-2 border-b border-gray-700/50">
                  <span className="text-sm text-gray-400">卖家</span>
                  <span className="text-sm text-white font-medium">
                    {selectedListing.sellerName}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-700/50">
                  <span className="text-sm text-gray-400">挂牌价</span>
                  <span className="text-xl font-black text-ember-300 ember-glow-text font-mono">
                    {selectedListing.price.toLocaleString()} 💰
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-abyss-700/40 border border-gray-700/50">
                  <div className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                    <History className="w-3 h-3" />
                    近7日系统建议
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500">区间:</span>
                    <span className="text-frost-300 font-mono font-bold">
                      {selectedListing.suggestedPriceRange.min.toLocaleString()}
                    </span>
                    <span className="text-gray-500">~</span>
                    <span className="text-flame-300 font-mono font-bold">
                      {selectedListing.suggestedPriceRange.max.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="text-gray-500">均价:</span>
                    <span className="text-ember-300 font-mono font-bold">
                      {selectedListing.suggestedPriceRange.avg.toLocaleString()} 金币
                    </span>
                  </div>
                </div>
              </div>

              <div className="h-48 mb-4">
                <ReactECharts option={priceChartOption!} style={{ height: '100%' }} notMerge />
              </div>

              <button
                onClick={() => buyItem(selectedListing.id)}
                disabled={fireStation.coins < selectedListing.price}
                className={cn(
                  'magic-btn-gold w-full py-3 text-base',
                  fireStation.coins < selectedListing.price &&
                    'opacity-50 cursor-not-allowed'
                )}
              >
                <span className="flex items-center justify-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  立即购买 · {selectedListing.price.toLocaleString()} 金币
                </span>
              </button>
              {fireStation.coins < selectedListing.price && (
                <div className="text-center text-xs text-flame-300 mt-2">
                  金币不足，还差 {(selectedListing.price - fireStation.coins).toLocaleString()} 金币
                </div>
              )}
            </MagicCard>
          ) : (
            <MagicCard title="选择商品" subtitle="点击左侧商品查看详情" icon={<ShoppingCart className="w-5 h-5" />}>
              <div className="text-center py-16 text-gray-500">
                <Store className="w-14 h-14 mx-auto mb-3 opacity-30" />
                <div className="text-sm">从左侧选择一件商品</div>
              </div>
            </MagicCard>
          )}

          <MagicCard title="热门成交榜" subtitle="本周最火交易" icon={<TrendingUp className="w-5 h-5" />}>
            <div className="space-y-2">
              {[
                { name: '永冻·隔离屏障杖', v: '38.5K', i: '🪄', d: '+12%' },
                { name: '龙息灭火炮·图纸', v: '102K', i: '📜', d: '+8%' },
                { name: '凤凰·自愈头盔', v: '82K', i: '🪖', d: '+15%' },
                { name: '元素净化灭火剂', v: '28.5K', i: '🧯', d: '+5%' },
              ].map((t, i) => (
                <div
                  key={t.name}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-abyss-700/40 border border-gray-700/40 hover:border-ember-400/30 transition"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ember-500/30 to-flame-500/30 flex items-center justify-center font-bold text-ember-300 text-sm">
                    {i + 1}
                  </div>
                  <div className="text-xl">{t.i}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white truncate">{t.name}</div>
                    <div className="text-xs text-frost-300 font-mono font-bold">{t.v}</div>
                  </div>
                  <div className="text-xs text-flame-300 flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" /> {t.d}
                  </div>
                </div>
              ))}
            </div>
          </MagicCard>
        </div>
      </div>

      {showListModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-2xl magic-card p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setShowListModal(false);
                setListItemSel(null);
                setListPrice('');
              }}
              className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-abyss-700/60 flex items-center justify-center text-gray-400 hover:text-white hover:bg-abyss-600 transition"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xl font-display font-black magic-title mb-1">挂牌出售装备</h3>
            <p className="text-sm text-gray-400 mb-5">选择你要出售的未装备物品，设定合理价格</p>

            {!listItemSel ? (
              <div>
                <div className="text-xs text-gray-400 mb-2">选择出售的物品（{sellableItems.length}件可售）:</div>
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {sellableItems.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 text-sm">暂无可出售物品（卸下装备后可出售）</div>
                  ) : (
                    sellableItems.map((e) => (
                      <button
                        key={e.id}
                        onClick={() => {
                          setListItemSel(e);
                          const suggestion = getPriceSuggestion(e.type, e.rarity as EquipmentRarity);
                          setListPrice(suggestion.avg.toString());
                        }}
                        className="w-full text-left p-3 rounded-xl bg-abyss-700/50 border border-gray-700/50 hover:border-ember-400/40 hover:bg-abyss-600/40 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">
                            {({ helmet: '🪖', hose: '🧵', extinguisher: '🧯', magic_tool: '🪄', blueprint: '📜' } as Record<string, string>)[e.type]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white truncate">{e.name}</span>
                              <span className={cn('tag text-[10px]', getRarityLabel(e.rarity).className)}>
                                {getRarityLabel(e.rarity).label}
                              </span>
                            </div>
                            <div className="text-xs text-gray-400 mt-0.5">+{e.efficiencyBonus}% 效率</div>
                          </div>
                          <div className="text-sm text-ember-300 font-mono font-bold">
                            参考 {e.price.toLocaleString()} 💰
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-abyss-700/50 border border-gray-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-ember-500/30 to-flame-500/30 flex items-center justify-center text-3xl">
                      {({ helmet: '🪖', hose: '🧵', extinguisher: '🧯', magic_tool: '🪄', blueprint: '📜' } as Record<string, string>)[listItemSel.type]}
                    </div>
                    <div>
                      <div className="font-bold text-white">{listItemSel.name}</div>
                      <span className={cn('tag text-[10px]', getRarityLabel(listItemSel.rarity).className)}>
                        {getRarityLabel(listItemSel.rarity).label}
                      </span>
                      <button
                        onClick={() => setListItemSel(null)}
                        className="ml-2 text-xs text-frost-300 hover:underline"
                      >
                        重新选择
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-400 block mb-2">挂牌价格（金币）</label>
                  <input
                    type="number"
                    value={listPrice}
                    onChange={(e) => setListPrice(e.target.value)}
                    placeholder="输入价格..."
                    className="w-full px-4 py-3 rounded-xl bg-abyss-700/60 border border-gray-700/50 text-white placeholder:text-gray-500 focus:outline-none focus:border-ember-400/50 text-lg font-mono font-bold transition"
                  />

                  {priceSuggestion && (
                    <div className="mt-3 p-4 rounded-lg bg-gradient-to-br from-abyss-700/80 to-abyss-800/60 border border-ember-400/30">
                      <div className="text-xs text-ember-300 font-bold mb-3 flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5" />
                        系统智能定价分析（近7日成交数据）
                      </div>

                      <div className="grid grid-cols-3 gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-frost-500/15 border border-frost-400/30 text-center">
                          <div className="text-[10px] text-gray-400">建议下限</div>
                          <div className="text-sm font-bold text-frost-300 font-mono mt-0.5">
                            {priceSuggestion.min.toLocaleString()}
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-ember-500/15 border border-ember-400/30 text-center">
                          <div className="text-[10px] text-gray-400">成交均价</div>
                          <div className="text-sm font-bold text-ember-300 font-mono mt-0.5">
                            {priceSuggestion.avg.toLocaleString()}
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-flame-500/15 border border-flame-400/30 text-center">
                          <div className="text-[10px] text-gray-400">建议上限</div>
                          <div className="text-sm font-bold text-flame-300 font-mono mt-0.5">
                            {priceSuggestion.max.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="mb-3">
                        <div className="relative h-8 rounded-full bg-abyss-900/60 overflow-hidden border border-gray-600/50">
                          <div
                            className="absolute inset-y-0 bg-gradient-to-r from-frost-500/30 via-ember-400/40 to-flame-500/30"
                            style={{ left: '0%', right: '0%' }}
                          />
                          <div className="absolute left-1/4 top-0 bottom-0 w-px bg-gray-600/60" />
                          <div className="absolute left-2/4 top-0 bottom-0 w-px bg-gray-600/60" />
                          <div className="absolute left-3/4 top-0 bottom-0 w-px bg-gray-600/60" />
                          <div
                            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-ember-300 shadow-gold border-2 border-abyss-900 transition-all duration-300"
                            style={{
                              left: `${priceIndicatorPct}%`,
                              transform: 'translate(-50%, -50%)',
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-[9px] text-gray-500 mt-1">
                          <span>低</span>
                          <span>合理</span>
                          <span>高</span>
                        </div>
                      </div>

                      {priceStatus && (
                        <div className={cn('p-3 rounded-lg border flex items-start gap-2', priceStatus.bg, priceStatus.border)}>
                          <priceStatus.icon className={cn('w-4 h-4 flex-shrink-0 mt-0.5', priceStatus.color)} />
                          <div>
                            <div className={cn('text-xs font-bold', priceStatus.color)}>当前价格{priceStatus.label}</div>
                            <div className="text-[11px] text-gray-400 mt-0.5">{priceStatus.tip}</div>
                          </div>
                        </div>
                      )}

                      {recentDealsForItem.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-700/50">
                          <div className="text-[10px] text-gray-500 mb-2">最近成交记录</div>
                          <div className="space-y-1">
                            {recentDealsForItem.map((d, i) => (
                              <div key={i} className="flex items-center justify-between text-[10px]">
                                <span className="text-gray-400">{d.buyerName.slice(0, 6)}...</span>
                                <span className="text-ember-300 font-mono font-bold">{d.price.toLocaleString()} 💰</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setShowListModal(false);
                      setListItemSel(null);
                      setListPrice('');
                    }}
                    className="magic-btn-ghost flex-1"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleConfirmList}
                    disabled={!listPrice || parseInt(listPrice) <= 0}
                    className="magic-btn-gold flex-1"
                  >
                    确认挂牌出售
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
