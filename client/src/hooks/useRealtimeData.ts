import { useState, useEffect, useCallback, useRef } from 'react';
import { generateLiveTransaction, generateAlert, type Transaction, type DashboardData } from '@/data/mockDataGenerator';

interface RealtimeState {
  liveTransactions: Transaction[];
  alerts: { message: string; type: 'warning' | 'success' | 'info'; time: string; id: number }[];
  todayRevenue: number;
  liveCustomers: number;
  transactionsPerMinute: number[];
  lastUpdated: Date;
}

export function useRealtimeData(data: DashboardData) {
  const counterRef = useRef(0);

  const [state, setState] = useState<RealtimeState>({
    liveTransactions: [],
    alerts: [],
    todayRevenue: 47832.50,
    liveCustomers: 342,
    transactionsPerMinute: Array.from({ length: 30 }, () => Math.floor(Math.random() * 15) + 5),
    lastUpdated: new Date(),
  });

  const addTransaction = useCallback(() => {
    const tx = generateLiveTransaction(data);
    setState(prev => ({
      ...prev,
      liveTransactions: [tx, ...prev.liveTransactions].slice(0, 20),
      todayRevenue: prev.todayRevenue + tx.total,
      liveCustomers: prev.liveCustomers + (Math.random() > 0.6 ? 1 : -1),
      transactionsPerMinute: [...prev.transactionsPerMinute.slice(1), Math.floor(Math.random() * 15) + 5],
      lastUpdated: new Date(),
    }));
  }, [data]);

  const addAlert = useCallback(() => {
    const alert = generateAlert(data);
    counterRef.current += 1;
    setState(prev => ({
      ...prev,
      alerts: [{ ...alert, id: counterRef.current }, ...prev.alerts].slice(0, 15),
    }));
  }, [data]);

  useEffect(() => {
    // Initial transactions
    for (let i = 0; i < 5; i++) {
      const tx = generateLiveTransaction(data);
      setState(prev => ({
        ...prev,
        liveTransactions: [...prev.liveTransactions, tx],
      }));
    }
    // Initial alerts
    for (let i = 0; i < 3; i++) {
      const alert = generateAlert(data);
      counterRef.current += 1;
      setState(prev => ({
        ...prev,
        alerts: [...prev.alerts, { ...alert, id: counterRef.current }],
      }));
    }

    const txInterval = setInterval(addTransaction, 2500);
    const alertInterval = setInterval(addAlert, 5000);

    return () => {
      clearInterval(txInterval);
      clearInterval(alertInterval);
    };
  }, []);

  return state;
}

export function useAnimatedNumber(target: number, duration = 1500) {
  const [current, setCurrent] = useState(0);
  const startRef = useRef(0);
  const startTimeRef = useRef(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    startRef.current = current;
    startTimeRef.current = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(startRef.current + (target - startRef.current) * eased);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return current;
}
