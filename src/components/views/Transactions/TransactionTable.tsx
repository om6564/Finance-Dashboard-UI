import React from 'react';
import { format, parseISO } from 'date-fns';
import { Edit2, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import type { Transaction } from '../../../types';
import styles from './Transactions.module.css';

interface TransactionTableProps {
  transactions: Transaction[];
  role: 'VIEWER' | 'ADMIN';
  onEdit: (t: Transaction) => void;
  onDeleteClick: (id: string) => void;
  sortConfig: { key: keyof Transaction; direction: 'asc' | 'desc' } | null;
  onSort: (key: keyof Transaction) => void;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  role,
  onEdit,
  onDeleteClick,
  sortConfig,
  onSort,
  currentPage,
  itemsPerPage,
  onPageChange
}) => {
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTransactions = transactions.slice(startIndex, startIndex + itemsPerPage);

  const renderSortIcon = (key: keyof Transaction) => {
    if (sortConfig?.key !== key) return <ChevronUp size={14} className={styles.sortIconInactive} />;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th onClick={() => onSort('date')} className={styles.sortable}>
              Date {renderSortIcon('date')}
            </th>
            <th onClick={() => onSort('title')} className={styles.sortable}>
              Title {renderSortIcon('title')}
            </th>
            <th onClick={() => onSort('category')} className={styles.sortable}>
              Category {renderSortIcon('category')}
            </th>
            <th onClick={() => onSort('type')} className={styles.sortable}>
              Type {renderSortIcon('type')}
            </th>
            <th onClick={() => onSort('amount')} className={`${styles.sortable} ${styles.amountCol}`}>
              Amount {renderSortIcon('amount')}
            </th>
            {role === 'ADMIN' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {paginatedTransactions.length > 0 ? (
            paginatedTransactions.map((t) => (
              <tr key={t.id}>
                <td>{format(parseISO(t.date), 'MMM dd, yyyy')}</td>
                <td className={styles.fontMedium}>{t.title}</td>
                <td>
                  <span className={styles.categoryBadge}>{t.category}</span>
                </td>
                <td>
                  <span className={`${styles.typeBadge} ${t.type === 'income' ? styles.income : styles.expense}`}>
                    {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                  </span>
                </td>
                <td className={`${styles.amountCol} ${styles.fontMedium}`}>
                  ${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                {role === 'ADMIN' && (
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.btnIcon} onClick={() => onEdit(t)} aria-label="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button className={`${styles.btnIcon} ${styles.btnDelete}`} onClick={() => onDeleteClick(t.id)} aria-label="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={role === 'ADMIN' ? 6 : 5} className={styles.emptyState}>
                <div className={styles.emptyContent}>
                  No transactions found matching your criteria.
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button 
            disabled={currentPage === 1} 
            onClick={() => onPageChange(currentPage - 1)}
            className={styles.pageBtn}
          >
            Prev
          </button>
          <span className={styles.pageInfo}>
            Page {currentPage} of {totalPages}
          </span>
          <button 
            disabled={currentPage === totalPages} 
            onClick={() => onPageChange(currentPage + 1)}
            className={styles.pageBtn}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
