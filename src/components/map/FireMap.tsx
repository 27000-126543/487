import { useEffect, useRef } from 'react';

interface FireMapProps {
  markers: Array<{
    id: string;
    x: number;
    y: number;
    level: number;
    status: string;
    icon: string;
    onClick?: () => void;
  }>;
  heatmapData?: [number, number, number][];
  selectedId?: string | null;
}

export default function FireMap({ markers, heatmapData, selectedId }: FireMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !heatmapData) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    ctx.clearRect(0, 0, rect.width, rect.height);
    heatmapData.forEach(([x, y, v]) => {
      const px = (x / 100) * rect.width;
      const py = (y / 100) * rect.height;
      const radius = 20 + v * 4;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
      grad.addColorStop(0, `rgba(232, 68, 28, ${0.35 + v * 0.04})`);
      grad.addColorStop(0.4, `rgba(255, 122, 69, ${0.18 + v * 0.02})`);
      grad.addColorStop(1, 'rgba(212, 160, 23, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [heatmapData]);

  const levelColor: Record<number, string> = {
    1: 'border-frost-400 bg-frost-500/30',
    2: 'border-ember-400 bg-ember-500/30',
    3: 'border-flame-400 bg-flame-500/40',
    4: 'border-flame-500 bg-flame-600/50 animate-pulse',
    5: 'border-ember-300 bg-flame-500/60 urgent-pulse',
  };

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f1a2e] via-[#132042] to-[#0e1628]">
        <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(79,195,247,0.15)" strokeWidth="0.3" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#grid)" />
          <path d="M0,45 Q20,38 40,48 T80,42 T100,50" fill="none" stroke="rgba(79,195,247,0.25)" strokeWidth="0.5" />
          <path d="M0,70 Q30,62 50,72 T100,68" fill="none" stroke="rgba(79,195,247,0.2)" strokeWidth="0.4" />
          <path d="M35,0 Q38,30 42,50 T38,100" fill="none" stroke="rgba(212,160,23,0.2)" strokeWidth="0.4" />
          <path d="M65,0 Q62,40 68,60 T62,100" fill="none" stroke="rgba(212,160,23,0.15)" strokeWidth="0.3" />
          <circle cx="20" cy="30" r="8" fill="rgba(79,195,247,0.08)" />
          <circle cx="75" cy="25" r="10" fill="rgba(212,160,23,0.06)" />
          <circle cx="50" cy="75" r="12" fill="rgba(232,68,28,0.06)" />
          <rect x="30" y="38" width="14" height="10" fill="rgba(79,195,247,0.06)" rx="1" />
          <rect x="58" y="55" width="18" height="12" fill="rgba(212,160,23,0.05)" rx="1" />
        </svg>
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {markers.map((m) => (
        <button
          key={m.id}
          onClick={m.onClick}
          style={{ left: `${m.x}%`, top: `${m.y}%` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 group`}
        >
          <div
            className={`relative w-11 h-11 rounded-full border-2 flex items-center justify-center text-xl cursor-pointer transition-all duration-300 hover:scale-125 shadow-lg ${levelColor[m.level] ?? ''} ${
              selectedId === m.id ? 'ring-2 ring-ember-300 ring-offset-2 ring-offset-abyss-900 scale-110' : ''
            } ${m.status === 'resolved' ? 'opacity-40' : ''} ${m.status === 'failed' ? 'opacity-25' : ''}`}
          >
            <span className="relative z-10">{m.icon}</span>
            <div className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-flame-500 border border-flame-300 text-[10px] font-bold text-white flex items-center justify-center">
              {m.level}
            </div>
          </div>
        </button>
      ))}
      <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-abyss-900/80 backdrop-blur rounded-lg px-3 py-2 border border-gray-700/50 text-xs">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-frost-400"></span>Lv1</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-ember-400"></span>Lv2-3</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-flame-500"></span>Lv4+</span>
      </div>
    </div>
  );
}
