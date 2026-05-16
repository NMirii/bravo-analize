import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import GlassCard from '@/components/GlassCard';
import { formatAZN, type DashboardData } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';
import { ArrowLeftRight, AlertTriangle, DollarSign, Shield } from 'lucide-react';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

export default function SubstitutionAnalysis({ data }: { data: DashboardData }) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() =>
    [...new Set(data.substitutions.map(s => s.category))],
  [data]);

  const filteredSubs = useMemo(() => {
    if (!selectedCategory) return data.substitutions.slice(0, 20);
    return data.substitutions.filter(s => s.category === selectedCategory).slice(0, 20);
  }, [data, selectedCategory]);

  // Critical products
  const criticalProducts = useMemo(() =>
    data.substitutions.filter(s => s.isCritical).slice(0, 10),
  [data]);

  // Substitution rate by category
  const categoryRates = useMemo(() => {
    const map = new Map<string, { totalSub: number; totalLeave: number; count: number }>();
    for (const s of data.substitutions) {
      const entry = map.get(s.category) || { totalSub: 0, totalLeave: 0, count: 0 };
      entry.totalSub += s.substitutionRate;
      entry.totalLeave += s.leaveEmptyRate;
      entry.count++;
      map.set(s.category, entry);
    }
    return Array.from(map.entries()).map(([cat, val]) => ({
      category: cat.length > 12 ? cat.slice(0, 12) + '...' : cat,
      fullCategory: cat,
      substitution: parseFloat((val.totalSub / val.count).toFixed(1)),
      leaveEmpty: parseFloat((val.totalLeave / val.count).toFixed(1)),
    }));
  }, [data]);

  // Revenue impact
  const totalRevenueImpact = useMemo(() =>
    data.substitutions.reduce((s, sub) => s + sub.revenueImpact, 0),
  [data]);

  // Top substitution pairs visualization
  const topPairs = useMemo(() =>
    data.substitutions
      .sort((a, b) => b.substitutionRate - a.substitutionRate)
      .slice(0, 8),
  [data]);

  return (
    <div className="space-y-5">
      {/* KPI row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard delay={0} glow="cyan">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#06B6D4]/10 border border-[#06B6D4]/20">
              <ArrowLeftRight className="w-5 h-5 text-[#06B6D4]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Əvəzetmə cütləri</p>
              <p className="text-2xl font-bold font-data text-[#06B6D4]">{data.substitutions.length}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard delay={0.05} glow="red">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#E30613]/10 border border-[#E30613]/20">
              <AlertTriangle className="w-5 h-5 text-[#E30613]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Kritik məhsullar</p>
              <p className="text-2xl font-bold font-data text-[#E30613]">{criticalProducts.length}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard delay={0.1} glow={totalRevenueImpact >= 0 ? 'green' : 'amber'}>
          <div className="flex items-center gap-3">
            <div className={cn('p-2.5 rounded-xl border', totalRevenueImpact >= 0 ? 'bg-[#10B981]/10 border-[#10B981]/20' : 'bg-[#F59E0B]/10 border-[#F59E0B]/20')}>
              <DollarSign className={cn('w-5 h-5', totalRevenueImpact >= 0 ? 'text-[#10B981]' : 'text-[#F59E0B]')} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Gəlir təsiri</p>
              <p className={cn('text-2xl font-bold font-data', totalRevenueImpact >= 0 ? 'text-[#10B981]' : 'text-[#F59E0B]')}>
                {formatAZN(totalRevenueImpact)}
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Category filter + chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard delay={0.15}>
          <h3 className="font-display font-semibold text-base mb-4">Kateqoriya üzrə Əvəzetmə</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={categoryRates} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} domain={[0, 100]} />
                <YAxis type="category" dataKey="category" width={90} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [`${v}%`, '']}
                />
                <Bar dataKey="substitution" name="Əvəzetmə %" fill="#06B6D4" fillOpacity={0.7} radius={[0, 4, 4, 0]} stackId="a" />
                <Bar dataKey="leaveEmpty" name="Boş gedən %" fill="#E30613" fillOpacity={0.5} radius={[0, 4, 4, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-3 h-3 rounded bg-[#06B6D4]/70" />Əvəzetmə
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-3 h-3 rounded bg-[#E30613]/50" />Boş gedən
            </div>
          </div>
        </GlassCard>

        {/* Top substitution pairs */}
        <GlassCard delay={0.2}>
          <h3 className="font-display font-semibold text-base mb-4">Ən Yüksək Əvəzetmə Cütləri</h3>
          <div className="space-y-3">
            {topPairs.map((pair, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.04 }}
                className="p-3 rounded-lg bg-white/[0.02] border border-border/30"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium">{pair.originalName}</span>
                  <ArrowLeftRight className="w-3 h-3 text-muted-foreground" />
                  <span className="text-sm font-medium">{pair.substituteName}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-muted-foreground">Əvəzetmə</span>
                      <span className="font-data text-[#06B6D4]">{pair.substitutionRate}%</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-[#06B6D4]" style={{ width: `${pair.substitutionRate}%` }} />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-muted-foreground">Boş gedən</span>
                      <span className="font-data text-[#E30613]">{pair.leaveEmptyRate}%</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-[#E30613]" style={{ width: `${pair.leaveEmptyRate}%` }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Critical products */}
      <GlassCard delay={0.25}>
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-[#E30613]" />
          <h3 className="font-display font-semibold text-base">Kritik Məhsullar (Trafik sürücüləri)</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-4">Bu məhsullar stokda olmalıdır - yüksək əvəzetmə nisbəti və ya yüksək boş gedən faizi</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-border/50">
                <th className="text-left py-2 px-3 font-medium">Orijinal</th>
                <th className="text-left py-2 px-3 font-medium">Əvəzedici</th>
                <th className="text-left py-2 px-3 font-medium">Kateqoriya</th>
                <th className="text-right py-2 px-3 font-medium">Əvəzetmə %</th>
                <th className="text-right py-2 px-3 font-medium">Boş gedən %</th>
                <th className="text-right py-2 px-3 font-medium">Gəlir təsiri</th>
              </tr>
            </thead>
            <tbody>
              {criticalProducts.map((sub, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.03 }}
                  className="border-b border-border/30 hover:bg-white/[0.02]"
                >
                  <td className="py-2.5 px-3 font-medium">{sub.originalName}</td>
                  <td className="py-2.5 px-3">{sub.substituteName}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#06B6D4]/10 text-[#06B6D4]">
                      {sub.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-data text-[#06B6D4]">{sub.substitutionRate}%</td>
                  <td className="py-2.5 px-3 text-right font-data text-[#E30613]">{sub.leaveEmptyRate}%</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className={cn('font-data font-bold', sub.revenueImpact >= 0 ? 'text-[#10B981]' : 'text-[#E30613]')}>
                      {sub.revenueImpact >= 0 ? '+' : ''}{formatAZN(sub.revenueImpact)}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Substitution flow visualization */}
      <GlassCard delay={0.3}>
        <h3 className="font-display font-semibold text-base mb-4">Əvəzetmə Axını</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setSelectedCategory(null)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              !selectedCategory ? 'bg-[#E30613]/15 text-[#E30613]' : 'text-muted-foreground hover:text-foreground bg-white/[0.03]'
            )}
          >
            Hamısı
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                selectedCategory === cat ? 'bg-[#06B6D4]/15 text-[#06B6D4]' : 'text-muted-foreground hover:text-foreground bg-white/[0.03]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {filteredSubs.map((sub, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02] text-xs"
            >
              <span className="font-medium truncate flex-1">{sub.originalName}</span>
              <ArrowLeftRight className="w-3 h-3 text-muted-foreground shrink-0" />
              <span className="truncate flex-1">{sub.substituteName}</span>
              <span className="font-data text-[#06B6D4] shrink-0">{sub.substitutionRate}%</span>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
