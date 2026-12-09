export type TransactionType = 'INCOME' | 'EXPENSE';

export type TransactionStatus = 'PAID' | 'PENDING';

export interface Category {
  id?: number;
  name: string;
  normalizedName: string;
  type: TransactionType;
  isEssential: boolean;
  icon: string;
  color: string;
}

export interface Transaction {
  id?: number;
  type: TransactionType;
  amount: number;
  categoryId: number;
  description: string;
  date: string;
  status: TransactionStatus;
  isUnnecessary: boolean;
  recurringTemplateId?: number;
}

export interface RecurringTemplate {
  id?: number;
  title: string;
  amount: number;
  categoryId: number;
  dayOfMonth: number;
  isActive: boolean;
}

export interface BackupData {
  version: number;
  exportedAt: string;
  categories: Category[];
  transactions: Transaction[];
  recurringTemplates: RecurringTemplate[];
}
