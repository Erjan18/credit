import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import type { Page } from '../../types';

interface LayoutProps {
  children: ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Navbar currentPage={currentPage} onNavigate={onNavigate} />
      <main className="pt-16">
        {children}
      </main>
    </div>
  );
}
