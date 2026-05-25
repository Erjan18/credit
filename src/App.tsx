import { useState, useCallback } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout } from './components/Layout/Layout';
import { HomePage } from './pages/Home';
import { AuthPage } from './pages/Auth';
import { CalculatorPage } from './pages/Calculator';
import type { CalcResult } from './pages/Calculator';
import { PaymentSchedulePage } from './pages/PaymentSchedule';
import { HistoryPage } from './pages/History';
import { ComparisonPage } from './pages/Comparison';
import { ProfilePage } from './pages/Profile';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminRates } from './pages/admin/AdminRates';
import { AdminBanks } from './pages/admin/AdminBanks';
import { AdminUsers } from './pages/admin/AdminUsers';
import type { Page } from './types';

function AppInner() {
  const { loading } = useAuth();
  const [page, setPage] = useState<Page>('home');
  const [calcResult, setCalcResult] = useState<CalcResult | null>(null);

  const handleNavigate = useCallback((p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCalcResult = useCallback((result: CalcResult) => {
    setCalcResult(result);
  }, []);

  const handleLoadCalc = useCallback((result: CalcResult) => {
    setCalcResult(result);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Загрузка...</p>
        </div>
      </div>
    );
  }

  if (page === 'auth') {
    return <AuthPage onNavigate={handleNavigate} />;
  }

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'calculator':
        return <CalculatorPage onNavigate={handleNavigate} onCalcResult={handleCalcResult} />;
      case 'schedule':
        return <PaymentSchedulePage calcResult={calcResult} onNavigate={handleNavigate} />;
      case 'history':
        return <HistoryPage onNavigate={handleNavigate} onLoadCalc={handleLoadCalc} />;
      case 'comparison':
        return <ComparisonPage />;
      case 'profile':
        return <ProfilePage onNavigate={handleNavigate} />;
      case 'admin':
        return <AdminDashboard onNavigate={handleNavigate} />;
      case 'admin-rates':
        return <AdminRates onNavigate={handleNavigate} />;
      case 'admin-banks':
        return <AdminBanks onNavigate={handleNavigate} />;
      case 'admin-users':
        return <AdminUsers onNavigate={handleNavigate} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout currentPage={page} onNavigate={handleNavigate}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ThemeProvider>
  );
}
