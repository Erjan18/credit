import { useEffect, useState } from 'react';
import { Save, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { CreditType, Page } from '../../types';

interface AdminRatesProps {
  onNavigate: (page: Page) => void;
}

export function AdminRates({ onNavigate }: AdminRatesProps) {
  const [creditTypes, setCreditTypes] = useState<CreditType[]>([]);
  const [edited, setEdited] = useState<Record<string, Partial<CreditType>>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('credit_types').select('*').order('created_at').then(({ data }) => {
      setCreditTypes(data ?? []);
      setLoading(false);
    });
  }, []);

  function handleChange(id: string, field: keyof CreditType, value: string | number | boolean) {
    setEdited(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  function getVal<K extends keyof CreditType>(id: string, field: K, fallback: CreditType[K]): CreditType[K] {
    return (edited[id]?.[field] as CreditType[K]) ?? fallback;
  }

  async function handleSave(id: string) {
    const changes = edited[id];
    if (!changes) return;
    setSaving(id);
    await supabase.from('credit_types').update(changes).eq('id', id);
    setCreditTypes(prev => prev.map(ct => ct.id === id ? { ...ct, ...changes } : ct));
    setEdited(prev => { const n = { ...prev }; delete n[id]; return n; });
    setSaving(null);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-center gap-4">
        <button onClick={() => onNavigate('admin')} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
          ← Панель
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Управление ставками</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Редактирование условий кредитов</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12"><div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" /></div>
      ) : (
        <div className="space-y-4">
          {creditTypes.map(ct => (
            <div key={ct.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{ct.display_name}</h3>
                <div className="flex items-center gap-2">
                  {edited[ct.id] && (
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">Изменено</span>
                  )}
                  <button
                    onClick={() => handleSave(ct.id)}
                    disabled={!edited[ct.id] || saving === ct.id}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-700 dark:disabled:text-slate-500 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    {saving === ct.id ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Сохранить
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { field: 'base_rate' as keyof CreditType, label: 'Базовая ставка (%)', step: 0.1, type: 'number' },
                  { field: 'min_amount' as keyof CreditType, label: 'Мин. сумма (сом)', step: 1000, type: 'number' },
                  { field: 'max_amount' as keyof CreditType, label: 'Макс. сумма (сом)', step: 1000, type: 'number' },
                  { field: 'min_term_months' as keyof CreditType, label: 'Мин. срок (мес)', step: 1, type: 'number' },
                  { field: 'max_term_months' as keyof CreditType, label: 'Макс. срок (мес)', step: 1, type: 'number' },
                ].map(({ field, label, step, type }) => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</label>
                    <input
                      type={type}
                      step={step}
                      value={String(getVal(ct.id, field, ct[field]))}
                      onChange={e => handleChange(ct.id, field, type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Активен</label>
                  <select
                    value={String(getVal(ct.id, 'is_active', ct.is_active))}
                    onChange={e => handleChange(ct.id, 'is_active', e.target.value === 'true')}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="true">Да</option>
                    <option value="false">Нет</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
