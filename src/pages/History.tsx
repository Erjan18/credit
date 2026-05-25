import { useEffect, useState } from 'react';
import { Trash2, Clock, Calculator } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../lib/calculations';
import type { Calculation, Page } from '../types';
import type { CalcResult } from './Calculator';

interface HistoryPageProps {
  onNavigate: (page: Page) => void;
  onLoadCalc: (result: CalcResult) => void;
}

export function HistoryPage({ onNavigate, onLoadCalc }: HistoryPageProps) {
  const { user } = useAuth();
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchHistory() {
    if (!user) return;
    const { data } = await supabase
      .from('calculations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setCalculations(data ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchHistory(); }, [user]);

  async function handleDelete(id: string) {
    await supabase.from('calculations').delete().eq('id', id);
    setCalculations(c => c.filter(x => x.id !== id));
  }

  function handleViewSchedule(calc: Calculation) {
    onLoadCalc({
      creditType: calc.credit_type,
      creditTypeDisplay: calc.credit_type_display,
      amount: calc.amount,
      termMonths: calc.term_months,
      annualRate: calc.annual_rate,
      monthlyPayment: calc.monthly_payment,
      totalPayment: calc.total_payment,
      overpayment: calc.overpayment,
    });
    onNavigate('schedule');
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Войдите в систему</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">История расчётов доступна после входа</p>
        <button onClick={() => onNavigate('auth')} className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors">
          Войти
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
        <p className="text-slate-500 dark:text-slate-400 mt-4">Загрузка...</p>
      </div>
    );
  }

  const typeColors: Record<string, string> = {
    consumer: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    mortgage: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    car: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    business: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">История расчётов</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{calculations.length} сохранённых расчётов</p>
        </div>
        <button
          onClick={() => onNavigate('calculator')}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
        >
          <Calculator className="w-4 h-4" /> Новый расчёт
        </button>
      </div>

      {calculations.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">История пуста</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-4">Сохраняйте расчёты в калькуляторе</p>
          <button onClick={() => onNavigate('calculator')} className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700">
            Перейти к калькулятору
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {calculations.map(calc => (
            <div
              key={calc.id}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeColors[calc.credit_type] ?? typeColors.consumer}`}>
                    {calc.credit_type_display}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(calc.created_at).toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1 text-sm">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Сумма: </span>
                    <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(calc.amount)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Платёж: </span>
                    <span className="font-semibold text-blue-600 dark:text-blue-400">{formatCurrency(calc.monthly_payment)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Срок: </span>
                    <span className="font-semibold text-slate-900 dark:text-white">{calc.term_months} мес.</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Ставка: </span>
                    <span className="font-semibold text-slate-900 dark:text-white">{calc.annual_rate.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleViewSchedule(calc)}
                  className="px-3 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                >
                  График
                </button>
                <button
                  onClick={() => handleDelete(calc.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
