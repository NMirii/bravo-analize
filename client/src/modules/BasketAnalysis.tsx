import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, Cell } from 'recharts';
import GlassCard from '@/components/GlassCard';
import { type DashboardData } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';
import { ShoppingCart, ArrowRight, Lightbulb } from 'lucide-react';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

export default function BasketAnalysis({ data }: { data: DashboardData }) {
  const [hoveredPair, setHoveredPair] = useState<number | null>(null);

  const top10Pairs = useMemo(() => data.basketPairs.slice(0, 10), [data]);

  // Scatter data for network visualization
  const scatterData = useMemo(() => {
    return data.basketPairs.slice(0, 30).map((p, i) => ({
      x: p.support * 1000,
      y: p.confidence * 100,
      z: p.lift * 10,
      name: `${p.product1Name} + ${p.product2Name}`,
      lift: p.lift,
      idx: i,
    }));
  }, [data]);

  // Category co-occurrence heatmap
  const categories = useMemo(() => {
    const cats = [...new Set(data.products.map(p => p.categoryAz))].slice(0, 8);
    const matrix: { cat1: string; cat2: string; count: number }[] = [];

    for (const t of data.transactions.slice(-5000)) {
      const txCats = [...new Set(t.products.map(item => {
        const prod = data.products.find(p => p.id === item.productId);
        return prod?.categoryAz || '';
      }).filter(Boolean))];

      for (let i = 0; i < txCats.length; i++) {
        for (let j = i + 1; j < txCats.length; j++) {
          const key = [txCats[i], txCats[j]].sort().join('|');
          const existing = matrix.find(m => `${m.cat1}|${m.cat2}` === key || `${m.cat2}|${m.cat1}` === key);
          if (existing) existing.count++;
          else matrix.push({ cat1: txCats[i], cat2: txCats[j], count: 1 });
        }
      }
    }

    return { cats, matrix: matrix.sort((a, b) => b.count - a.count) };
  }, [data]);

  // Insights
  const insights = useMemo(() => {
    return top10Pairs.slice(0, 5).map(p => ({
      text: `${p.product1Name} alan müştərilərin ${(p.confidence * 100).toFixed(0)}%-i ${p.product2Name} da alır`,
      lift: p.lift,
    }));
  }, [top10Pairs]);

  const getHeatIntensity = (count: number, max: number) => {
    const ratio = count / max;
    if (ratio > 0.7) return 'bg-[#E30613]/40 text-white';
    if (ratio > 0.5) return 'bg-[#F59E0B]/30 text-white';
    if (ratio > 0.3) return 'bg-[#06B6D4]/25 text-white';
    if (ratio > 0.1) return 'bg-[#06B6D4]/10 text-white/70';
    return 'bg-white/[0.02] text-white/40';
  };

  const maxCount = Math.max(...categories.matrix.map(m => m.count), 1);

  return (
    <div className="space-y-5">
      {/* Top pairs */}
      <GlassCard delay={0}>
        <h3 className="font-display font-semibold text-base mb-4">Ən Güclü Məhsul Cütləri</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-border/50">
                <th className="text-left py-2 px-3 font-medium">#</th>
                <th className="text-left py-2 px-3 font-medium">Məhsul 1</th>
                <th className="text-center py-2 px-3 font-medium"></th>
                <th className="text-left py-2 px-3 font-medium">Məhsul 2</th>
                <th className="text-right py-2 px-3 font-medium">Dəstək</th>
                <th className="text-right py-2 px-3 font-medium">Güvən</th>
                <th className="text-right py-2 px-3 font-medium">Lift</th>
                <th className="text-right py-2 px-3 font-medium">Sayı</th>
              </tr>
            </thead>
            <tbody>
              {top10Pairs.map((pair, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={cn(
                    'border-b border-border/30 transition-colors',
                    hoveredPair === i ? 'bg-[#06B6D4]/5' : 'hover:bg-white/[0.02]'
                  )}
                  onMouseEnter={() => setHoveredPair(i)}
                  onMouseLeave={() => setHoveredPair(null)}
                >
                  <td className="py-2.5 px-3 font-data text-xs text-muted-foreground">{i + 1}</td>
                  <td className="py-2.5 px-3 font-medium">{pair.product1Name}</td>
                  <td className="py-2.5 px-3 text-center"><ArrowRight className="w-3 h-3 text-muted-foreground inline" /></td>
                  <td className="py-2.5 px-3 font-medium">{pair.product2Name}</td>
                  <td className="py-2.5 px-3 text-right font-data text-muted-foreground">{(pair.support * 100).toFixed(2)}%</td>
                  <td className="py-2.5 px-3 text-right font-data text-[#06B6D4]">{(pair.confidence * 100).toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className={cn(
                      'font-data font-bold',
                      pair.lift > 3 ? 'text-[#E30613]' : pair.lift > 2 ? 'text-[#F59E0B]' : 'text-[#10B981]'
                    )}>
                      {pair.lift.toFixed(2)}x
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-data">{pair.count}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Scatter plot */}
        <GlassCard delay={0.1}>
          <h3 className="font-display font-semibold text-base mb-4">Assosiasiya Xəritəsi</h3>
          <p className="text-xs text-muted-foreground mb-3">Ölçü = Lift, X = Dəstək, Y = Güvən</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis type="number" dataKey="x" name="Dəstək" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis type="number" dataKey="y" name="Güvən" tick={{ fontSize: 10, fill: '#64748b' }} />
                <ZAxis type="number" dataKey="z" range={[40, 400]} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number, name: string) => {
                    if (name === 'Dəstək') return [`${(v / 10).toFixed(2)}%`, name];
                    if (name === 'Güvən') return [`${v.toFixed(1)}%`, name];
                    return [v, name];
                  }}
                />
                <Scatter data={scatterData}>
                  {scatterData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.7} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Category co-occurrence */}
        <GlassCard delay={0.15}>
          <h3 className="font-display font-semibold text-base mb-4">Kateqoriya Əlaqələri</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead>
                <tr>
                  <th className="p-1"></th>
                  {categories.cats.map(c => (
                    <th key={c} className="p-1 text-center text-muted-foreground font-medium" style={{ writingMode: 'vertical-rl', maxWidth: 20 }}>
                      <span className="block transform rotate-180">{c.slice(0, 8)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categories.cats.map((cat1, i) => (
                  <tr key={cat1}>
                    <td className="p-1 text-muted-foreground font-medium whitespace-nowrap pr-2">{cat1.slice(0, 12)}</td>
                    {categories.cats.map((cat2, j) => {
                      if (i === j) return <td key={cat2} className="p-1"><div className="w-8 h-8 rounded bg-white/[0.05]" /></td>;
                      const pair = categories.matrix.find(m =>
                        (m.cat1 === cat1 && m.cat2 === cat2) || (m.cat1 === cat2 && m.cat2 === cat1)
                      );
                      const count = pair?.count || 0;
                      return (
                        <td key={cat2} className="p-1">
                          <div className={cn('w-8 h-8 rounded flex items-center justify-center font-data', getHeatIntensity(count, maxCount))}>
                            {count > 0 ? count : ''}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Insights */}
      <GlassCard delay={0.2}>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
          <h3 className="font-display font-semibold text-base">Əsas Nəticələr</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {insights.map((insight, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="p-4 rounded-lg bg-gradient-to-br from-[#06B6D4]/5 to-transparent border border-[#06B6D4]/10"
            >
              <div className="flex items-center gap-2 mb-2">
                <ShoppingCart className="w-3.5 h-3.5 text-[#06B6D4]" />
                <span className="text-xs font-data font-bold text-[#F59E0B]">Lift: {insight.lift.toFixed(2)}x</span>
              </div>
              <p className="text-sm text-foreground/90">{insight.text}</p>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
