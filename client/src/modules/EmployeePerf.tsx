import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import GlassCard from '@/components/GlassCard';
import { type DashboardData } from '@/data/mockDataGenerator';
import { cn } from '@/lib/utils';
import { Trophy, AlertTriangle, GraduationCap, Calculator, Star } from 'lucide-react';

const COLORS = ['#E30613', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6'];

export default function EmployeePerf({ data }: { data: DashboardData }) {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [bonusMultiplier, setBonusMultiplier] = useState(500);

  const cashiers = useMemo(() =>
    data.employees.filter(e => e.role === 'Cashier').sort((a, b) => b.salesPerHour - a.salesPerHour),
  [data]);

  const top10 = cashiers.slice(0, 10);

  // Anomalies
  const anomalies = useMemo(() =>
    data.employees.filter(e => e.voidRate > 3.0).map(e => ({
      ...e,
      branchName: data.branches.find(b => b.id === e.branch)?.name || e.branch,
    })),
  [data]);

  // Radar data for selected employee
  const radarData = useMemo(() => {
    const emp = selectedEmployee ? data.employees.find(e => e.id === selectedEmployee) : top10[0];
    if (!emp) return [];
    return [
      { metric: 'Sürət', value: (emp.scanSpeed / 35) * 100, fullMark: 100 },
      { metric: 'Dəqiqlik', value: emp.accuracy, fullMark: 100 },
      { metric: 'Reytinq', value: (emp.customerRating / 5) * 100, fullMark: 100 },
      { metric: 'Satış/saat', value: (emp.salesPerHour / 25) * 100, fullMark: 100 },
      { metric: 'Void aşağı', value: Math.max(0, 100 - emp.voidRate * 25), fullMark: 100 },
    ];
  }, [selectedEmployee, data, top10]);

  const selectedEmp = selectedEmployee ? data.employees.find(e => e.id === selectedEmployee) : top10[0];

  // Training recommendations
  const trainingRecs = [
    { employee: cashiers[cashiers.length - 1]?.name, area: 'Skan sürəti', priority: 'Yüksək' },
    { employee: anomalies[0]?.name || 'N/A', area: 'Void azaltma', priority: 'Kritik' },
    { employee: cashiers[cashiers.length - 2]?.name, area: 'Müştəri xidməti', priority: 'Orta' },
    { employee: cashiers[cashiers.length - 3]?.name, area: 'Ümumi performans', priority: 'Orta' },
  ];

  return (
    <div className="space-y-5">
      {/* Leaderboard */}
      <GlassCard delay={0}>
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-4 h-4 text-[#F59E0B]" />
          <h3 className="font-display font-semibold text-base">Kassir Liderlik Cədvəli</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-border/50">
                <th className="text-left py-2 px-3 font-medium">#</th>
                <th className="text-left py-2 px-3 font-medium">Ad</th>
                <th className="text-left py-2 px-3 font-medium">Filial</th>
                <th className="text-right py-2 px-3 font-medium">Sürət</th>
                <th className="text-right py-2 px-3 font-medium">Dəqiqlik</th>
                <th className="text-right py-2 px-3 font-medium">Reytinq</th>
                <th className="text-right py-2 px-3 font-medium">Satış/saat</th>
                <th className="text-right py-2 px-3 font-medium">Void %</th>
              </tr>
            </thead>
            <tbody>
              {top10.map((emp, i) => {
                const branch = data.branches.find(b => b.id === emp.branch);
                return (
                  <motion.tr
                    key={emp.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={cn(
                      'border-b border-border/30 cursor-pointer transition-colors',
                      selectedEmployee === emp.id ? 'bg-[#06B6D4]/5' : 'hover:bg-white/[0.02]'
                    )}
                    onClick={() => setSelectedEmployee(emp.id)}
                  >
                    <td className="py-2.5 px-3">
                      {i < 3 ? (
                        <span className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold',
                          i === 0 ? 'bg-[#F59E0B]/20 text-[#F59E0B]' :
                          i === 1 ? 'bg-[#94a3b8]/20 text-[#94a3b8]' :
                          'bg-[#CD7F32]/20 text-[#CD7F32]'
                        )}>
                          {i + 1}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground font-data">{i + 1}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-medium">{emp.name}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#06B6D4]/10 text-[#06B6D4]">
                        {branch?.name}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-data">{emp.scanSpeed.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-right font-data text-[#10B981]">{emp.accuracy.toFixed(1)}%</td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Star className="w-3 h-3 text-[#F59E0B]" />
                        <span className="font-data">{emp.customerRating}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-data font-bold text-[#06B6D4]">{emp.salesPerHour.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-right">
                      <span className={cn('font-data', emp.voidRate > 3 ? 'text-[#E30613] font-bold' : 'text-muted-foreground')}>
                        {emp.voidRate.toFixed(1)}%
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Radar chart */}
        <GlassCard delay={0.1}>
          <h3 className="font-display font-semibold text-base mb-2">
            Performans Kartı {selectedEmp && `- ${selectedEmp.name}`}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <PolarRadiusAxis tick={false} domain={[0, 100]} />
                <Radar dataKey="value" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Anomaly detection */}
        <GlassCard delay={0.15}>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-[#E30613]" />
            <h3 className="font-display font-semibold text-base">Anomaliya Aşkarlanması</h3>
          </div>
          <div className="space-y-3">
            {anomalies.length > 0 ? anomalies.slice(0, 5).map((emp, i) => (
              <motion.div
                key={emp.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-[#E30613]/5 border border-[#E30613]/10"
              >
                <AlertTriangle className="w-4 h-4 text-[#E30613] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">{emp.name} - {emp.branchName}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Void nisbəti: <span className="font-data font-bold text-[#E30613]">{emp.voidRate.toFixed(1)}%</span> (normal: &lt;3%)
                  </p>
                  <p className="text-xs text-[#F59E0B] mt-1">Qeyri-adi void pattern aşkarlandı</p>
                </div>
              </motion.div>
            )) : (
              <p className="text-sm text-muted-foreground p-4 text-center">Anomaliya aşkarlanmadı</p>
            )}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Training recommendations */}
        <GlassCard delay={0.2}>
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="w-4 h-4 text-[#8B5CF6]" />
            <h3 className="font-display font-semibold text-base">Təlim Tövsiyələri</h3>
          </div>
          <div className="space-y-2">
            {trainingRecs.map((rec, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 + i * 0.04 }}
                className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-border/30"
              >
                <div>
                  <p className="text-sm font-medium">{rec.employee}</p>
                  <p className="text-xs text-muted-foreground">{rec.area}</p>
                </div>
                <span className={cn(
                  'px-2 py-0.5 rounded-full text-[10px] font-medium',
                  rec.priority === 'Kritik' ? 'bg-[#E30613]/10 text-[#E30613]' :
                  rec.priority === 'Yüksək' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' :
                  'bg-[#06B6D4]/10 text-[#06B6D4]'
                )}>
                  {rec.priority}
                </span>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Bonus calculator */}
        <GlassCard delay={0.25}>
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="w-4 h-4 text-[#10B981]" />
            <h3 className="font-display font-semibold text-base">Bonus Kalkulyator</h3>
          </div>
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-xs text-muted-foreground">Bonus bazası</span>
              <span className="font-data text-sm font-bold text-[#10B981]">{bonusMultiplier} ₼</span>
            </div>
            <input
              type="range"
              min={100}
              max={1000}
              step={50}
              value={bonusMultiplier}
              onChange={e => setBonusMultiplier(parseInt(e.target.value))}
              className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-[#10B981]"
            />
          </div>
          <div className="space-y-2">
            {top10.slice(0, 5).map((emp, i) => {
              const score = (emp.salesPerHour / 25 * 0.4 + emp.accuracy / 100 * 0.3 + emp.customerRating / 5 * 0.3);
              const bonus = Math.round(bonusMultiplier * score);
              return (
                <div key={emp.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/[0.02]">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground font-data">{i + 1}</span>
                    <span className="text-sm">{emp.name}</span>
                  </div>
                  <span className="font-data text-sm font-bold text-[#10B981]">{bonus} ₼</span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
