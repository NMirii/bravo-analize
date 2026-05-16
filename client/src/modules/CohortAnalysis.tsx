import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import GlassCard from '@/components/GlassCard';
import { formatAZN, type DashboardData } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

export default function CohortAnalysis({ data }: { data: DashboardData }) {
  const cohortMonths = useMemo(() => [...new Set(data.cohorts.map(c => c.cohort))], [data]);

  // Heatmap data
  const heatmapData = useMemo(() => {
    const matrix: { cohort: string; months: number[] }[] = [];
    for (const cm of cohortMonths) {
      const months = data.cohorts.filter(c => c.cohort === cm).sort((a, b) => a.month - b.month);
      matrix.push({
        cohort: cm,
        months: months.map(m => m.retentionRate),
      });
    }
    return matrix;
  }, [data, cohortMonths]);

  // Retention curves for line chart
  const retentionCurves = useMemo(() => {
    const months = Array.from({ length: 8 }, (_, i) => {
      const point: any = { month: `Ay ${i}` };
      for (const cm of cohortMonths) {
        const entry = data.cohorts.find(c => c.cohort === cm && c.month === i);
        if (entry) point[cm] = entry.retentionRate;
      }
      return point;
    });
    return months;
  }, [data, cohortMonths]);

  // LTV by cohort
  const ltvByCohort = useMemo(() => {
    return cohortMonths.map((cm, i) => {
      const entries = data.cohorts.filter(c => c.cohort === cm);
      const totalRevenue = entries.reduce((s, e) => s + e.revenue, 0);
      return { cohort: cm, ltv: Math.round(totalRevenue / Math.max(entries[0]?.customers || 1, 1)) };
    });
  }, [data, cohortMonths]);

  // Funnel stages
  const funnelStages = [
    { stage: 'Yeni qeydiyyat', count: 1200, pct: 100 },
    { stage: 'İlk alış-veriş', count: 980, pct: 81.7 },
    { stage: '2-ci ziyarət', count: 720, pct: 60.0 },
    { stage: 'Aylıq aktiv', count: 480, pct: 40.0 },
    { stage: 'Sadiq müştəri', count: 280, pct: 23.3 },
    { stage: 'Çempion', count: 120, pct: 10.0 },
  ];

  const getHeatColor = (rate: number) => {
    if (rate >= 80) return 'bg-[#10B981]/60';
    if (rate >= 60) return 'bg-[#10B981]/40';
    if (rate >= 40) return 'bg-[#06B6D4]/40';
    if (rate >= 20) return 'bg-[#F59E0B]/30';
    return 'bg-[#E30613]/20';
  };

  // Churn insights
  const churnInsights = [
    { insight: 'Müştərilərin 40%-i ilk 3 ayda itirilir', severity: 'high' },
    { insight: 'Yay kohortları daha yüksək saxlama nisbəti göstərir', severity: 'medium' },
    { insight: 'Onlayn kanaldan gələn müştərilər daha tez tərk edir', severity: 'high' },
    { insight: 'Sadiqlik proqramı üzvləri 2.5x daha uzun qalır', severity: 'low' },
    { insight: 'İlk həftədə 3+ alış-veriş edənlər 80% saxlanma göstərir', severity: 'medium' },
  ];

  return (
    <div className="space-y-5">
      {/* Cohort retention heatmap */}
      <GlassCard delay={0}>
        <h3 className="font-display font-semibold text-base mb-4">Kohort Saxlama Xəritəsi</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="text-left py-2 px-3 font-medium">Kohort</th>
                {Array.from({ length: 8 }, (_, i) => (
                  <th key={i} className="text-center py-2 px-2 font-medium">Ay {i}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatmapData.map((row, ri) => (
                <motion.tr
                  key={row.cohort}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: ri * 0.05 }}
                >
                  <td className="py-1.5 px-3 font-data text-xs text-muted-foreground whitespace-nowrap">{row.cohort}</td>
                  {row.months.map((rate, mi) => (
                    <td key={mi} className="py-1.5 px-1">
                      <div className={cn(
                        'text-center py-2 px-1 rounded-md text-xs font-data font-medium transition-all',
                        getHeatColor(rate),
                      )}>
                        {rate.toFixed(0)}%
                      </div>
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Retention curves */}
        <GlassCard delay={0.1}>
          <h3 className="font-display font-semibold text-base mb-4">Saxlama Əyriləri</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <LineChart data={retentionCurves}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [`${v.toFixed(1)}%`, '']}
                />
                {cohortMonths.map((cm, i) => (
                  <Line key={cm} type="monotone" dataKey={cm} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-3">
            {cohortMonths.map((cm, i) => (
              <div key={cm} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {cm}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* LTV by cohort */}
        <GlassCard delay={0.15}>
          <h3 className="font-display font-semibold text-base mb-4">Kohort üzrə LTV</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={ltvByCohort}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="cohort" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [formatAZN(v), 'LTV']}
                />
                <Bar dataKey="ltv" name="LTV" radius={[6, 6, 0, 0]}>
                  {ltvByCohort.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Funnel */}
        <GlassCard delay={0.2}>
          <h3 className="font-display font-semibold text-base mb-4">Müştəri Həyat Dövrü</h3>
          <div className="space-y-2">
            {funnelStages.map((stage, i) => (
              <motion.div
                key={stage.stage}
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
                className="relative"
                style={{ originX: 0 }}
              >
                <div
                  className="h-10 rounded-lg flex items-center justify-between px-4"
                  style={{
                    width: `${Math.max(stage.pct, 20)}%`,
                    background: `linear-gradient(90deg, ${COLORS[i]}33, ${COLORS[i]}11)`,
                    borderLeft: `3px solid ${COLORS[i]}`,
                  }}
                >
                  <span className="text-xs font-medium text-foreground">{stage.stage}</span>
                  <span className="text-xs font-data font-bold" style={{ color: COLORS[i] }}>{stage.pct}%</span>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Churn insights */}
        <GlassCard delay={0.25}>
          <h3 className="font-display font-semibold text-base mb-4">Niyə müştərilər gedir?</h3>
          <div className="space-y-3">
            {churnInsights.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.05 }}
                className={cn(
                  'flex items-start gap-3 p-3 rounded-lg border',
                  item.severity === 'high' ? 'bg-[#E30613]/5 border-[#E30613]/10' :
                  item.severity === 'medium' ? 'bg-[#F59E0B]/5 border-[#F59E0B]/10' :
                  'bg-[#10B981]/5 border-[#10B981]/10'
                )}
              >
                <div className={cn(
                  'w-2 h-2 rounded-full mt-1.5 shrink-0',
                  item.severity === 'high' ? 'bg-[#E30613]' :
                  item.severity === 'medium' ? 'bg-[#F59E0B]' : 'bg-[#10B981]'
                )} />
                <p className="text-sm text-foreground/90">{item.insight}</p>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
