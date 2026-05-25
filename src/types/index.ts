export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface CreditType {
  id: string;
  name: string;
  display_name: string;
  min_amount: number;
  max_amount: number;
  min_term_months: number;
  max_term_months: number;
  base_rate: number;
  is_active: boolean;
  created_at: string;
}

export interface Bank {
  id: string;
  name: string;
  logo_letter: string;
  color: string;
  is_active: boolean;
  created_at: string;
}

export interface BankOffer {
  id: string;
  bank_id: string;
  credit_type_id: string;
  name: string;
  annual_rate: number;
  min_amount: number;
  max_amount: number;
  min_term_months: number;
  max_term_months: number;
  is_active: boolean;
  created_at: string;
  banks?: Bank;
  credit_types?: CreditType;
}

export interface Calculation {
  id: string;
  user_id: string;
  credit_type: string;
  credit_type_display: string;
  amount: number;
  term_months: number;
  annual_rate: number;
  monthly_payment: number;
  total_payment: number;
  overpayment: number;
  created_at: string;
}

export interface PaymentScheduleRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export type Page =
  | 'home'
  | 'calculator'
  | 'schedule'
  | 'history'
  | 'comparison'
  | 'profile'
  | 'auth'
  | 'admin'
  | 'admin-rates'
  | 'admin-banks'
  | 'admin-users';
