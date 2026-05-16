import { motion } from 'framer-motion';
import { useAnimatedNumber } from '@/hooks/useRealtimeData';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number;
  format?: 'currency' | 'number' | 'percent';
  suffix?: string;
  prefix?: string;
  icon: LucideIcon;
  trend?: number;
  color: 'red' | 'cyan' | 'green' | 'amber';
  delay?: number;
}

const colorMap = {
  red: { bg: 'bg-[#E30613]/10', text: 'text-[#E30613]', border: 'border-[#E30613]/20', glow: 'shadow-[0_0_20px_rgba(227,6,19,0.1)]' },
  cyan: { bg: 'bg-[#06B6D4]/10', text: 'text-[#06B6D4]', border: 'border-[#06B6D4]/20', glow: 'shadow-[0_0_20px_rgba(6,182,212,0.1)]' },
  green: { bg: 'bg-[#10B981]/10', text: 'text-[#10B981]', border: 'border-[#10B981]/20', glow: 'shadow-[0_0_20px_rgba(16,185,129,0.1)]' },
  amber: { bg: 'bg-[#F59E0B]/10', text: 'text-[#F59E0B]', border: 'border-[#F59E0B]/20', glow: 'shadow-[0_0_20px_rgba(245,158,11,0.1)]' },
};

export default function KPICard({ title, value, format = 'number', suffix, prefix, icon: Icon, trend, color, delay = 0 }: KPICardProps) {
  const animatedValue = useAnimatedNumber(value, 2000);
  const c = colorMap[color];

  const formatValue = (v: number) => {
    if (format === 'currency') return `${new Intl.NumberFormat('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)} ₼`;
    if (format === 'percent') return `${v.toFixed(1)}%`;
    return new Intl.NumberFormat('az-AZ').format(Math.round(v));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        'glass-card p-5 relative overflow-hidden group w-auto',
        c.glow
      )}
    >
      {/* Background gradient accent */}
      <div className={cn('absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 -translate-y-1/2 translate-x-1/2 transition-opacity group-hover:opacity-20', c.bg)} />

      <div className="flex items-start justify-between relative z-10 ">
        <div className="flex-1">
          <p className="text-[13px] text-muted-foreground font-medium tracking-wide uppercase mb-2">{title}</p>
          <div className="flex items-baseline gap-1">
            {prefix && <span className={cn('text-sm font-medium', c.text)}>{prefix}</span>}
            <span className={cn('text-2xl lg:text-3xl font-bold font-data tracking-tight', c.text)}>
              {formatValue(animatedValue)}
            </span>
            {suffix && <span className={cn('text-sm font-medium', c.text)}>{suffix}</span>}
          </div>
          {trend !== undefined && (
            <div className={cn('flex items-center gap-1 mt-2 text-xs font-medium', trend >= 0 ? 'text-[#10B981]' : 'text-[#E30613]')}>
              <span>{trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%</span>
              <span className="text-muted-foreground">dünənə nəzərən</span>
            </div>
          )}
        </div>
        <div className={cn('p-2.5 rounded-xl', c.bg, c.border, 'border')}>
          <Icon className={cn('w-5 h-5', c.text)} />
        </div>
      </div>
    </motion.div>
  );
}
