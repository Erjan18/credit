import { useState, FormEvent, useEffect } from 'react';
import { User, Mail, Phone, Save, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import type { Page } from '../types';

interface ProfilePageProps {
  onNavigate: (page: Page) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // Sync form fields when profile loads
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? '');
      setPhone(profile.phone ?? '');
    }
  }, [profile]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="text-slate-500 dark:text-slate-400 mb-4">Вы не авторизованы</p>
        <button
          onClick={() => onNavigate('auth')}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl"
        >
          Войти
        </button>
      </div>
    );
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    if (profile) {
      await supabase
        .from('profiles')
        .update({ full_name: fullName, phone })
        .eq('id', user!.id);
    } else {
      await supabase
        .from('profiles')
        .upsert({ id: user!.id, full_name: fullName, phone, role: 'user' });
    }

    await refreshProfile();
    setSaving(false);
    setSavedMsg('Профиль обновлён!');
    setTimeout(() => setSavedMsg(''), 3000);
  }

  async function handleSignOut() {
    await signOut();
    onNavigate('home');
  }

  const displayName = fullName || profile?.full_name || user.email?.split('@')[0] || 'Пользователь';
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const role = profile?.role ?? 'user';
  const createdAt = profile?.created_at ?? user.created_at;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Профиль</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Управление учётными данными</p>
      </div>

      {/* Profile header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold flex-shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold truncate">{displayName}</h2>
          <p className="text-blue-200 text-sm truncate">{user.email}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <Shield className="w-3.5 h-3.5 text-blue-300" />
            <span className="text-xs text-blue-200">
              {role === 'admin' ? 'Администратор' : 'Пользователь'}
            </span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Личные данные
        </h3>

        {savedMsg && (
          <div className="mb-4 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-700 dark:text-emerald-400 text-sm">
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Полное имя
            </label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Введите имя"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Mail className="w-4 h-4 inline mr-1 text-slate-400" />Email
            </label>
            <input
              type="email"
              value={user.email ?? ''}
              disabled
              className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-500 dark:text-slate-400 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Phone className="w-4 h-4 inline mr-1 text-slate-400" />Телефон
            </label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+996 XXX XXX XXX"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>

      {/* Stats */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Статистика</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Аккаунт создан</p>
            <p className="font-semibold text-slate-900 dark:text-white text-sm">
              {createdAt
                ? new Date(createdAt).toLocaleDateString('ru-RU', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })
                : '—'}
            </p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Роль</p>
            <p className="font-semibold text-slate-900 dark:text-white text-sm">
              {role === 'admin' ? 'Администратор' : 'Пользователь'}
            </p>
          </div>
        </div>
      </div>

      {/* Sign out */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-red-200 dark:border-red-900 p-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Выход из аккаунта</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Вы будете перенаправлены на главную страницу.
        </p>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 rounded-xl text-sm font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Выйти из системы
        </button>
      </div>
    </div>
  );
}
