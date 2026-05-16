import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  Users, ShoppingCart, TrendingDown, PieChart,
  AlertTriangle, MapPin, Package, UserCheck, GitBranch, ArrowLeftRight,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import type { ModuleKey } from '@/types';

interface SidebarProps {
  activeModule: ModuleKey;
  onModuleChange: (module: ModuleKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const modules: { key: ModuleKey; label: string; icon: typeof Users; shortcut: string }[] = [
  { key: 'heatmap', label: 'İstilik Xəritəsi', icon: MapPin, shortcut: 'Alt+5' },
  { key: 'clv', label: 'Müştəri Dəyəri', icon: Users, shortcut: 'Alt+1' },
  { key: 'rfm', label: 'Müştəri Seqmentləri', icon: PieChart, shortcut: 'Alt+2' },
  { key: 'cohort', label: 'Kohort Analizi', icon: GitBranch, shortcut: 'Alt+3' },
  { key: 'basket', label: 'Səbət Analizi', icon: ShoppingCart, shortcut: 'Alt+4' },
  { key: 'stockout', label: 'Stok İtkisi', icon: AlertTriangle, shortcut: 'Alt+6' },
  { key: 'elasticity', label: 'Qiymət Həssaslığı', icon: TrendingDown, shortcut: 'Alt+7' },
  { key: 'employee', label: 'İşçi Performansı', icon: UserCheck, shortcut: 'Alt+8' },
  { key: 'oos', label: 'Stok Pattern-ləri', icon: Package, shortcut: 'Alt+9' },
  { key: 'substitution', label: 'Əvəzetmə Analizi', icon: ArrowLeftRight, shortcut: '' },
];

export default function Sidebar({ activeModule, onModuleChange, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        'h-screen sticky top-0 flex flex-col border-r border-border/50 bg-sidebar z-30 transition-all duration-300',
        collapsed ? 'w-[68px]' : 'w-[240px]'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-border/50 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[#008751] flex items-center justify-center shrink-0">
          <span className="text-white font-display font-bold text-sm">B</span>
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <span className="font-display font-bold text-[15px] text-foreground">Bravo</span>
              <span className="text-[10px] text-muted-foreground block -mt-0.5 tracking-wider uppercase">Analytics</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto space-y-0.5">
        {modules.map((mod) => {
          const isActive = activeModule === mod.key;
          return (
            <button
              key={mod.key}
              onClick={() => onModuleChange(mod.key)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative',
                isActive
                  ? 'bg-[#008751]/10 text-[#008751] dark:text-[#00A563]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#008751] dark:bg-[#00A563] rounded-r-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <mod.icon className={cn('w-[18px] h-[18px] shrink-0', isActive ? 'text-[#008751] dark:text-[#00A563]' : 'text-muted-foreground group-hover:text-foreground')} />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {mod.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!collapsed && mod.shortcut && (
                <span className={cn(
                  'ml-auto text-[9px] font-mono px-1 py-0.5 rounded border',
                  isActive ? 'border-[#008751]/40 text-[#008751] dark:border-[#00A563]/40 dark:text-[#00A563]' : 'border-border text-muted-foreground/50'
                )}>
                  {mod.shortcut}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 py-3 border-t border-border/50">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors text-sm"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span>Daralt</span>}
        </button>
      </div>
    </motion.aside>
  );
}

export { modules };
