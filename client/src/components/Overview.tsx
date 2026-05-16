import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign, Users, Building2, TrendingDown, AlertTriangle, ThumbsUp,
  ArrowUpRight, ArrowDownRight, ShoppingCart
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import KPICard from './KPICard';
import GlassCard from './GlassCard';
import LiveIndicator from './LiveIndicator';
import { formatAZN, formatNumber, type DashboardData, type Transaction } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';

interface OverviewProps {
  data: DashboardData;
  todayRevenue: number;
  liveCustomers: number;
  transactionsPerMinute: number[];
  liveTransactions: Transaction[];
  alerts: { message: string; type: 'warning' | 'success' | 'info'; time: string; id: number }[];
  lastUpdated: Date;
}

export default function Overview({
  data, todayRevenue, liveCustomers, transactionsPerMinute,
  liveTransactions, alerts, lastUpdated
}: OverviewProps) {
  // Sparkline data
  const sparkData = transactionsPerMinute.map((v, i) => ({ i, v }));

  // Revenue by branch
  const branchRevenue = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of data.branches) map.set(b.id, 0);
    for (const t of data.transactions.slice(-3000)) {
      map.set(t.branch, (map.get(t.branch) || 0) + t.total);
    }
    return data.branches.map(b => ({
      name: b.name,
      revenue: Math.round(map.get(b.id) || 0),
    }));
  }, [data]);

  // Category distribution
  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of data.transactions.slice(-5000)) {
      for (const item of t.products) {
        const product = data.products.find(p => p.id === item.productId);
        if (product) {
          map.set(product.categoryAz, (map.get(product.categoryAz) || 0) + item.price);
        }
      }
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [data]);

  // Hourly distribution
  const hourlyData = useMemo(() => {
    const hours = Array.from({ length: 14 }, (_, i) => ({ hour: `${i + 8}:00`, count: 0, revenue: 0 }));
    for (const t of data.transactions.slice(-5000)) {
      const h = parseInt(t.time.split(':')[0]) - 8;
      if (h >= 0 && h < 14) {
        hours[h].count++;
        hours[h].revenue += t.total;
      }
    }
    return hours;
  }, [data]);

  const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  const stockOutCost = useMemo(() => {
    return data.stockOuts.reduce((sum, s) => sum + s.lostSales, 0);
  }, [data]);

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard title="Bugünkü Gəlir" value={todayRevenue} format="currency" icon={DollarSign} color="green" trend={12.5} delay={0} />
        <KPICard title="Canlı Müştəri" value={liveCustomers} icon={Users} color="cyan" trend={5.2} delay={0.05} />
        <KPICard title="Aktiv Filiallar" value={5} icon={Building2} color="amber" delay={0.1} />
        <KPICard title="İtki Faizi" value={2.3} format="percent" icon={TrendingDown} color="red" trend={-0.8} delay={0.15} />
        <KPICard title="Stok İtkisi" value={stockOutCost} format="currency" icon={AlertTriangle} color="amber" delay={0.2} />
        <KPICard title="NPS Bal" value={72} icon={ThumbsUp} color="green" trend={3.1} delay={0.25} />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Transactions per minute sparkline */}
        <GlassCard className="lg:col-span-2" delay={0.1}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-semibold text-base">Tranzaksiyalar / dəqiqə</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Son 30 dəqiqə</p>
            </div>
            <LiveIndicator />
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <AreaChart data={sparkData}>
                <defs>
                  <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E30613" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#E30613" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="i" hide />
                <YAxis hide domain={[0, 'auto']} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  labelStyle={{ color: '#94a3b8' }}
                  itemStyle={{ color: '#E30613' }}
                  formatter={(v: number) => [`${v} tx/dəq`, '']}
                  labelFormatter={() => ''}
                />
                <Area type="monotone" dataKey="v" stroke="#E30613" strokeWidth={2} fill="url(#sparkGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Live alerts feed */}
        <GlassCard delay={0.15}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-base">Canlı Xəbərdarlıqlar</h3>
            <span className="text-[10px] text-muted-foreground font-data">
              {lastUpdated.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {alerts.map((alert) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  'flex items-start gap-2 p-2.5 rounded-lg text-xs',
                  alert.type === 'warning' && 'bg-[#F59E0B]/5 border border-[#F59E0B]/10',
                  alert.type === 'success' && 'bg-[#10B981]/5 border border-[#10B981]/10',
                  alert.type === 'info' && 'bg-[#06B6D4]/5 border border-[#06B6D4]/10',
                )}
              >
                <div className={cn(
                  'w-1.5 h-1.5 rounded-full mt-1.5 shrink-0',
                  alert.type === 'warning' && 'bg-[#F59E0B]',
                  alert.type === 'success' && 'bg-[#10B981]',
                  alert.type === 'info' && 'bg-[#06B6D4]',
                )} />
                <div className="flex-1">
                  <p className="text-foreground/90">{alert.message}</p>
                  <p className="text-muted-foreground mt-0.5 font-data text-[10px]">{alert.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Second row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Revenue by branch */}
        <GlassCard delay={0.2}>
          <h3 className="font-display font-semibold text-base mb-4">Filial Gəlirləri</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <BarChart data={branchRevenue} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={60} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [formatAZN(v), 'Gəlir']}
                />
                <Bar dataKey="revenue" radius={[0, 6, 6, 0]}>
                  {branchRevenue.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Hourly distribution */}
        <GlassCard delay={0.25}>
          <h3 className="font-display font-semibold text-base mb-4">Saatlıq Satışlar</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="hourlyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#64748b' }} interval={2} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [formatNumber(v), 'Satış']}
                />
                <Area type="monotone" dataKey="count" stroke="#06B6D4" strokeWidth={2} fill="url(#hourlyGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Category pie */}
        <GlassCard delay={0.3}>
          <h3 className="font-display font-semibold text-base mb-4">Kateqoriya Payları</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v: number) => [formatAZN(v), '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1 mt-2">
            {categoryData.slice(0, 6).map((c, i) => (
              <div key={c.name} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i] }} />
                <span className="truncate">{c.name}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Live transactions */}
      <GlassCard delay={0.35}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h3 className="font-display font-semibold text-base">Son Tranzaksiyalar</h3>
            <LiveIndicator />
          </div>
          <span className="text-xs text-muted-foreground font-data">
            Son yenilənmə: {lastUpdated.toLocaleTimeString('az-AZ')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-border/50">
                <th className="text-left py-2 px-3 font-medium">ID</th>
                <th className="text-left py-2 px-3 font-medium">Müştəri</th>
                <th className="text-left py-2 px-3 font-medium">Filial</th>
                <th className="text-right py-2 px-3 font-medium">Məbləğ</th>
                <th className="text-right py-2 px-3 font-medium">Məhsullar</th>
                <th className="text-left py-2 px-3 font-medium">Ödəniş</th>
                <th className="text-left py-2 px-3 font-medium">Vaxt</th>
              </tr>
            </thead>
            <tbody>
              {liveTransactions.slice(0, 8).map((tx, i) => {
                const customer = data.customers.find(c => c.id === tx.customerId);
                const branch = data.branches.find(b => b.id === tx.branch);
                return (
                  <motion.tr
                    key={tx.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-border/30 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-2.5 px-3 font-data text-xs text-muted-foreground">{tx.id}</td>
                    <td className="py-2.5 px-3 text-foreground">{customer?.name || tx.customerId}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#06B6D4]/10 text-[#06B6D4]">
                        {branch?.name || tx.branch}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-data font-semibold text-[#10B981]">{formatAZN(tx.total)}</td>
                    <td className="py-2.5 px-3 text-right font-data text-muted-foreground">{tx.products.length}</td>
                    <td className="py-2.5 px-3">
                      <span className={cn(
                        'text-xs',
                        tx.paymentMethod === 'Kart' ? 'text-[#06B6D4]' : tx.paymentMethod === 'Nağd' ? 'text-[#10B981]' : 'text-[#F59E0B]'
                      )}>
                        {tx.paymentMethod}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-data text-xs text-muted-foreground">{tx.time}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Branch mini-map */}
      <GlassCard delay={0.4}>
        <h3 className="font-display font-semibold text-base mb-4">Filial Aktivliyi</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {data.branches.map((branch, i) => {
            const branchTx = data.transactions.filter(t => t.branch === branch.id).length;
            const branchRev = data.transactions.filter(t => t.branch === branch.id).reduce((s, t) => s + t.total, 0);
            return (
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className="p-4 rounded-xl bg-white/[0.02] border border-border/30 hover:border-[#06B6D4]/30 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display font-semibold text-sm">{branch.name}</span>
                  <div className="relative">
                    <div className="w-2 h-2 rounded-full bg-[#10B981]" />
                    <div className="absolute inset-0 w-2 h-2 rounded-full bg-[#10B981] pulse-ring" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Gəlir</span>
                    <span className="font-data font-medium text-[#10B981]">{formatAZN(branchRev)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Satışlar</span>
                    <span className="font-data font-medium">{formatNumber(branchTx)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Sahə</span>
                    <span className="font-data text-muted-foreground">{branch.sqMeters} m²</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
