import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';
import GlassCard from '@/components/GlassCard';
import { formatNumber, type DashboardData } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';
import { Brain, TrendingUp, AlertTriangle, BarChart3 } from 'lucide-react';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

export default function OOSPatterns({ data }: { data: DashboardData }) {
  // AI insights
  const insights = [
    { text: 'Cümə günlərində 14:00-16:00 arası ət tükənir', confidence: 92, category: 'Ət və balıq' },
    { text: 'Bayram öncəsi süd məhsulları 3x daha tez tükənir', confidence: 88, category: 'Süd məhsulları' },
    { text: 'Yay aylarında dondurma stoku 48 saatda bitir', confidence: 85, category: 'Qənnadı' },
    { text: 'Nizami filialında çörək stoku hər gün 18:00-da tükənir', confidence: 91, category: 'Çörək' },
    { text: 'Həftəsonu su satışı həftə içindən 2.5x çoxdur', confidence: 87, category: 'İçkilər' },
    { text: 'Təchizatçı gecikməsi ən çox bazar ertəsi baş verir', confidence: 78, category: 'Ümumi' },
  ];

  // Root cause analysis
  const rootCauses = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of data.stockOuts) {
      map.set(e.rootCause, (map.get(e.rootCause) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([cause, count]) => ({ cause, count }))
      .sort((a, b) => b.count - a.count);
  }, [data]);

  // Pareto data
  const paretoData = useMemo(() => {
    const productCounts = new Map<string, number>();
    for (const e of data.stockOuts) {
      productCounts.set(e.productName, (productCounts.get(e.productName) || 0) + 1);
    }
    const sorted = Array.from(productCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15);

    const total = sorted.reduce((s, [, c]) => s + c, 0);
    let cumulative = 0;
    return sorted.map(([name, count]) => {
      cumulative += count;
      return {
        name: name.length > 12 ? name.slice(0, 12) + '...' : name,
        count,
        cumPct: parseFloat(((cumulative / total) * 100).toFixed(1)),
      };
    });
  }, [data]);

  // Trend data (weekly)
  const trendData = useMemo(() => {
    const weeks: { week: string; count: number }[] = [];
    const sorted = [...data.stockOuts].sort((a, b) => a.startTime.localeCompare(b.startTime));
    const weekSize = Math.ceil(sorted.length / 6);

    for (let i = 0; i < 6; i++) {
      const slice = sorted.slice(i * weekSize, (i + 1) * weekSize);
      weeks.push({
        week: `Həftə ${i + 1}`,
        count: slice.length,
      });
    }
    return weeks;
  }, [data]);

  // Day of week pattern
  const dayPattern = useMemo(() => {
    const days = ['Baz', 'B.e', 'Ç.a', 'Çər', 'C.a', 'Cümə', 'Şən'];
    const counts = Array(7).fill(0);
    for (const e of data.stockOuts) {
      counts[e.dayOfWeek]++;
    }
    return days.map((name, i) => ({ name, count: counts[i] }));
  }, [data]);

  return (
    <div className="space-y-5">
      {/* AI Insights */}
      <GlassCard delay={0}>
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-4 h-4 text-[#8B5CF6]" />
          <h3 className="font-display font-semibold text-base">AI Nəticələri</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {insights.map((insight, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-4 rounded-lg bg-gradient-to-br from-[#8B5CF6]/5 to-transparent border border-[#8B5CF6]/10"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#06B6D4]/10 text-[#06B6D4]">
                  {insight.category}
                </span>
                <span className="font-data text-[10px] text-[#10B981]">{insight.confidence}% güvən</span>
              </div>
              <p className="text-sm text-foreground/90">{insight.text}</p>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pareto chart */}
        <GlassCard delay={0.1}>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-[#E30613]" />
            <h3 className="font-display font-semibold text-base">Pareto Analizi (80/20)</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={paretoData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} angle={-30} textAnchor="end" height={60} />
                <YAxis yAxisId="count" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis yAxisId="pct" orientation="right" tick={{ fontSize: 10, fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar yAxisId="count" dataKey="count" name="Sayı" radius={[4, 4, 0, 0]}>
                  {paretoData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.7} />
                  ))}
                </Bar>
                <Line yAxisId="pct" type="monotone" dataKey="cumPct" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} name="Kumulyativ %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Root cause analysis */}
        <GlassCard delay={0.15}>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
            <h3 className="font-display font-semibold text-base">Səbəb Analizi</h3>
          </div>
          <div className="space-y-3">
            {rootCauses.map((rc, i) => {
              const pct = (rc.count / data.stockOuts.length * 100);
              return (
                <motion.div
                  key={rc.cause}
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ delay: 0.15 + i * 0.04, duration: 0.4 }}
                  style={{ originX: 0 }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-foreground">{rc.cause}</span>
                    <span className="font-data text-xs text-muted-foreground">{rc.count} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.04 }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Trend */}
        <GlassCard delay={0.2}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#06B6D4]" />
            <h3 className="font-display font-semibold text-base">Həftəlik Trend</h3>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="count" stroke="#06B6D4" strokeWidth={2} dot={{ r: 4, fill: '#06B6D4' }} name="OOS sayı" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Day of week pattern */}
        <GlassCard delay={0.25}>
          <h3 className="font-display font-semibold text-base mb-4">Gün üzrə Pattern</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={dayPattern}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" name="OOS sayı" radius={[6, 6, 0, 0]}>
                  {dayPattern.map((_, i) => (
                    <Cell key={i} fill={i === 5 || i === 6 ? '#E30613' : '#06B6D4'} fillOpacity={0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
