import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { formatNumber } from '../../utils/calculator';

export default function TradeAnnouncement() {
  const tradeDeals = useGameStore((s) => s.tradeDeals);
  const [scrollIndex, setScrollIndex] = useState(0);
  const visibleDeals = tradeDeals.slice(0, 5);

  useEffect(() => {
    if (visibleDeals.length === 0) return;
    const t = setInterval(() => {
      setScrollIndex((i) => (i + 1) % Math.max(1, visibleDeals.length));
    }, 3500);
    return () => clearInterval(t);
  }, [visibleDeals.length]);

  if (visibleDeals.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-abyss-900 via-abyss-800 to-abyss-900 border-y border-ember-500/30 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center">
        <div className="flex-shrink-0 px-4 py-2.5 bg-gradient-to-r from-ember-500/30 to-flame-500/20 border-r border-ember-500/30 flex items-center gap-2">
          <span className="text-lg animate-flame-flicker">📢</span>
          <span className="text-sm font-bold text-ember-300 ember-glow-text whitespace-nowrap">
            全服公告
          </span>
        </div>
        <div className="flex-1 overflow-hidden relative h-10">
          <div
            className="absolute inset-0 flex items-center transition-transform duration-700"
            style={{ transform: `translateY(-${scrollIndex * 100}%)` }}
          >
            {visibleDeals.map((deal, i) => (
              <div
                key={deal.id}
                className="absolute w-full flex items-center px-4 gap-3 whitespace-nowrap text-sm"
                style={{ top: `${i * 100}%` }}
              >
                <span className="text-ember-300 font-bold">💰 成交</span>
                <span className="text-white">{deal.itemName}</span>
                <span className="text-gray-500">·</span>
                <span className="text-frost-300 font-bold">{formatNumber(deal.price)} 金币</span>
                <span className="text-gray-500 mx-2">｜</span>
                <span className="text-gray-400">
                  <span className="text-flame-300">{deal.sellerName}</span>
                  <span className="text-gray-500"> → </span>
                  <span className="text-frost-300">{deal.buyerName}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
