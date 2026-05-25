import { useState } from 'react';
import { Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import { generateSchedule, formatCurrency } from '../lib/calculations';
import type { CalcResult } from './Calculator';
import type { Page } from '../types';

interface PaymentSchedulePageProps {
  calcResult: CalcResult | null;
  onNavigate: (page: Page) => void;
}

export function PaymentSchedulePage({ calcResult, onNavigate }: PaymentSchedulePageProps) {
  const [showAll, setShowAll] = useState(false);

  if (!calcResult) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Calculator className="w-8 h-8 text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Нет данных для отображения</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Сначала выполните расчёт в калькуляторе</p>
        <button
          onClick={() => onNavigate('calculator')}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
        >
          Открыть калькулятор
        </button>
      </div>
    );
  }

  const schedule = generateSchedule(calcResult.amount, calcResult.annualRate, calcResult.termMonths);
  const displayRows = showAll ? schedule : schedule.slice(0, 12);

  const maxPayment = Math.max(...schedule.map(r => r.payment));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">График платежей</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {calcResult.creditTypeDisplay} · {calcResult.termMonths} месяцев · {calcResult.annualRate.toFixed(1)}% годовых
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Сумма кредита', value: formatCurrency(calcResult.amount), color: 'blue' },
          { label: 'Ежемесячный платёж', value: formatCurrency(calcResult.monthlyPayment), color: 'emerald' },
          { label: 'Общая сумма', value: formatCurrency(calcResult.totalPayment), color: 'amber' },
          { label: 'Переплата', value: formatCurrency(calcResult.overpayment), color: 'rose' },
        ].map(card => (
          <div key={card.label} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{card.label}</p>
            <p className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
          Структура платежей по месяцам
        </h3>
        <div className="overflow-x-auto">
          <div className="flex items-end gap-1 h-40 min-w-max">
            {schedule.slice(0, 60).map((row) => {
              const principalH = (row.principal / maxPayment) * 100;
              const interestH = (row.interest / maxPayment) * 100;
              return (
                <div key={row.month} className="flex flex-col items-center gap-0.5 group relative" style={{ width: '14px' }}>
                  <div
                    className="w-full bg-blue-500/40 dark:bg-blue-400/40 rounded-t-sm"
                    style={{ height: `${interestH}%` }}
                  />
                  <div
                    className="w-full bg-blue-600 dark:bg-blue-500 rounded-t-sm"
                    style={{ height: `${principalH}%` }}
                  />
                  <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                    <div>Мес. {row.month}</div>
                    <div>Долг: {formatCurrency(row.principal)}</div>
                    <div>Проценты: {formatCurrency(row.interest)}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {schedule.length > 60 && (
            <p className="text-xs text-slate-400 mt-2">Показаны первые 60 месяцев</p>
          )}
        </div>
        <div className="flex gap-4 mt-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-blue-600 dark:bg-blue-500" />
            <span className="text-slate-600 dark:text-slate-400">Основной долг</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-blue-500/40 dark:bg-blue-400/40" />
            <span className="text-slate-600 dark:text-slate-400">Проценты</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold text-slate-900 dark:text-white">Детальный график</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">№</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Платёж</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Основной долг</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Проценты</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Остаток</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {displayRows.map(row => (
                <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{row.month}</td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{formatCurrency(row.payment)}</td>
                  <td className="px-4 py-3 text-right text-blue-600 dark:text-blue-400">{formatCurrency(row.principal)}</td>
                  <td className="px-4 py-3 text-right text-amber-600 dark:text-amber-400">{formatCurrency(row.interest)}</td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{formatCurrency(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {schedule.length > 12 && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setShowAll(s => !s)}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              {showAll ? (
                <><ChevronUp className="w-4 h-4" /> Свернуть</>
              ) : (
                <><ChevronDown className="w-4 h-4" /> Показать все {schedule.length} месяцев</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
