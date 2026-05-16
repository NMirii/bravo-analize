import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Treemap, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell } from 'recharts';
import GlassCard from '@/components/GlassCard';
import { formatAZN, formatNumber, type DashboardData } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';
import { X, ChevronRight } from 'lucide-react';

const segmentConfig: Record<string, { color: string; action: string }> = {
  'Champions': { color: '#E30613', action: 'VIP proqramına daxil edin, eksklüziv təkliflər göndərin' },
  'Loyal': { color: '#10B981', action: 'Sadiqlik mükafatları təklif edin, cross-sell kampaniyaları' },
  'Potential Loyalists': { color: '#06B6D4', action: 'Üzvlük proqramı təklif edin, tez-tez alış-veriş endirimi' },
  'New Customers': { color: '#8B5CF6', action: 'Xoş gəldiniz kampaniyası, ilk alış-veriş bonusu' },
  'Promising': { color: '#F59E0B', action: 'Fərdi tövsiyələr göndərin, hədəfli kampaniyalar' },
  'Need Attention': { color: '#EC4899', action: 'Geri qayıtma kampaniyası, xüsusi endirimlər' },
  'At Risk': { color: '#F97316', action: 'Təcili reaksiyon kampaniyası, sorğu göndərin' },
  'Hibernating': { color: '#64748B', action: 'Yenidən aktivləşdirmə kampaniyası, böyük endirim' },
};

export default function RFMSegmentation({ data }: { data: DashboardData }) {
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);

  const segments = useMemo(() => {
    const map = new Map<string, { count: number; totalSpent: number; avgRecency: number }>();
    for (const c of data.rfmCustomers) {
      const entry = map.get(c.segment) || { count: 0, totalSpent: 0, avgRecency: 0 };
      entry.count++;
      entry.totalSpent += c.totalSpent;
      entry.avgRecency += c.recency;
      map.set(c.segment, entry);
    }
    return Array.from(map.entries()).map(([name, val]) => ({
      name,
      nameAz: data.rfmCustomers.find(c => c.segment === name)?.segmentAz || name,
      size: val.count,
      totalSpent: val.totalSpent,
      avgSpent: Math.round(val.totalSpent / val.count),
      avgRecency: Math.round(val.avgRecency / val.count),
      color: segmentConfig[name]?.color || '#64748B',
      action: segmentConfig[name]?.action || '',
    })).sort((a, b) => b.size - a.size);
  }, [data]);

  const treemapData = useMemo(() => [{
    name: 'root',
    children: segments.map(s => ({
      name: s.nameAz,
      size: s.size,
      color: s.color,
      segment: s.name,
    })),
  }], [segments]);

  const segmentCustomers = useMemo(() => {
    if (!selectedSegment) return [];
    return data.rfmCustomers
      .filter(c => c.segment === selectedSegment)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 20);
  }, [data, selectedSegment]);

  const CustomTreemapContent = (props: any) => {
    const { x, y, width, height, name, color } = props;
    if (width < 30 || height < 30) return null;
    return (
      <g>
        <rect x={x} y={y} width={width} height={height} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={1} strokeOpacity={0.3} rx={4} />
        {width > 60 && height > 40 && (
          <>
            <text x={x + width / 2} y={y + height / 2 - 6} textAnchor="middle" fill="#f8fafc" fontSize={width > 100 ? 13 : 10} fontWeight={600}>
              {name}
            </text>
            <text x={x + width / 2} y={y + height / 2 + 12} textAnchor="middle" fill="#94a3b8" fontSize={10}>
              {props.size}
            </text>
          </>
        )}
      </g>
    );
  };

  return (
    <div className="space-y-5">
      {/* Segment cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {segments.map((seg, i) => (
          <GlassCard
            key={seg.name}
            delay={i * 0.04}
            onClick={() => setSelectedSegment(seg.name)}
            className={cn(
              'cursor-pointer',
              selectedSegment === seg.name && 'ring-1 ring-offset-0',
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: seg.color }} />
              <span className="font-display font-semibold text-sm">{seg.nameAz}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-data" style={{ color: seg.color }}>{seg.size}</span>
              <span className="text-xs text-muted-foreground">müştəri</span>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Orta xərc: <span className="font-data font-medium text-foreground">{formatAZN(seg.avgSpent)}</span>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Treemap */}
        <GlassCard delay={0.2}>
          <h3 className="font-display font-semibold text-base mb-4">Seqment Xəritəsi</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <Treemap
                data={treemapData[0].children}
                dataKey="size"
                aspectRatio={4 / 3}
                content={<CustomTreemapContent />}
              />
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Segment comparison bar chart */}
        <GlassCard delay={0.25}>
          <h3 className="font-display font-semibold text-base mb-4">Seqment Müqayisəsi</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={segments}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="nameAz" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [formatAZN(v), 'Orta xərc']}
                />
                <Bar dataKey="avgSpent" name="Orta xərc" radius={[6, 6, 0, 0]}>
                  {segments.map((s, i) => (
                    <Cell key={i} fill={s.color} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Recommendations */}
      <GlassCard delay={0.3}>
        <h3 className="font-display font-semibold text-base mb-4">Seqment Tövsiyələri</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {segments.map((seg, i) => (
            <motion.div
              key={seg.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.04 }}
              className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02] border border-border/30"
            >
              <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: seg.color }} />
              <div>
                <p className="font-medium text-sm" style={{ color: seg.color }}>{seg.nameAz}</p>
                <p className="text-xs text-muted-foreground mt-1">{seg.action}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* Drill-down modal */}
      <AnimatePresence>
        {selectedSegment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setSelectedSegment(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: segmentConfig[selectedSegment]?.color }} />
                  <h3 className="font-display font-semibold text-lg">
                    {data.rfmCustomers.find(c => c.segment === selectedSegment)?.segmentAz || selectedSegment}
                  </h3>
                  <span className="text-sm text-muted-foreground">({segmentCustomers.length}+ müştəri)</span>
                </div>
                <button onClick={() => setSelectedSegment(null)} className="p-1.5 rounded-lg hover:bg-white/[0.05]">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-muted-foreground border-b border-border/50">
                    <th className="text-left py-2 px-3 font-medium">Ad</th>
                    <th className="text-right py-2 px-3 font-medium">R</th>
                    <th className="text-right py-2 px-3 font-medium">F</th>
                    <th className="text-right py-2 px-3 font-medium">M</th>
                    <th className="text-right py-2 px-3 font-medium">Xərclənən</th>
                    <th className="text-right py-2 px-3 font-medium">Son ziyarət</th>
                  </tr>
                </thead>
                <tbody>
                  {segmentCustomers.map(c => (
                    <tr key={c.id} className="border-b border-border/30 hover:bg-white/[0.02]">
                      <td className="py-2 px-3">{c.name}</td>
                      <td className="py-2 px-3 text-right font-data">{c.rScore}</td>
                      <td className="py-2 px-3 text-right font-data">{c.fScore}</td>
                      <td className="py-2 px-3 text-right font-data">{c.mScore}</td>
                      <td className="py-2 px-3 text-right font-data text-[#10B981]">{formatAZN(c.totalSpent)}</td>
                      <td className="py-2 px-3 text-right font-data text-muted-foreground">{c.lastVisit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
