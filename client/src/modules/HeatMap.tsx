import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/GlassCard';
import { cn } from '@/lib/utils';
import { Clock, MapPin, Lightbulb, TrendingUp } from 'lucide-react';

const STORE_MAP_URL = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663663266013/Zj7QJkvxxpeXBxvUiD3Bmh/bravo-store-map-eo7hRAjfyJm5G4ZPaoVH2F.webp';

interface Zone {
  id: string;
  name: string;
  nameAz: string;
  x: number;
  y: number;
  width: number;
  height: number;
  baseTraffic: number;
  color: string;
  type: 'hot' | 'warm' | 'cold';
}

const zones: Zone[] = [
  { id: 'entrance', name: 'Entrance', nameAz: 'Giriş', x: 40, y: 86.5, width: 20, height: 11, baseTraffic: 95, color: '#E30613', type: 'hot' },
  { id: 'produce', name: 'Produce', nameAz: 'Meyvə-tərəvəz', x: 5, y: 10, width: 20, height: 35, baseTraffic: 85, color: '#10B981', type: 'hot' },
  { id: 'dairy', name: 'Dairy', nameAz: 'Süd məhsulları', x: 28, y: 5, width: 18, height: 15, baseTraffic: 78, color: '#06B6D4', type: 'hot' },
  { id: 'meat', name: 'Meat', nameAz: 'Ət bölməsi', x: 50, y: 5, width: 18, height: 15, baseTraffic: 72, color: '#E30613', type: 'warm' },
  { id: 'bakery', name: 'Bakery', nameAz: 'Çörək', x: 72, y: 5, width: 23, height: 20, baseTraffic: 68, color: '#F59E0B', type: 'warm' },
  { id: 'beverages', name: 'Beverages', nameAz: 'İçkilər', x: 75, y: 40, width: 20, height: 25, baseTraffic: 60, color: '#06B6D4', type: 'warm' },
  { id: 'snacks', name: 'Snacks', nameAz: 'Qəlyanaltı', x: 30, y: 30, width: 15, height: 20, baseTraffic: 45, color: '#8B5CF6', type: 'cold' },
  { id: 'cleaning', name: 'Cleaning', nameAz: 'Təmizlik', x: 50, y: 30, width: 15, height: 20, baseTraffic: 35, color: '#64748B', type: 'cold' },
  { id: 'personal', name: 'Personal Care', nameAz: 'Şəxsi qulluq', x: 50, y: 55, width: 20, height: 18, baseTraffic: 30, color: '#EC4899', type: 'cold' },
  { id: 'checkout', name: 'Checkout', nameAz: 'Kassa', x: 30, y: 74, width: 35, height: 11, baseTraffic: 90, color: '#E30613', type: 'hot' },
];

const hourlyMultipliers = [
  0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 1.0, 0.95, 0.85, 0.9, 1.0, 1.1
];

const recommendations = [
  { zone: 'Qəlyanaltı', action: 'Premium şokoladı B zonasına köçürün', impact: '+35% impuls alışlar', icon: TrendingUp },
  { zone: 'Təmizlik', action: 'Endirmli məhsulları ön sıraya qoyun', impact: '+22% trafik artımı', icon: MapPin },
  { zone: 'Giriş', action: 'Mövsümi məhsulları girişə yerləşdirin', impact: '+18% satış artımı', icon: Lightbulb },
  { zone: 'İçkilər', action: 'Soyuducu yanına atıştırmalıq stendi', impact: '+28% cross-sell', icon: TrendingUp },
];

export default function HeatMap() {
  const [selectedHour, setSelectedHour] = useState(12);

  const hourMultiplier = hourlyMultipliers[selectedHour - 8] || 0.5;

  const adjustedZones = useMemo(() => {
    return zones.map(z => ({
      ...z,
      traffic: Math.round(z.baseTraffic * hourMultiplier + (Math.random() * 10 - 5)),
    }));
  }, [selectedHour]);

  const getOpacity = (traffic: number) => {
    return Math.min(0.7, Math.max(0.1, traffic / 120));
  };

  return (
    <div className="space-y-5">
      {/* Time slider */}
      <GlassCard delay={0}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#06B6D4]" />
            <h3 className="font-display font-semibold text-base">Vaxt Seçimi</h3>
          </div>
          <span className="font-data text-lg font-bold text-[#06B6D4]">{selectedHour}:00</span>
        </div>
        <input
          type="range"
          min={8}
          max={21}
          value={selectedHour}
          onChange={e => setSelectedHour(parseInt(e.target.value))}
          className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-[#E30613]"
        />
        <div className="flex justify-between mt-2 text-[10px] text-muted-foreground font-data">
          <span>08:00</span>
          <span>12:00</span>
          <span>16:00</span>
          <span>20:00</span>
          <span>21:00</span>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Store map */}
        <GlassCard delay={0.1} className="lg:col-span-2">
          <h3 className="font-display font-semibold text-base mb-4">Mağaza İstilik Xəritəsi</h3>
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-50 dark:bg-[#0A0E27] border border-border/50">
            <img src={STORE_MAP_URL} alt="Store layout" className="w-full h-full object-cover opacity-60 dark:opacity-40 dark:invert-0 invert mix-blend-multiply dark:mix-blend-normal" />
            {/* Heat overlay */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {adjustedZones.map(zone => (
                <motion.g key={zone.id}>
                  <motion.rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.height}
                    rx={2}
                    fill={zone.color}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: getOpacity(zone.traffic) }}
                    transition={{ duration: 0.5 }}
                  />
                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + zone.height / 2 - 2}
                    textAnchor="middle"
                    fill="white"
                    fontSize={zone.width > 15 ? 3 : 2.5}
                    fontWeight="600"
                    className="font-display"
                  >
                    {zone.nameAz}
                  </text>
                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + zone.height / 2 + 4}
                    textAnchor="middle"
                    fill="white"
                    fontSize={2.5}
                    className="font-data"
                    opacity={0.8}
                  >
                    {zone.traffic}%
                  </text>
                </motion.g>
              ))}
            </svg>
          </div>
          {/* Legend */}
          <div className="flex items-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-[#E30613]/60" />
              <span className="text-xs text-muted-foreground">İsti zona (70%+)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-[#F59E0B]/40" />
              <span className="text-xs text-muted-foreground">Orta (40-70%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-[#64748B]/30" />
              <span className="text-xs text-muted-foreground">Soyuq zona (&lt;40%)</span>
            </div>
          </div>
        </GlassCard>

        {/* Zone details */}
        <div className="space-y-4">
          <GlassCard delay={0.15}>
            <h3 className="font-display font-semibold text-sm mb-3">Zona Sıralaması</h3>
            <div className="space-y-2">
              {adjustedZones
                .sort((a, b) => b.traffic - a.traffic)
                .map((zone, i) => (
                  <motion.div
                    key={zone.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.03 }}
                    className="flex items-center gap-2"
                  >
                    <span className="text-[10px] text-muted-foreground font-data w-4">{i + 1}</span>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: zone.color }} />
                    <span className="text-xs flex-1">{zone.nameAz}</span>
                    <div className="flex-1 h-1.5 bg-slate-200 dark:bg-white/[0.05] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: zone.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${zone.traffic}%` }}
                        transition={{ duration: 0.6, delay: 0.2 + i * 0.03 }}
                      />
                    </div>
                    <span className="font-data text-xs font-medium" style={{ color: zone.color }}>{zone.traffic}%</span>
                  </motion.div>
                ))}
            </div>
          </GlassCard>

          <GlassCard delay={0.2}>
            <div className="flex items-center gap-2 mb-3">
              <div className={cn('w-2 h-2 rounded-full', hourMultiplier > 0.8 ? 'bg-[#E30613]' : hourMultiplier > 0.5 ? 'bg-[#F59E0B]' : 'bg-[#10B981]')} />
              <span className="text-xs text-muted-foreground">Trafik intensivliyi</span>
            </div>
            <p className="text-2xl font-bold font-data" style={{ color: hourMultiplier > 0.8 ? '#E30613' : hourMultiplier > 0.5 ? '#F59E0B' : '#10B981' }}>
              {(hourMultiplier * 100).toFixed(0)}%
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {selectedHour >= 17 && selectedHour <= 20 ? 'Pik saatlar - maksimum trafik' :
               selectedHour >= 12 && selectedHour <= 14 ? 'Nahar vaxtı - orta trafik' :
               'Normal saatlar - aşağı trafik'}
            </p>
          </GlassCard>
        </div>
      </div>

      {/* Recommendations */}
      <GlassCard delay={0.25}>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
          <h3 className="font-display font-semibold text-base">Tövsiyələr</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recommendations.map((rec, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.05 }}
              className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-br from-[#F59E0B]/5 to-transparent border border-[#F59E0B]/10"
            >
              <rec.icon className="w-4 h-4 text-[#F59E0B] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground mb-1">{rec.zone}</p>
                <p className="text-sm font-medium text-foreground">{rec.action}</p>
                <p className="text-xs font-data font-bold text-[#10B981] mt-1">{rec.impact}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
