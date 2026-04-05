import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { AppState, Transaction } from '../types';
import { subDays, formatISO } from 'date-fns';

// Generate some realistic dummy data
const generateDummyData = (): Transaction[] => {
  const today = new Date();
  
  return [
    { id: uuidv4(), title: 'Monthly Salary', amount: 5000, date: formatISO(subDays(today, 2)), category: 'Salary', type: 'income' },
    { id: uuidv4(), title: 'Apartment Rent', amount: 1500, date: formatISO(subDays(today, 5)), category: 'Rent', type: 'expense' },
    { id: uuidv4(), title: 'Grocery Shopping', amount: 120.50, date: formatISO(subDays(today, 10)), category: 'Groceries', type: 'expense' },
    { id: uuidv4(), title: 'Internet Bill', amount: 60, date: formatISO(subDays(today, 15)), category: 'Utilities', type: 'expense' },
    { id: uuidv4(), title: 'Movie Tickets', amount: 35, date: formatISO(subDays(today, 20)), category: 'Entertainment', type: 'expense' },
    { id: uuidv4(), title: 'Freelance Project', amount: 800, date: formatISO(subDays(today, 25)), category: 'Freelance', type: 'income' },
  ];
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      transactions: generateDummyData(),
      role: 'VIEWER',
      theme: 'dark', // default to dark for premium aesthetic
      
      addTransaction: (transaction) => set((state) => ({
        transactions: [{ ...transaction, id: uuidv4() }, ...state.transactions]
      })),
      
      editTransaction: (id, updatedFields) => set((state) => ({
        transactions: state.transactions.map((t) => 
          t.id === id ? { ...t, ...updatedFields } : t
        )
      })),
      
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter((t) => t.id !== id)
      })),
      
      setRole: (role) => set({ role }),
      
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'light' ? 'dark' : 'light' 
      })),
    }),
    {
      name: 'finance-dashboard-storage',
    }
  )
);
