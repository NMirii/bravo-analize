import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import GlassCard from '@/components/GlassCard';
import { formatAZN, formatNumber, type DashboardData } from '@/data/mockDataGenerator';
import { useAnimatedNumber } from '@/hooks/useRealtimeData';
import { AlertTriangle, TrendingDown, Calculator, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6'];

export default function StockOutCost({ data }: { data: DashboardData }) {
  const [reductionPct, setReductionPct] = useState(50);

  const totalLoss = useMemo(() =>
    data.stockOuts.reduce((s, e) => s + e.lostSales, 0),
  [data]);

  const animatedLoss = useAnimatedNumber(totalLoss, 2500);

  // Timeline data
  const timeline = useMemo(() => {
    const dayMap = new Map<string, number>();
    for (const e of data.stockOuts) {
      const day = e.startTime.split(' ')[0];
      dayMap.set(day, (dayMap.get(day) || 0) + e.lostSales);
    }
    return Array.from(dayMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, loss]) => ({ date: date.slice(5), loss: Math.round(loss) }));
  }, [data]);

  // Top 10 costliest
  const top10 = useMemo(() =>
    [...data.stockOuts].sort((a, b) => b.lostSales - a.lostSales).slice(0, 10),
  [data]);

  // Branch x Category heatmap
  const heatmapData = useMemo(() => {
    const map = new Map<string, number>();
    const categories = [...new Set(data.stockOuts.map(s => s.category))].slice(0, 6);
    const branchNames = data.branches.map(b => b.name);

    for (const e of data.stockOuts) {
      const branch = data.branches.find(b => b.id === e.branch)?.name || e.branch;
      const key = `${branch}|${e.category}`;
      map.set(key, (map.get(key) || 0) + 1);
    }

    return { categories, branchNames, map };
  }, [data]);

  const maxHeat = Math.max(...Array.from(heatmapData.map.values()), 1);

  const getHeatColor = (count: number) => {
    const ratio = count / maxHeat;
    if (ratio > 0.7) return 'bg-[#E30613]/50';
    if (ratio > 0.4) return 'bg-[#F59E0B]/35';
    if (ratio > 0.1) return 'bg-[#06B6D4]/20';
    return 'bg-white/[0.03]';
  };

  const savings = (totalLoss * reductionPct / 100);

  return (
    <div className="space-y-5">
      {/* Big counter */}
      <GlassCard delay={0} glow="red" className="text-center py-8">
        <AlertTriangle className="w-8 h-8 text-[#E30613] mx-auto mb-3" />
        <p className="text-sm text-muted-foreground mb-2">Bu ay itki</p>
        <p className="text-4xl lg:text-5xl font-bold font-data text-[#E30613]">
          {formatAZN(animatedLoss)}
        </p>
        <p className="text-xs text-muted-foreground mt-2">{data.stockOuts.length} stok-out hadisəsi</p>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Timeline */}
        <GlassCard delay={0.1}>
          <h3 className="font-display font-semibold text-base mb-4">Son 30 Gün Stok İtkiləri</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <AreaChart data={timeline}>
                <defs>
                  <linearGradient id="lossGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E30613" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#E30613" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} interval={3} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [formatAZN(v), 'İtki']}
                />
                <Area type="monotone" dataKey="loss" stroke="#E30613" strokeWidth={2} fill="url(#lossGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* ROI Calculator */}
        <GlassCard delay={0.15}>
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="w-4 h-4 text-[#10B981]" />
            <h3 className="font-display font-semibold text-base">ROI Kalkulyator</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Stok-out-u azaltsaq nə qədər qənaət edərik?</p>

          <div className="mb-6">
            <div className="flex justify-between mb-2">
              <span className="text-xs text-muted-foreground">Azalma faizi</span>
              <span className="font-data text-sm font-bold text-[#06B6D4]">{reductionPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              value={reductionPct}
              onChange={e => setReductionPct(parseInt(e.target.value))}
              className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-[#10B981]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-lg bg-[#10B981]/5 border border-[#10B981]/10 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Aylıq qənaət</p>
              <p className="text-xl font-bold font-data text-[#10B981]">{formatAZN(savings)}</p>
            </div>
            <div className="p-4 rounded-lg bg-[#06B6D4]/5 border border-[#06B6D4]/10 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">İllik qənaət</p>
              <p className="text-xl font-bold font-data text-[#06B6D4]">{formatAZN(savings * 12)}</p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-3 rounded-lg bg-[#10B981]/5 border border-[#10B981]/10"
          >
            <p className="text-xs text-foreground/90">
              Stok-out-u <span className="font-data font-bold text-[#06B6D4]">{reductionPct}%</span> azaltsaq,
              aylıq <span className="font-data font-bold text-[#10B981]">{formatAZN(savings)}</span> qənaət edərik.
            </p>
          </motion.div>
        </GlassCard>
      </div>

      {/* Heatmap */}
      <GlassCard delay={0.2}>
        <h3 className="font-display font-semibold text-base mb-4">Filial × Kateqoriya Stok-Out Tezliyi</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="text-left py-2 px-3 font-medium">Filial</th>
                {heatmapData.categories.map(c => (
                  <th key={c} className="text-center py-2 px-2 font-medium">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatmapData.branchNames.map((branch, i) => (
                <motion.tr
                  key={branch}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.04 }}
                >
                  <td className="py-1.5 px-3 font-medium text-sm">{branch}</td>
                  {heatmapData.categories.map(cat => {
                    const count = heatmapData.map.get(`${branch}|${cat}`) || 0;
                    return (
                      <td key={cat} className="py-1.5 px-1">
                        <div className={cn(
                          'text-center py-2 rounded-md text-xs font-data font-medium',
                          getHeatColor(count)
                        )}>
                          {count || '-'}
                        </div>
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Top 10 costliest */}
      <GlassCard delay={0.25}>
        <h3 className="font-display font-semibold text-base mb-4">Ən Bahalı Stok-Out Hadisələri</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-border/50">
                <th className="text-left py-2 px-3 font-medium">#</th>
                <th className="text-left py-2 px-3 font-medium">Məhsul</th>
                <th className="text-left py-2 px-3 font-medium">Filial</th>
                <th className="text-left py-2 px-3 font-medium">Başlanğıc</th>
                <th className="text-right py-2 px-3 font-medium">Müddət</th>
                <th className="text-right py-2 px-3 font-medium">İtki</th>
                <th className="text-left py-2 px-3 font-medium">Səbəb</th>
              </tr>
            </thead>
            <tbody>
              {top10.map((e, i) => (
                <motion.tr
                  key={e.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.03 }}
                  className="border-b border-border/30 hover:bg-white/[0.02]"
                >
                  <td className="py-2.5 px-3 font-data text-xs text-muted-foreground">{i + 1}</td>
                  <td className="py-2.5 px-3 font-medium">{e.productName}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#06B6D4]/10 text-[#06B6D4]">
                      {e.branchName}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-data text-xs text-muted-foreground">{e.startTime}</td>
                  <td className="py-2.5 px-3 text-right font-data">{e.durationHours}s</td>
                  <td className="py-2.5 px-3 text-right font-data font-bold text-[#E30613]">{formatAZN(e.lostSales)}</td>
                  <td className="py-2.5 px-3 text-xs text-muted-foreground">{e.rootCause}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
