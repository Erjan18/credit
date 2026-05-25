import { useEffect, useState } from 'react';
import { Plus, Save, Building2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Bank, BankOffer, Page } from '../../types';

interface AdminBanksProps {
  onNavigate: (page: Page) => void;
}

export function AdminBanks({ onNavigate }: AdminBanksProps) {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [offers, setOffers] = useState<BankOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOffers, setEditOffers] = useState<Record<string, Partial<BankOffer>>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [banksRes, offersRes] = await Promise.all([
        supabase.from('banks').select('*').order('name'),
        supabase.from('bank_offers').select('*, banks(name, logo_letter, color), credit_types(display_name)').eq('is_active', true).order('annual_rate'),
      ]);
      setBanks(banksRes.data ?? []);
      setOffers(offersRes.data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  function handleOfferChange(id: string, field: keyof BankOffer, value: string | number | boolean) {
    setEditOffers(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  function getOfferVal<K extends keyof BankOffer>(id: string, field: K, fallback: BankOffer[K]): BankOffer[K] {
    return (editOffers[id]?.[field] as BankOffer[K]) ?? fallback;
  }

  async function handleSaveOffer(id: string) {
    const changes = editOffers[id];
    if (!changes) return;
    setSaving(id);
    await supabase.from('bank_offers').update(changes).eq('id', id);
    setOffers(prev => prev.map(o => o.id === id ? { ...o, ...changes } : o));
    setEditOffers(prev => { const n = { ...prev }; delete n[id]; return n; });
    setSaving(null);
    setSavedId(id);
    setTimeout(() => setSavedId(null), 2000);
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
      <div className="mb-6 flex items-center gap-4">
        <button onClick={() => onNavigate('admin')} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
          ← Панель
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Управление банками</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Банки и кредитные предложения</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" /></div>
      ) : (
        <>
          {/* Banks grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
            {banks.map(bank => (
              <div key={bank.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col items-center text-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold mb-3 ${colorMap[bank.color] ?? colorMap.blue}`}>
                  {bank.logo_letter}
                </div>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">{bank.name}</p>
                <span className={`mt-1 text-xs px-2 py-0.5 rounded-full ${bank.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-500'}`}>
                  {bank.is_active ? 'Активен' : 'Неактивен'}
                </span>
              </div>
            ))}
          </div>

          {/* Offers table */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Кредитные предложения
              </h3>
              <span className="text-sm text-slate-500 dark:text-slate-400">{offers.length} предложений</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Банк</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Тип</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Ставка %</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Мин. сумма</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Макс. сумма</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {offers.map(offer => (
                    <tr key={offer.id} className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors ${savedId === offer.id ? 'bg-emerald-50 dark:bg-emerald-900/10' : ''}`}>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center ${colorMap[offer.banks?.color ?? 'blue']}`}>
                            {offer.banks?.logo_letter ?? 'B'}
                          </div>
                          {offer.banks?.name}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">{offer.credit_types?.display_name}</td>
                      <td className="px-4 py-3 text-right">
                        <input
                          type="number"
                          step={0.1}
                          value={String(getOfferVal(offer.id, 'annual_rate', offer.annual_rate))}
                          onChange={e => handleOfferChange(offer.id, 'annual_rate', parseFloat(e.target.value))}
                          className="w-20 px-2 py-1 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-right text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <input
                          type="number"
                          step={1000}
                          value={String(getOfferVal(offer.id, 'min_amount', offer.min_amount))}
                          onChange={e => handleOfferChange(offer.id, 'min_amount', parseInt(e.target.value))}
                          className="w-28 px-2 py-1 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-right text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <input
                          type="number"
                          step={1000}
                          value={String(getOfferVal(offer.id, 'max_amount', offer.max_amount))}
                          onChange={e => handleOfferChange(offer.id, 'max_amount', parseInt(e.target.value))}
                          className="w-28 px-2 py-1 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-right text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleSaveOffer(offer.id)}
                          disabled={!editOffers[offer.id] || saving === offer.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-700 dark:disabled:text-slate-500 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                          <Save className="w-3 h-3" />
                          {saving === offer.id ? '...' : savedId === offer.id ? 'Готово!' : 'Сохр.'}
                        </button>
                      </td>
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
