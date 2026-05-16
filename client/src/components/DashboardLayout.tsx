import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import SplashScreen from './SplashScreen';
import AIInsightsModal from './AIInsightsModal';
import CLVModule from '@/modules/CLVModule';
import RFMSegmentation from '@/modules/RFMSegmentation';
import CohortAnalysis from '@/modules/CohortAnalysis';
import BasketAnalysis from '@/modules/BasketAnalysis';
import HeatMap from '@/modules/HeatMap';
import StockOutCost from '@/modules/StockOutCost';
import PriceElasticity from '@/modules/PriceElasticity';
import EmployeePerf from '@/modules/EmployeePerf';
import OOSPatterns from '@/modules/OOSPatterns';
import SubstitutionAnalysis from '@/modules/SubstitutionAnalysis';
import { generateAllData, type DashboardData } from '@/data/mockDataGenerator';
import { useRealtimeData } from '@/hooks/useRealtimeData';
import { useTheme } from '@/contexts/ThemeContext';
import type { ModuleKey } from '@/types';

const moduleTitles: Record<ModuleKey, string> = {
  clv: 'Müştəri Dəyəri (CLV)',
  rfm: 'RFM Seqmentasiya',
  cohort: 'Kohort Analizi',
  basket: 'Səbət Analizi',
  heatmap: 'İstilik Xəritəsi',
  stockout: 'Stok-Out Xərcləri',
  elasticity: 'Qiymət Elastikliyi',
  employee: 'İşçi Performansı',
  oos: 'OOS Patternləri',
  substitution: 'Əvəzetmə Analizi',
};

export default function DashboardLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeModule, setActiveModule] = useState<ModuleKey>('heatmap');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('month');
  const [showAI, setShowAI] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Theme from context
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  // Generate data once
  const [data] = useState<DashboardData>(() => generateAllData());

  // Real-time simulation
  const { alerts } = useRealtimeData(data);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setShowAI(true);
      }
      if (e.key === 'Escape') {
        setShowAI(false);
      }
      // Number keys for modules
      const numMap: Record<string, ModuleKey> = {
        '1': 'clv', '2': 'rfm', '3': 'cohort', '4': 'basket',
        '5': 'heatmap', '6': 'stockout', '7': 'elasticity', '8': 'employee', '9': 'oos',
        '0': 'substitution',
      };
      if (e.altKey && numMap[e.key]) {
        e.preventDefault();
        setActiveModule(numMap[e.key]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSplashComplete = useCallback(() => setShowSplash(false), []);

  const renderModule = () => {
    const pageVariants = {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -12 },
    };

    const content = (() => {
      switch (activeModule) {
        case 'clv': return <CLVModule data={data} />;
        case 'rfm': return <RFMSegmentation data={data} />;
        case 'cohort': return <CohortAnalysis data={data} />;
        case 'basket': return <BasketAnalysis data={data} />;
        case 'heatmap': return <HeatMap />;
        case 'stockout': return <StockOutCost data={data} />;
        case 'elasticity': return <PriceElasticity data={data} />;
        case 'employee': return <EmployeePerf data={data} />;
        case 'oos': return <OOSPatterns data={data} />;
        case 'substitution': return <SubstitutionAnalysis data={data} />;
        default: return <HeatMap />;
      }
    })();

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeModule}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        >
          {content}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      </AnimatePresence>

      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar
          activeModule={activeModule}
          onModuleChange={setActiveModule}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <TopBar
            onBranchChange={setSelectedBranch}
            selectedBranch={selectedBranch}
            onTimeRangeChange={setSelectedTimeRange}
            selectedTimeRange={selectedTimeRange}
            onThemeToggle={() => toggleTheme?.()}
            isDark={isDark}
            onAIInsights={() => setShowAI(true)}
            alertCount={alerts.length}
          />

          <main className="flex-1 overflow-y-auto p-5">
            {/* Module title */}
            <motion.div
              key={activeModule + '-title'}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-5"
            >
              <h1 className="font-display text-2xl font-bold">{moduleTitles[activeModule]}</h1>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedBranch === 'all' ? 'Bütün filiallar' : selectedBranch} · {selectedTimeRange === 'today' ? 'Bu gün' : selectedTimeRange === 'week' ? 'Bu həftə' : selectedTimeRange === 'month' ? 'Bu ay' : 'Bu il'}
              </p>
            </motion.div>

            {renderModule()}
          </main>
        </div>
      </div>

      <AIInsightsModal isOpen={showAI} onClose={() => setShowAI(false)} />
    </>
  );
}
