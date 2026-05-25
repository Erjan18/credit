import type { PaymentScheduleRow } from '../types';

export function calcMonthlyPayment(amount: number, annualRate: number, termMonths: number): number {
  if (annualRate === 0) return amount / termMonths;
  const r = annualRate / 100 / 12;
  const pow = Math.pow(1 + r, termMonths);
  return (amount * r * pow) / (pow - 1);
}

export function calcTotalPayment(monthlyPayment: number, termMonths: number): number {
  return monthlyPayment * termMonths;
}

export function calcOverpayment(totalPayment: number, amount: number): number {
  return totalPayment - amount;
}

export function generateSchedule(
  amount: number,
  annualRate: number,
  termMonths: number
): PaymentScheduleRow[] {
  const r = annualRate / 100 / 12;
  const monthlyPayment = calcMonthlyPayment(amount, annualRate, termMonths);
  const rows: PaymentScheduleRow[] = [];
  let balance = amount;

  for (let month = 1; month <= termMonths; month++) {
    const interest = balance * r;
    const principal = monthlyPayment - interest;
    balance = Math.max(0, balance - principal);

    rows.push({
      month,
      payment: monthlyPayment,
      principal,
      interest,
      balance,
    });
  }

  return rows;
}

export function formatCurrency(amount: number): string {
  return (
    new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(amount)) +
    ' сом'
  );
}

export function formatPercent(rate: number): string {
  return rate.toFixed(1) + '%';
}
