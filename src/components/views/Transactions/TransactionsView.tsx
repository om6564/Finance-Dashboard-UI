import React, { useState, useMemo } from 'react';
import { Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../../store/useAppStore';
import { Card } from '../../ui/Card/Card';
import { Button } from '../../ui/Button/Button';
import { Select } from '../../ui/Input/Input';
import { Modal } from '../../ui/Modal/Modal';
import { ConfirmDialog } from '../../ui/ConfirmDialog/ConfirmDialog';
import { TransactionTable } from './TransactionTable';
import { TransactionForm } from './TransactionForm';
import { ExportToolbar } from './ExportToolbar';
import type { Transaction } from '../../../types';
import styles from './Transactions.module.css';

export const TransactionsView: React.FC = () => {
  const { transactions, role, addTransaction, editTransaction, deleteTransaction } = useAppStore();
  
  // State for filtering and search
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  // Sorting
  const [sortConfig, setSortConfig] = useState<{ key: keyof Transaction; direction: 'asc' | 'desc' } | null>({ key: 'date', direction: 'desc' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState<Transaction | null>(null);
  
  // Confirm Delete
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const categories = ['Groceries', 'Salary', 'Entertainment', 'Rent', 'Utilities', 'Freelance', 'Other'];

  const handleSort = (key: keyof Transaction) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const processedTransactions = useMemo(() => {
    // 1. Filter
    let result = transactions.filter(t => {
      const matchSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchType = filterType === 'all' || t.type === filterType;
      const matchCategory = filterCategory === 'all' || t.category === filterCategory;
      return matchSearch && matchType && matchCategory;
    });

    // 2. Sort
    if (sortConfig !== null) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    } else {
      // Default sort by date desc
      result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    return result;
  }, [transactions, searchTerm, filterType, filterCategory, sortConfig]);

  // Reset page to 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterCategory]);

  const handleOpenModal = (transaction?: Transaction) => {
    setEditingData(transaction || null);
    setIsModalOpen(true);
  };

  const handleSave = (data: Omit<Transaction, 'id'>) => {
    if (editingData) {
      editTransaction(editingData.id, data);
      toast.success('Transaction updated!');
    } else {
      addTransaction(data);
      toast.success('Transaction added!');
    }
    setIsModalOpen(false);
  };

  const handleDeleteRequest = (id: string) => {
    setDeleteId(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteTransaction(deleteId);
      toast.success('Transaction deleted');
    }
    setIsConfirmOpen(false);
    setDeleteId(null);
  };

  return (
    <div className={styles.transactionsView}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Transactions</h1>
          <p className={styles.subtitle}>Manage and view all your financial activity.</p>
        </div>
        <div className={styles.headerActions}>
          <ExportToolbar transactions={processedTransactions} />
          {role === 'ADMIN' && (
            <Button onClick={() => handleOpenModal()} icon={<Plus size={18} />}>
              Add Transaction
            </Button>
          )}
        </div>
      </header>

      <Card className={styles.card}>
        <div className={styles.filtersWrapper}>
          <div className={styles.filters}>
            <div className={styles.searchWrapper}>
              <Search size={18} className={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Search transactions..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.filterGroup}>
              <Select 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                options={[
                  { value: 'all', label: 'All Types' },
                  { value: 'income', label: 'Income' },
                  { value: 'expense', label: 'Expense' }
                ]}
                className={styles.filterSelect}
              />
              <Select 
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...categories.map(c => ({ value: c, label: c }))
                ]}
                className={styles.filterSelect}
              />
            </div>
          </div>
        </div>

        <TransactionTable 
          transactions={processedTransactions}
          role={role}
          onEdit={handleOpenModal}
          onDeleteClick={handleDeleteRequest}
          sortConfig={sortConfig}
          onSort={handleSort}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingData ? 'Edit Transaction' : 'Add Transaction'}
      >
        <TransactionForm 
          initialData={editingData} 
          onSave={handleSave} 
          onCancel={() => setIsModalOpen(false)} 
        />
      </Modal>

      <ConfirmDialog 
        isOpen={isConfirmOpen}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setIsConfirmOpen(false)}
        confirmText="Delete"
      />
    </div>
  );
};
