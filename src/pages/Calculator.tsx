import { useState, useEffect, useCallback } from 'react';
import { Save, ChevronRight, Info, Banknote, Home as HomeIcon, Car, Briefcase } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { calcMonthlyPayment, calcTotalPayment, calcOverpayment, formatCurrency } from '../lib/calculations';
import type { Page } from '../types';

interface CalculatorPageProps {
  onNavigate: (page: Page) => void;
  onCalcResult: (result: CalcResult) => void;
}

export interface CalcResult {
  creditType: string;
  creditTypeDisplay: string;
  amount: number;
  termMonths: number;
  annualRate: number;
  monthlyPayment: number;
  totalPayment: number;
  overpayment: number;
}

const creditTypes = [
  { name: 'consumer', label: 'Потребительский', icon: Banknote, minAmount: 10000, maxAmount: 3000000, minTerm: 6, maxTerm: 84, baseRate: 21.0 },
  { name: 'mortgage', label: 'Ипотека', icon: HomeIcon, minAmount: 500000, maxAmount: 30000000, minTerm: 60, maxTerm: 360, baseRate: 14.5 },
  { name: 'car', label: 'Автокредит', icon: Car, minAmount: 100000, maxAmount: 5000000, minTerm: 12, maxTerm: 84, baseRate: 17.0 },
  { name: 'business', label: 'Бизнес-кредит', icon: Briefcase, minAmount: 100000, maxAmount: 50000000, minTerm: 12, maxTerm: 120, baseRate: 22.0 },
];

function Slider({ min, max, value, onChange, step = 1 }: { min: number; max: number; value: number; onChange: (v: number) => void; step?: number }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="relative">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, #2563eb ${pct}%, #e2e8f0 ${pct}%)`,
        }}
      />
    </div>
  );
}

export function CalculatorPage({ onNavigate, onCalcResult }: CalculatorPageProps) {
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState(creditTypes[0]);
  const [amount, setAmount] = useState(500000);
  const [termMonths, setTermMonths] = useState(36);
  const [annualRate, setAnnualRate] = useState(21.0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const monthlyPayment = calcMonthlyPayment(amount, annualRate, termMonths);
  const totalPayment = calcTotalPayment(monthlyPayment, termMonths);
  const overpayment = calcOverpayment(totalPayment, amount);
  const overpaymentPct = ((overpayment / amount) * 100).toFixed(1);

  useEffect(() => {
    setAmount(selectedType.minAmount * 5);
    setTermMonths(Math.min(36, selectedType.maxTerm));
    setAnnualRate(selectedType.baseRate);
  }, [selectedType]);

  const result: CalcResult = {
    creditType: selectedType.name,
    creditTypeDisplay: selectedType.label,
    amount,
    termMonths,
    annualRate,
    monthlyPayment,
    totalPayment,
    overpayment,
  };

  const handleViewSchedule = useCallback(() => {
    onCalcResult(result);
    onNavigate('schedule');
  }, [result, onCalcResult, onNavigate]);

  async function handleSave() {
    if (!user) { onNavigate('auth'); return; }
    setSaving(true);
    await supabase.from('calculations').insert({
      user_id: user.id,
      credit_type: result.creditType,
      credit_type_display: result.creditTypeDisplay,
      amount: result.amount,
      term_months: result.termMonths,
      annual_rate: result.annualRate,
      monthly_payment: result.monthlyPayment,
      total_payment: result.totalPayment,
      overpayment: result.overpayment,
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const amountOptions = [100000, 300000, 500000, 1000000, 2000000, 5000000].filter(
    a => a >= selectedType.minAmount && a <= selectedType.maxAmount
  );
  const termOptions = [6, 12, 24, 36, 60, 84, 120, 180, 240, 360].filter(
    t => t >= selectedType.minTerm && t <= selectedType.maxTerm
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Кредитный калькулятор</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Рассчитайте ежемесячный платёж по кредиту</p>
      </div>

      {/* Credit type selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {creditTypes.map(ct => {
          const Icon = ct.icon;
          const active = selectedType.name === ct.name;
          return (
            <button
              key={ct.name}
              onClick={() => setSelectedType(ct)}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                active
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-400'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
              }`}
            >
              <Icon className={`w-6 h-6 ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`} />
              <span className={`text-xs font-semibold text-center ${active ? 'text-blue-700 dark:text-blue-300' : 'text-slate-600 dark:text-slate-300'}`}>
                {ct.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-3 space-y-6">
          {/* Amount */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Сумма кредита
            </label>
            <div className="flex items-center gap-3 mb-4">
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(Math.max(selectedType.minAmount, Math.min(selectedType.maxAmount, Number(e.target.value))))}
                className="flex-1 text-2xl font-bold bg-transparent text-slate-900 dark:text-white outline-none"
              />
              <span className="text-slate-400 font-medium">сом</span>
            </div>
            <Slider
              min={selectedType.minAmount}
              max={selectedType.maxAmount}
              value={amount}
              onChange={setAmount}
              step={10000}
            />
            <div className="flex justify-between text-xs text-slate-400 mt-2">
              <span>{formatCurrency(selectedType.minAmount)}</span>
              <span>{formatCurrency(selectedType.maxAmount)}</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {amountOptions.map(opt => (
                <button
                  key={opt}
                  onClick={() => setAmount(opt)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    amount === opt
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-blue-900/30'
                  }`}
                >
                  {opt >= 1000000 ? `${opt / 1000000} млн` : `${opt / 1000} тыс`}
                </button>
              ))}
            </div>
          </div>

          {/* Term */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Срок кредита
            </label>
            <div className="flex items-center gap-3 mb-4">
              <input
                type="number"
                value={termMonths}
                onChange={e => setTermMonths(Math.max(selectedType.minTerm, Math.min(selectedType.maxTerm, Number(e.target.value))))}
                className="flex-1 text-2xl font-bold bg-transparent text-slate-900 dark:text-white outline-none"
              />
              <span className="text-slate-400 font-medium">мес.</span>
            </div>
            <Slider
              min={selectedType.minTerm}
              max={selectedType.maxTerm}
              value={termMonths}
              onChange={setTermMonths}
              step={1}
            />
            <div className="flex justify-between text-xs text-slate-400 mt-2">
              <span>{selectedType.minTerm} мес.</span>
              <span>{selectedType.maxTerm} мес.</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {termOptions.map(opt => (
                <button
                  key={opt}
                  onClick={() => setTermMonths(opt)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    termMonths === opt
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-blue-900/30'
                  }`}
                >
                  {opt >= 12 ? `${opt / 12} л.` : `${opt} мес.`}
                </button>
              ))}
            </div>
          </div>

          {/* Rate */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              Процентная ставка (годовых)
              <Info className="w-3.5 h-3.5 text-slate-400" />
            </label>
            <div className="flex items-center gap-3 mb-4">
              <input
                type="number"
                value={annualRate}
                step={0.1}
                onChange={e => setAnnualRate(Math.max(1, Math.min(60, Number(e.target.value))))}
                className="flex-1 text-2xl font-bold bg-transparent text-slate-900 dark:text-white outline-none"
              />
              <span className="text-slate-400 font-medium">%</span>
            </div>
            <Slider min={1} max={60} value={annualRate} onChange={setAnnualRate} step={0.1} />
            <div className="flex justify-between text-xs text-slate-400 mt-2">
              <span>1%</span>
              <span>60%</span>
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="lg:col-span-2">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white sticky top-24">
            <h2 className="text-sm font-semibold text-blue-200 uppercase tracking-wide mb-6">Результат расчёта</h2>

            <div className="text-center mb-6">
              <p className="text-blue-200 text-sm mb-1">Ежемесячный платёж</p>
              <p className="text-4xl font-extrabold">
                {formatCurrency(monthlyPayment)}
              </p>
            </div>

            <div className="space-y-3 mb-6">
              {[
                { label: 'Сумма кредита', value: formatCurrency(amount) },
                { label: 'Срок', value: `${termMonths} мес.` },
                { label: 'Ставка', value: `${annualRate.toFixed(1)}% годовых` },
                { label: 'Общая сумма выплат', value: formatCurrency(totalPayment) },
                { label: 'Переплата', value: `${formatCurrency(overpayment)} (${overpaymentPct}%)` },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between text-sm border-b border-blue-500/30 pb-2 last:border-0 last:pb-0">
                  <span className="text-blue-200">{row.label}</span>
                  <span className="font-semibold">{row.value}</span>
                </div>
              ))}
            </div>

            {/* Donut visual */}
            <div className="relative flex items-center justify-center my-4">
              <svg viewBox="0 0 100 100" className="w-32 h-32 -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="12" />
                <circle
                  cx="50" cy="50" r="38" fill="none"
                  stroke="rgba(255,255,255,0.7)"
                  strokeWidth="12"
                  strokeDasharray={`${(amount / totalPayment) * 238.76} 238.76`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-xs text-blue-200">Основной</div>
                <div className="text-sm font-bold">{((amount / totalPayment) * 100).toFixed(0)}%</div>
              </div>
            </div>
            <div className="flex justify-around text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-white/70" />
                <span>Основной долг</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span>Переплата</span>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <button
                onClick={handleViewSchedule}
                className="w-full flex items-center justify-center gap-2 py-3 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-all"
              >
                График платежей <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleSave}
                disabled={saving || saved}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-500/30 hover:bg-blue-500/40 border border-white/20 text-white font-semibold rounded-xl transition-all disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {saved ? 'Сохранено!' : saving ? 'Сохранение...' : user ? 'Сохранить расчёт' : 'Войдите для сохранения'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
