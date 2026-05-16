import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Brain, TrendingUp, AlertTriangle, Lightbulb, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const insights = [
  {
    category: 'Gəlir',
    icon: TrendingUp,
    color: '#10B981',
    items: [
      'Bayramqabağı kampaniyalar gəliri 34% artırıb - bu trendi davam etdirin',
      'Nizami filialı ən yüksək ATV (orta tranzaksiya dəyəri) göstərir: 47.2 ₼',
      'Kart ödənişləri nağddan 2.3x daha yüksək orta məbləğ göstərir',
    ],
  },
  {
    category: 'Risk',
    icon: AlertTriangle,
    color: '#E30613',
    items: [
      'Həftəsonu stok-out hadisələri 3x artıb - təchizat zəncirini yoxlayın',
      'Kassir #23-ün void nisbəti normadan 4x yüksəkdir - araşdırın',
      '3 ay ərzində 180 müştəri "At Risk" seqmentinə keçib',
    ],
  },
  {
    category: 'Fürsət',
    icon: Lightbulb,
    color: '#F59E0B',
    items: [
      'Çörək + süd cütlüyü 78% güvən göstərir - cross-sell kampaniyası başladın',
      'Şəxsi qulluq bölməsi soyuq zona - endirmli məhsulları ön sıraya keçirin',
      'Onlayn kanaldan gələn müştərilərin CLV-si 1.8x yüksəkdir',
    ],
  },
  {
    category: 'Proqnoz',
    icon: Brain,
    color: '#8B5CF6',
    items: [
      'Gələn həftə süd məhsulları tələbi 25% artacaq (Novruz effekti)',
      'Yay mövsümündə dondurma stoku 48 saatda tükənəcək',
      'Cümə günü 14:00-16:00 arası ət stoku kritik səviyyəyə düşəcək',
    ],
  },
];

export default function AIInsightsModal({ isOpen, onClose }: AIInsightsModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="glass-card p-6 max-w-3xl w-full max-h-[85vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-[#E30613]/20 to-[#06B6D4]/20 border border-white/10">
                  <Sparkles className="w-5 h-5 text-[#E30613]" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">AI Nəticələri</h2>
                  <p className="text-xs text-muted-foreground">Avtomatik analiz - Son yenilənmə: Bu gün 14:30</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/[0.05] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Insights */}
            <div className="space-y-5">
              {insights.map((group, gi) => (
                <motion.div
                  key={group.category}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: gi * 0.1 }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <group.icon className="w-4 h-4" style={{ color: group.color }} />
                    <h3 className="font-display font-semibold text-sm" style={{ color: group.color }}>{group.category}</h3>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: gi * 0.1 + i * 0.05 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02] border border-border/30 hover:border-border/50 transition-colors"
                      >
                        <ArrowRight className="w-3 h-3 mt-1 shrink-0" style={{ color: group.color }} />
                        <p className="text-sm text-foreground/90">{item}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-border/30 flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground">
                Bu nəticələr mock data əsasında generasiya edilib
              </p>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-[#E30613]/10 text-[#E30613] text-sm font-medium hover:bg-[#E30613]/20 transition-colors"
              >
                Bağla
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
