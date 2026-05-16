import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Download, Moon, Sun, Sparkles, Clock, Building2 } from 'lucide-react';
import LiveIndicator from './LiveIndicator';
import { branches } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface TopBarProps {
  onBranchChange: (branchId: string) => void;
  selectedBranch: string;
  onTimeRangeChange: (range: string) => void;
  selectedTimeRange: string;
  onThemeToggle: () => void;
  isDark: boolean;
  onAIInsights: () => void;
  alertCount: number;
}

export default function TopBar({
  onBranchChange, selectedBranch,
  onTimeRangeChange, selectedTimeRange,
  onThemeToggle, isDark,
  onAIInsights, alertCount
}: TopBarProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const timeRanges = [
    { key: 'today', label: 'Bu gün' },
    { key: 'week', label: 'Həftə' },
    { key: 'month', label: 'Ay' },
    { key: 'year', label: 'İl' },
  ];

  return (
    <motion.header
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className="h-14 border-b border-border/50 bg-sidebar/80 backdrop-blur-xl sticky top-0 z-20 flex items-center justify-between px-5"
    >
      {/* Left side */}
      <div className="flex items-center gap-4">
        <LiveIndicator />

        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          <span className="font-data text-xs">
            {time.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        <div className="h-4 w-px bg-border/50" />

        {/* Branch selector */}
        <div className="flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
          <select
            value={selectedBranch}
            onChange={(e) => onBranchChange(e.target.value)}
            className="bg-transparent text-sm font-medium text-foreground border-none outline-none cursor-pointer appearance-none pr-4"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2394a3b8\' stroke-width=\'2\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right center' }}
          >
            <option value="all" className='text-black'>Bütün filiallar</option>
            {branches.map(b => (
              <option key={b.id} value={b.id} className='text-black'>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Time range */}
        <div className="flex items-center bg-secondary/50 rounded-lg p-0.5">
          {timeRanges.map(tr => (
            <button
              key={tr.key}
              onClick={() => onTimeRangeChange(tr.key)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200',
                selectedTimeRange === tr.key
                  ? 'bg-[#008751]/15 text-[#008751] dark:bg-[#00A563]/15 dark:text-[#00A563]'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tr.label}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-border/50" />

        {/* AI Insights */}
        <button
          onClick={onAIInsights}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#008751]/10 to-[#06B6D4]/10 text-sm font-medium text-foreground hover:from-[#008751]/20 hover:to-[#06B6D4]/20 transition-all duration-200 border border-[#008751]/15"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#008751] dark:text-[#00A563]" />
          <span className="hidden lg:inline">AI</span>
        </button>

        {/* Notifications */}
        <button
          onClick={() => toast.info('Bildirişlər paneli tezliklə')}
          className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-[9px] text-white font-bold flex items-center justify-center">
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </button>

        {/* Theme toggle */}
        <button
          onClick={onThemeToggle}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Export */}
        <button
          onClick={() => toast.success('Hesabat yüklənir...')}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>
    </motion.header>
  );
}
