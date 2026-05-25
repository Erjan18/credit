import { ArrowRight, Calculator, TrendingUp, Shield, Clock, ChevronRight, Banknote, Home as HomeIcon, Car, Briefcase } from 'lucide-react';
import type { Page } from '../types';

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

const loanTypes = [
  {
    icon: Banknote,
    title: 'Потребительский',
    rate: 'от 19.5%',
    term: 'до 84 месяцев',
    amount: 'до 3 000 000 сом',
    color: 'blue',
    type: 'consumer' as const,
  },
  {
    icon: HomeIcon,
    title: 'Ипотека',
    rate: 'от 13.5%',
    term: 'до 30 лет',
    amount: 'до 30 000 000 сом',
    color: 'emerald',
    type: 'mortgage' as const,
  },
  {
    icon: Car,
    title: 'Автокредит',
    rate: 'от 16.0%',
    term: 'до 84 месяцев',
    amount: 'до 5 000 000 сом',
    color: 'amber',
    type: 'car' as const,
  },
  {
    icon: Briefcase,
    title: 'Бизнес-кредит',
    rate: 'от 20.0%',
    term: 'до 10 лет',
    amount: 'до 50 000 000 сом',
    color: 'rose',
    type: 'business' as const,
  },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
  rose: 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400',
};

const borderMap: Record<string, string> = {
  blue: 'hover:border-blue-300 dark:hover:border-blue-700',
  emerald: 'hover:border-emerald-300 dark:hover:border-emerald-700',
  amber: 'hover:border-amber-300 dark:hover:border-amber-700',
  rose: 'hover:border-rose-300 dark:hover:border-rose-700',
};

const features = [
  { icon: Calculator, title: 'Точный расчёт', desc: 'Аннуитетные платежи с детальным графиком' },
  { icon: TrendingUp, title: 'Сравнение банков', desc: 'Сравните предложения 5 ведущих банков КР' },
  { icon: Shield, title: 'Безопасность', desc: 'Ваши данные защищены и хранятся надёжно' },
  { icon: Clock, title: 'История расчётов', desc: 'Сохраняйте и просматривайте прошлые расчёты' },
];

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-[88vh] flex items-center bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 dark:from-slate-900 dark:via-blue-950 dark:to-slate-900 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white/90 text-sm mb-8">
            <TrendingUp className="w-4 h-4" />
            Калькулятор кредитов Кыргызстана
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
            Рассчитайте кредит
            <span className="block text-blue-200">за 30 секунд</span>
          </h1>

          <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-10">
            Точный расчёт ежемесячных платежей, графика погашения и переплаты по кредитам
            ведущих банков Кыргызстана. Валюта — сом (KGS).
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <Calculator className="w-5 h-5" />
              Рассчитать кредит
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => onNavigate('comparison')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
            >
              Сравнить банки
            </button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { val: '5', label: 'банков-партнёров' },
              { val: '4', label: 'вида кредитов' },
              { val: '100%', label: 'бесплатно' },
              { val: '< 1 мин', label: 'время расчёта' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-5 border border-white/10">
                <div className="text-2xl font-bold text-white">{s.val}</div>
                <div className="text-xs text-blue-200 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Loan Types */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Виды кредитов</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-3">
              Выберите тип кредита и рассчитайте платежи мгновенно
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loanTypes.map(loan => {
              const Icon = loan.icon;
              return (
                <button
                  key={loan.type}
                  onClick={() => onNavigate('calculator')}
                  className={`group text-left bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 transition-all hover:-translate-y-1 hover:shadow-lg ${borderMap[loan.color]}`}
                >
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 ${colorMap[loan.color]}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white mb-3">{loan.title}</h3>
                  <div className="space-y-1 text-sm text-slate-500 dark:text-slate-400">
                    <p className="font-semibold text-slate-700 dark:text-slate-200">{loan.rate}</p>
                    <p>{loan.term}</p>
                    <p>{loan.amount}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:gap-2 transition-all">
                    Рассчитать <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Возможности</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-3">Всё что нужно для принятия решения</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(f => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-3xl p-12 text-white">
            <h2 className="text-3xl font-bold mb-4">Готовы рассчитать кредит?</h2>
            <p className="text-blue-100 mb-8 max-w-md mx-auto">
              Используйте наш калькулятор бесплатно. Зарегистрируйтесь, чтобы сохранять расчёты.
            </p>
            <button
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-all shadow-lg"
            >
              Открыть калькулятор <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <div className="flex items-center justify-center gap-2 text-white font-semibold mb-3">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            КредитCalc
          </div>
          <p>Кредитный калькулятор для банков Кыргызстана. Валюта: сом (KGS).</p>
          <p className="mt-2 text-xs">© 2024 КредитCalc. Все расчёты носят информационный характер.</p>
        </div>
      </footer>
    </div>
  );
}
