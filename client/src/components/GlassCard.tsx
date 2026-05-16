import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hover?: boolean;
  glow?: 'red' | 'cyan' | 'green' | 'amber' | 'none';
  onClick?: () => void;
}

export default function GlassCard({ children, className, delay = 0, hover = true, glow = 'none', onClick }: GlassCardProps) {
  const glowClass = {
    red: 'hover:glow-red',
    cyan: 'hover:glow-cyan',
    green: 'hover:glow-green',
    amber: 'hover:glow-amber',
    none: '',
  }[glow];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        'glass-card p-5',
        hover && 'cursor-default',
        glowClass,
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
