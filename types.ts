
export enum TransactionType {
  REVENUE = 'REVENUE',
  EXPENSE = 'EXPENSE',
  INVESTMENT = 'INVESTMENT'
}

export enum PaymentMethod {
  CASH_DEBIT = 'CASH_DEBIT',
  CREDIT_CARD = 'CREDIT_CARD'
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  description: string;
  paymentMethod: PaymentMethod;
}

export interface MonthlySummary {
  totalRevenue: number;
  totalExpenses: number;
  totalInvestments: number;
  creditCardTotal: number;
  balance: number;
}
