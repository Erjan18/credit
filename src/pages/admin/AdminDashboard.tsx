import { useEffect, useState } from 'react';
import { Users, Calculator, TrendingUp, Building2, BarChart3, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatCurrency } from '../../lib/calculations';
import type { Page } from '../../types';

interface AdminDashboardProps {
  onNavigate: (page: Page) => void;
}

interface Stats {
  totalUsers: number;
  totalCalculations: number;
  totalBanks: number;
  avgLoanAmount: number;
}

interface RecentCalc {
  id: string;
  credit_type_display: string;
  amount: number;
  monthly_payment: number;
  annual_rate: number;
  created_at: string;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalCalculations: 0, totalBanks: 0, avgLoanAmount: 0 });
  const [recentCalcs, setRecentCalcs] = useState<RecentCalc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [profilesRes, calcsRes, banksRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('calculations').select('id, credit_type_display, amount, monthly_payment, annual_rate, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('banks').select('id', { count: 'exact', head: true }).eq('is_active', true),
      ]);

      const calcs = calcsRes.data ?? [];
      const avgAmount = calcs.length > 0 ? calcs.reduce((s, c) => s + c.amount, 0) / calcs.length : 0;

      setStats({
        totalUsers: profilesRes.count ?? 0,
        totalCalculations: calcs.length,
        totalBanks: banksRes.count ?? 0,
        avgLoanAmount: avgAmount,
      });
      setRecentCalcs(calcs);
      setLoading(false);
    }
    load();
  }, []);

  const statCards = [
    { label: 'Пользователей', value: stats.totalUsers, icon: Users, color: 'blue', action: () => onNavigate('admin-users') },
    { label: 'Расчётов', value: stats.totalCalculations, icon: Calculator, color: 'emerald', action: null },
    { label: 'Банков', value: stats.totalBanks, icon: Building2, color: 'amber', action: () => onNavigate('admin-banks') },
    { label: 'Ср. сумма', value: formatCurrency(stats.avgLoanAmount), icon: TrendingUp, color: 'rose', action: null },
  ];

  const colorCls: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
    emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
    amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    rose: 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Панель администратора</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Управление системой кредитного калькулятора</p>
      </div>

      {/* Admin nav */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: 'Ставки', page: 'admin-rates' as Page, icon: BarChart3 },
          { label: 'Банки', page: 'admin-banks' as Page, icon: Building2 },
          { label: 'Пользователи', page: 'admin-users' as Page, icon: Users },
          { label: 'Статистика', page: 'admin' as Page, icon: TrendingUp },
        ].map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.page}
              onClick={() => onNavigate(item.page)}
              className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map(card => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className={`bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 ${card.action ? 'cursor-pointer hover:border-blue-300 dark:hover:border-blue-700 transition-colors' : ''}`}
                  onClick={card.action ?? undefined}
                >
                  <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-3 ${colorCls[card.color]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{card.value}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{card.label}</div>
                  {card.action && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-blue-600 dark:text-blue-400">
                      Управлять <ArrowRight className="w-3 h-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Recent calculations */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white">Последние расчёты</h3>
            </div>
            {recentCalcs.length === 0 ? (
              <div className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">Расчётов ещё нет</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-700/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Тип</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Сумма</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Платёж</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Ставка</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Дата</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {recentCalcs.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{c.credit_type_display}</td>
                        <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{formatCurrency(c.amount)}</td>
                        <td className="px-4 py-3 text-right text-blue-600 dark:text-blue-400 font-semibold">{formatCurrency(c.monthly_payment)}</td>
                        <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{c.annual_rate.toFixed(1)}%</td>
                        <td className="px-4 py-3 text-right text-slate-400 text-xs">
                          {new Date(c.created_at).toLocaleDateString('ru-RU')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
