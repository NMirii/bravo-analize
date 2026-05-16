import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

const SPLASH_LOGO_URL = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663663266013/Zj7QJkvxxpeXBxvUiD3Bmh/bravo-splash-logo-da6TFczn8D6tzTHQNwAFfx.webp';

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 400);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 200);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #0A1A12 0%, #0F2018 50%, #0A1A12 100%)' }}
    >
      {/* Grid dots background */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }} />

      {/* Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="relative mb-8"
      >
        <img src={SPLASH_LOGO_URL} alt="Bravo" className="w-24 h-24 rounded-2xl shadow-2xl" />
        <div className="absolute inset-0 rounded-1xl ring-1 ring-white/10" />
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="font-display text-3xl font-bold text-white mb-2"
      >
        Bravo <span className="text-[#008751]">Analytics</span>
      </motion.h1>

      <motion.p
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="text-sm text-white/50 mb-10"
      >
        Retail Intelligence Platform
      </motion.p>

      {/* Progress bar */}
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: 200, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.3 }}
        className="h-1 bg-white/10 rounded-full overflow-hidden"
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(progress, 100)}%`,
            background: 'linear-gradient(90deg, #008751, #06B6D4)',
          }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-[10px] text-white/30 mt-4 font-data"
      >
        Məlumatlar yüklənir...
      </motion.p>
    </motion.div>
  );
}
