export type Role = 'VIEWER' | 'ADMIN';
export type Theme = 'light' | 'dark';
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string; // ISO string preferable
  category: string;
  type: TransactionType;
}

export interface AppState {
  transactions: Transaction[];
  role: Role;
  theme: Theme;
  
  // Actions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  editTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  setRole: (role: Role) => void;
  toggleTheme: () => void;
}
