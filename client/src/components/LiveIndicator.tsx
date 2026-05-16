import { cn } from '@/lib/utils';

interface LiveIndicatorProps {
  className?: string;
  label?: string;
  size?: 'sm' | 'md';
}

export default function LiveIndicator({ className, label = 'CANLI', size = 'sm' }: LiveIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="relative">
        <div className={cn(
          'rounded-full bg-[#E30613]',
          size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'
        )} />
        <div className={cn(
          'absolute inset-0 rounded-full bg-[#E30613] pulse-ring',
          size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'
        )} />
      </div>
      <span className={cn(
        'font-semibold tracking-wider text-[#E30613]',
        size === 'sm' ? 'text-[10px]' : 'text-xs'
      )}>
        {label}
      </span>
    </div>
  );
}
