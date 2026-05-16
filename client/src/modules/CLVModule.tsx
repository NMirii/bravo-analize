import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import GlassCard from '@/components/GlassCard';
import { formatAZN, formatNumber, type DashboardData } from '@/data/mockDataGenerator';
import { Users, TrendingUp, Award, Target } from 'lucide-react';
import { useAnimatedNumber } from '@/hooks/useRealtimeData';
import { cn } from '@/lib/utils';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6'];

export default function CLVModule({ data }: { data: DashboardData }) {
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);

  const clvDistribution = useMemo(() => {
    const brackets = new Map<string, number>();
    for (const c of data.clvCustomers) {
      brackets.set(c.clvBracket, (brackets.get(c.clvBracket) || 0) + 1);
    }
    return [
      { bracket: '0-500 ₼', count: brackets.get('0-500') || 0 },
      { bracket: '500-1K ₼', count: brackets.get('500-1000') || 0 },
      { bracket: '1K-2K ₼', count: brackets.get('1000-2000') || 0 },
      { bracket: '2K-5K ₼', count: brackets.get('2000-5000') || 0 },
      { bracket: '5K+ ₼', count: brackets.get('5000+') || 0 },
    ];
  }, [data]);

  const top20 = useMemo(() =>
    [...data.clvCustomers].sort((a, b) => b.clv - a.clv).slice(0, 20),
  [data]);

  const avgCLV = useMemo(() => {
    const total = data.clvCustomers.reduce((s, c) => s + c.clv, 0);
    return total / data.clvCustomers.length;
  }, [data]);

  const top10Avg = useMemo(() => {
    const sorted = [...data.clvCustomers].sort((a, b) => b.clv - a.clv);
    const top = sorted.slice(0, Math.floor(sorted.length * 0.1));
    return top.reduce((s, c) => s + c.clv, 0) / top.length;
  }, [data]);

  const bottom50Avg = useMemo(() => {
    const sorted = [...data.clvCustomers].sort((a, b) => a.clv - b.clv);
    const bottom = sorted.slice(0, Math.floor(sorted.length * 0.5));
    return bottom.reduce((s, c) => s + c.clv, 0) / bottom.length;
  }, [data]);

  const clvByChannel = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>();
    for (const c of data.clvCustomers) {
      const entry = map.get(c.channel) || { total: 0, count: 0 };
      entry.total += c.clv;
      entry.count++;
      map.set(c.channel, entry);
    }
    return Array.from(map.entries()).map(([channel, { total, count }]) => ({
      channel,
      avgCLV: Math.round(total / count),
    })).sort((a, b) => b.avgCLV - a.avgCLV);
  }, [data]);

  const animatedAvg = useAnimatedNumber(avgCLV, 2000);

  const selectedCust = selectedCustomer ? data.clvCustomers.find(c => c.id === selectedCustomer) : null;

  return (
    <div className="space-y-5">
      {/* KPI row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard delay={0} glow="cyan">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#06B6D4]/10 border border-[#06B6D4]/20">
              <Users className="w-5 h-5 text-[#06B6D4]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Orta CLV</p>
              <p className="text-xl font-bold font-data text-[#06B6D4]">{formatAZN(animatedAvg)}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard delay={0.05} glow="green">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/20">
              <TrendingUp className="w-5 h-5 text-[#10B981]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Top 10% Orta</p>
              <p className="text-xl font-bold font-data text-[#10B981]">{formatAZN(top10Avg)}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard delay={0.1} glow="amber">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/20">
              <Target className="w-5 h-5 text-[#F59E0B]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Alt 50% Orta</p>
              <p className="text-xl font-bold font-data text-[#F59E0B]">{formatAZN(bottom50Avg)}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard delay={0.15} glow="red">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#E30613]/10 border border-[#E30613]/20">
              <Award className="w-5 h-5 text-[#E30613]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Fərq nisbəti</p>
              <p className="text-xl font-bold font-data text-[#E30613]">{(top10Avg / Math.max(bottom50Avg, 1)).toFixed(1)}x</p>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* CLV Distribution */}
        <GlassCard delay={0.2}>
          <h3 className="font-display font-semibold text-base mb-4">CLV Paylanması</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={clvDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="bracket" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" name="Müştəri sayı" radius={[6, 6, 0, 0]}>
                  {clvDistribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* CLV by Channel */}
        <GlassCard delay={0.25}>
          <h3 className="font-display font-semibold text-base mb-4">Kanal üzrə CLV</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={clvByChannel} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="channel" width={90} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [formatAZN(v), 'Orta CLV']}
                />
                <Bar dataKey="avgCLV" name="Orta CLV" radius={[0, 6, 6, 0]} fill="#06B6D4" fillOpacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* CLV Calculator */}
      <GlassCard delay={0.3}>
        <h3 className="font-display font-semibold text-base mb-4">CLV Kalkulyator</h3>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <label className="text-xs text-muted-foreground mb-2 block">Müştəri seçin</label>
            <select
              value={selectedCustomer || ''}
              onChange={e => setSelectedCustomer(e.target.value || null)}
              className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground"
            >
              <option value="">Müştəri seçin...</option>
              {top20.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
              ))}
            </select>
          </div>
          {selectedCust && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 grid grid-cols-2 gap-3"
            >
              <div className="p-3 rounded-lg bg-white/[0.02] border border-border/30">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">5 İllik CLV</p>
                <p className="text-lg font-bold font-data text-[#10B981]">{formatAZN(selectedCust.clv)}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.02] border border-border/30">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Seqment</p>
                <p className="text-lg font-bold font-data text-[#06B6D4]">{selectedCust.segmentAz}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.02] border border-border/30">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Ziyarət sayı</p>
                <p className="text-lg font-bold font-data">{selectedCust.visitCount}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.02] border border-border/30">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Orta səbət</p>
                <p className="text-lg font-bold font-data text-[#F59E0B]">{formatAZN(selectedCust.avgBasketSize)}</p>
              </div>
            </motion.div>
          )}
        </div>
      </GlassCard>

      {/* Top 20 table */}
      <GlassCard delay={0.35}>
        <h3 className="font-display font-semibold text-base mb-4">Ən Yüksək CLV - Top 20</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-border/50">
                <th className="text-left py-2 px-3 font-medium">#</th>
                <th className="text-left py-2 px-3 font-medium">Müştəri</th>
                <th className="text-left py-2 px-3 font-medium">Seqment</th>
                <th className="text-right py-2 px-3 font-medium">CLV</th>
                <th className="text-right py-2 px-3 font-medium">Xərclənən</th>
                <th className="text-right py-2 px-3 font-medium">Ziyarətlər</th>
                <th className="text-left py-2 px-3 font-medium">Kanal</th>
              </tr>
            </thead>
            <tbody>
              {top20.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 + i * 0.02 }}
                  className="border-b border-border/30 hover:bg-white/[0.02] transition-colors cursor-pointer"
                  onClick={() => setSelectedCustomer(c.id)}
                >
                  <td className="py-2.5 px-3 font-data text-xs text-muted-foreground">{i + 1}</td>
                  <td className="py-2.5 px-3 font-medium">{c.name}</td>
                  <td className="py-2.5 px-3">
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-medium',
                      c.segment === 'Champions' ? 'bg-[#E30613]/10 text-[#E30613]' :
                      c.segment === 'Loyal' ? 'bg-[#10B981]/10 text-[#10B981]' :
                      'bg-[#06B6D4]/10 text-[#06B6D4]'
                    )}>
                      {c.segmentAz}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-data font-semibold text-[#10B981]">{formatAZN(c.clv)}</td>
                  <td className="py-2.5 px-3 text-right font-data">{formatAZN(c.totalSpent)}</td>
                  <td className="py-2.5 px-3 text-right font-data">{c.visitCount}</td>
                  <td className="py-2.5 px-3 text-xs text-muted-foreground">{c.channel}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
