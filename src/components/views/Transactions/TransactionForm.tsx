import React, { useState, useEffect } from 'react';
import { Input, Select } from '../../ui/Input/Input';
import { Button } from '../../ui/Button/Button';
import styles from './Transactions.module.css';
import { format, parseISO } from 'date-fns';
import type { Transaction } from '../../../types';

interface TransactionFormProps {
  initialData?: Transaction | null;
  onSave: (data: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    category: 'Groceries',
    type: 'expense' as 'income' | 'expense'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const categories = ['Groceries', 'Salary', 'Entertainment', 'Rent', 'Utilities', 'Freelance', 'Other'];

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        amount: initialData.amount.toString(),
        date: format(parseISO(initialData.date), 'yyyy-MM-dd'),
        category: initialData.category,
        type: initialData.type
      });
    }
  }, [initialData]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.amount || isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
      newErrors.amount = 'Valid positive amount is required';
    }
    if (!formData.date) newErrors.date = 'Date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSave({
        title: formData.title,
        amount: parseFloat(formData.amount),
        date: new Date(formData.date).toISOString(),
        category: formData.category,
        type: formData.type
      });
    }
  };

  return (
    <div className={styles.formContainer}>
      <Input 
        label="Title" 
        value={formData.title} 
        onChange={(e) => setFormData({...formData, title: e.target.value})} 
        placeholder="e.g. Grocery Shopping" 
        error={errors.title}
      />
      <Input 
        label="Amount ($)" 
        type="number"
        step="0.01"
        value={formData.amount} 
        onChange={(e) => setFormData({...formData, amount: e.target.value})} 
        placeholder="0.00" 
        error={errors.amount}
      />
      <Input 
        label="Date" 
        type="date"
        value={formData.date} 
        onChange={(e) => setFormData({...formData, date: e.target.value})} 
        error={errors.date}
      />
      <Select 
        label="Type"
        value={formData.type}
        onChange={(e) => setFormData({...formData, type: e.target.value as 'income' | 'expense'})}
        options={[
          { value: 'expense', label: 'Expense' },
          { value: 'income', label: 'Income' }
        ]}
      />
      <Select 
        label="Category"
        value={formData.category}
        onChange={(e) => setFormData({...formData, category: e.target.value})}
        options={categories.map(c => ({ value: c, label: c }))}
      />
      <div className={styles.formActions}>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit}>{initialData ? 'Save Changes' : 'Add Transaction'}</Button>
      </div>
    </div>
  );
};
