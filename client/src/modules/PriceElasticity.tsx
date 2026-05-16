import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell } from 'recharts';
import GlassCard from '@/components/GlassCard';
import { formatAZN, type DashboardData } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';
import { TrendingDown, TrendingUp, Sliders, DollarSign } from 'lucide-react';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

export default function PriceElasticity({ data }: { data: DashboardData }) {
  const [selectedProduct, setSelectedProduct] = useState(data.products[0]?.id || '');
  const [priceChange, setPriceChange] = useState(0);

  const product = data.products.find(p => p.id === selectedProduct);

  // Elasticity curve
  const elasticityCurve = useMemo(() => {
    if (!product) return [];
    const basePrice = product.price;
    const baseDemand = 100;
    return Array.from({ length: 21 }, (_, i) => {
      const pctChange = (i - 10) * 5;
      const newPrice = basePrice * (1 + pctChange / 100);
      const demandChange = pctChange * product.elasticity;
      const newDemand = baseDemand * (1 + demandChange / 100);
      const revenue = newPrice * Math.max(newDemand, 0);
      return {
        priceChange: `${pctChange > 0 ? '+' : ''}${pctChange}%`,
        price: parseFloat(newPrice.toFixed(2)),
        demand: parseFloat(Math.max(newDemand, 0).toFixed(1)),
        revenue: parseFloat(revenue.toFixed(2)),
        pct: pctChange,
      };
    });
  }, [product]);

  // Most elastic / inelastic
  const sortedByElasticity = useMemo(() =>
    [...data.products].sort((a, b) => a.elasticity - b.elasticity),
  [data]);

  const mostElastic = sortedByElasticity.slice(0, 10);
  const mostInelastic = sortedByElasticity.slice(-10).reverse();

  // Revenue impact
  const revenueImpact = useMemo(() => {
    if (!product) return { monthly: 0, annual: 0 };
    const baseDemand = 500;
    const demandChange = priceChange * product.elasticity;
    const newDemand = baseDemand * (1 + demandChange / 100);
    const baseRevenue = product.price * baseDemand;
    const newRevenue = product.price * (1 + priceChange / 100) * newDemand;
    return {
      monthly: newRevenue - baseRevenue,
      annual: (newRevenue - baseRevenue) * 12,
    };
  }, [product, priceChange]);

  // Elasticity vs Margin scatter
  const scatterData = useMemo(() =>
    data.products.slice(0, 50).map(p => ({
      elasticity: Math.abs(p.elasticity),
      margin: p.margin,
      name: p.name,
      price: p.price,
    })),
  [data]);

  return (
    <div className="space-y-5">
      {/* Product selector + slider */}
      <GlassCard delay={0}>
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-4 h-4 text-[#06B6D4]" />
          <h3 className="font-display font-semibold text-base">Qiymət Simulyatoru</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <label className="text-xs text-muted-foreground mb-2 block">Məhsul seçin</label>
            <select
              value={selectedProduct}
              onChange={e => setSelectedProduct(e.target.value)}
              className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground"
            >
              {data.products.slice(0, 50).map(p => (
                <option key={p.id} value={p.id}>{p.name} - {formatAZN(p.price)}</option>
              ))}
            </select>
            {product && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>Elastiklik: <span className="font-data font-bold text-[#E30613]">{product.elasticity.toFixed(2)}</span></p>
                <p>Marja: <span className="font-data font-bold text-[#10B981]">{product.margin}%</span></p>
                <p>Kateqoriya: <span className="text-foreground">{product.categoryAz}</span></p>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-2 block">Qiymət dəyişikliyi: <span className="font-data font-bold text-[#06B6D4]">{priceChange > 0 ? '+' : ''}{priceChange}%</span></label>
            <input
              type="range"
              min={-30}
              max={30}
              value={priceChange}
              onChange={e => setPriceChange(parseInt(e.target.value))}
              className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-[#06B6D4]"
            />
            <div className="flex justify-between mt-1 text-[10px] text-muted-foreground font-data">
              <span>-30%</span>
              <span>0%</span>
              <span>+30%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className={cn(
              'p-3 rounded-lg border text-center',
              revenueImpact.monthly >= 0 ? 'bg-[#10B981]/5 border-[#10B981]/10' : 'bg-[#E30613]/5 border-[#E30613]/10'
            )}>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Aylıq təsir</p>
              <p className={cn('text-lg font-bold font-data', revenueImpact.monthly >= 0 ? 'text-[#10B981]' : 'text-[#E30613]')}>
                {revenueImpact.monthly >= 0 ? '+' : ''}{formatAZN(revenueImpact.monthly)}
              </p>
            </div>
            <div className={cn(
              'p-3 rounded-lg border text-center',
              revenueImpact.annual >= 0 ? 'bg-[#10B981]/5 border-[#10B981]/10' : 'bg-[#E30613]/5 border-[#E30613]/10'
            )}>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">İllik təsir</p>
              <p className={cn('text-lg font-bold font-data', revenueImpact.annual >= 0 ? 'text-[#10B981]' : 'text-[#E30613]')}>
                {revenueImpact.annual >= 0 ? '+' : ''}{formatAZN(revenueImpact.annual)}
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Elasticity curve */}
        <GlassCard delay={0.1}>
          <h3 className="font-display font-semibold text-base mb-4">Elastiklik Əyrisi</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <LineChart data={elasticityCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="priceChange" tick={{ fontSize: 10, fill: '#64748b' }} interval={2} />
                <YAxis yAxisId="demand" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis yAxisId="revenue" orientation="right" tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                />
                <Line yAxisId="demand" type="monotone" dataKey="demand" stroke="#06B6D4" strokeWidth={2} name="Tələb %" dot={false} />
                <Line yAxisId="revenue" type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} name="Gəlir" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-3 h-0.5 bg-[#06B6D4]" />Tələb
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-3 h-0.5 bg-[#10B981]" />Gəlir
            </div>
          </div>
        </GlassCard>

        {/* Elasticity vs Margin */}
        <GlassCard delay={0.15}>
          <h3 className="font-display font-semibold text-base mb-4">Elastiklik vs Marja</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis type="number" dataKey="elasticity" name="Elastiklik" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis type="number" dataKey="margin" name="Marja %" tick={{ fontSize: 10, fill: '#64748b' }} />
                <ZAxis type="number" dataKey="price" range={[30, 200]} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number, name: string) => {
                    if (name === 'Marja %') return [`${v.toFixed(1)}%`, name];
                    return [v.toFixed(2), name];
                  }}
                />
                <Scatter data={scatterData}>
                  {scatterData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.6} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Most elastic */}
        <GlassCard delay={0.2}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-[#E30613]" />
            <h3 className="font-display font-semibold text-base">Ən Elastik Məhsullar</h3>
          </div>
          <div className="space-y-2">
            {mostElastic.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.03 }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground font-data w-4">{i + 1}</span>
                  <span className="text-sm">{p.name}</span>
                </div>
                <span className="font-data text-sm font-bold text-[#E30613]">{p.elasticity.toFixed(2)}</span>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Most inelastic */}
        <GlassCard delay={0.25}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#10B981]" />
            <h3 className="font-display font-semibold text-base">Ən Az Elastik Məhsullar</h3>
          </div>
          <div className="space-y-2">
            {mostInelastic.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.03 }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground font-data w-4">{i + 1}</span>
                  <span className="text-sm">{p.name}</span>
                </div>
                <span className="font-data text-sm font-bold text-[#10B981]">{p.elasticity.toFixed(2)}</span>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
