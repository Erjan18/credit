import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { calcMonthlyPayment, calcTotalPayment, calcOverpayment, formatCurrency } from '../lib/calculations';
import type { BankOffer, CreditType } from '../types';

interface ComparisonRow extends BankOffer {
  monthlyPayment: number;
  totalPayment: number;
  overpayment: number;
}

export function ComparisonPage() {
  const [creditTypes, setCreditTypes] = useState<CreditType[]>([]);
  const [selectedType, setSelectedType] = useState<string>('consumer');
  const [amount, setAmount] = useState(500000);
  const [termMonths, setTermMonths] = useState(36);
  const [offers, setOffers] = useState<ComparisonRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('credit_types').select('*').eq('is_active', true).then(({ data }) => {
      setCreditTypes(data ?? []);
    });
  }, []);

  useEffect(() => {
    loadOffers();
  }, [selectedType, amount, termMonths]);

  async function loadOffers() {
    setLoading(true);
    const ct = creditTypes.find(c => c.name === selectedType);
    if (!ct) { setLoading(false); return; }

    const { data } = await supabase
      .from('bank_offers')
      .select('*, banks(*), credit_types(*)')
      .eq('credit_type_id', ct.id)
      .eq('is_active', true);

    const rows: ComparisonRow[] = (data ?? []).map((offer: BankOffer) => {
      const clampedAmt = Math.max(offer.min_amount, Math.min(offer.max_amount, amount));
      const clampedTerm = Math.max(offer.min_term_months, Math.min(offer.max_term_months, termMonths));
      const mp = calcMonthlyPayment(clampedAmt, offer.annual_rate, clampedTerm);
      return {
        ...offer,
        monthlyPayment: mp,
        totalPayment: calcTotalPayment(mp, clampedTerm),
        overpayment: calcOverpayment(calcTotalPayment(mp, clampedTerm), clampedAmt),
      };
    });

    rows.sort((a, b) => a.monthlyPayment - b.monthlyPayment);
    setOffers(rows);
    setLoading(false);
  }

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    red: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    orange: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
    cyan: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Сравнение кредитов</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Сравните предложения ведущих банков Кыргызстана</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Тип кредита</label>
            <div className="flex flex-wrap gap-2">
              {creditTypes.map(ct => (
                <button
                  key={ct.name}
                  onClick={() => setSelectedType(ct.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedType === ct.name
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-600'
                  }`}
                >
                  {ct.display_name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Сумма: {formatCurrency(amount)}
            </label>
            <input
              type="range"
              min={10000}
              max={10000000}
              step={10000}
              value={amount}
              onChange={e => setAmount(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>10 тыс</span><span>10 млн</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Срок: {termMonths} мес.
            </label>
            <input
              type="range"
              min={6}
              max={360}
              step={6}
              value={termMonths}
              onChange={e => setTermMonths(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>6 мес.</span><span>30 лет</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
        </div>
      ) : (
        <>
          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {offers.map((offer, idx) => (
              <div
                key={offer.id}
                className={`bg-white dark:bg-slate-800 rounded-2xl border-2 p-6 transition-all ${
                  idx === 0
                    ? 'border-emerald-400 dark:border-emerald-500 shadow-lg'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {idx === 0 && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 rounded-full text-xs font-bold mb-3">
                    Лучшее предложение
                  </div>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${colorMap[offer.banks?.color ?? 'blue']}`}>
                    {offer.banks?.logo_letter ?? 'B'}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{offer.banks?.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{offer.name}</p>
                  </div>
                </div>

                <div className="text-center mb-4">
                  <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                    {formatCurrency(offer.monthlyPayment)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">в месяц</p>
                </div>

                <div className="space-y-2 text-sm">
                  {[
                    { label: 'Ставка', value: `${offer.annual_rate.toFixed(1)}% годовых` },
                    { label: 'Переплата', value: formatCurrency(offer.overpayment) },
                    { label: 'Итого', value: formatCurrency(offer.totalPayment) },
                    { label: 'Макс. сумма', value: formatCurrency(offer.max_amount) },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between border-b border-slate-100 dark:border-slate-700 pb-2 last:border-0 last:pb-0">
                      <span className="text-slate-500 dark:text-slate-400">{row.label}</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white">Полное сравнение</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Банк</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Ставка</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Платёж/мес</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Переплата</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Итого</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {offers.map((offer, idx) => (
                    <tr key={offer.id} className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors ${idx === 0 ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${colorMap[offer.banks?.color ?? 'blue']}`}>
                            {offer.banks?.logo_letter ?? 'B'}
                          </div>
                          <span className="font-medium text-slate-900 dark:text-white">{offer.banks?.name}</span>
                          {idx === 0 && <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">лучший</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">{offer.annual_rate.toFixed(1)}%</td>
                      <td className="px-4 py-3 text-right font-bold text-blue-600 dark:text-blue-400">{formatCurrency(offer.monthlyPayment)}</td>
                      <td className="px-4 py-3 text-right text-rose-600 dark:text-rose-400">{formatCurrency(offer.overpayment)}</td>
                      <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{formatCurrency(offer.totalPayment)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
