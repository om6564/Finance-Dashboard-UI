import React from 'react';
import { Download, FileJson } from 'lucide-react';
import { Button } from '../../ui/Button/Button';
import styles from './Toolbar.module.css';
import type { Transaction } from '../../../types';

interface ExportToolbarProps {
  transactions: Transaction[];
}

export const ExportToolbar: React.FC<ExportToolbarProps> = ({ transactions }) => {
  const exportCSV = () => {
    const headers = ['Date', 'Title', 'Category', 'Type', 'Amount'];
    const rows = transactions.map(t => [
      t.date,
      `"${t.title.replace(/"/g, '""')}"`,
      t.category,
      t.type,
      t.amount.toString()
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'transactions_export.csv';
    link.click();
  };

  const exportJSON = () => {
    const jsonStr = JSON.stringify(transactions, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'transactions_export.json';
    link.click();
  };

  return (
    <div className={styles.toolbar}>
      <Button variant="secondary" size="sm" onClick={exportCSV} icon={<Download size={16} />}>
        CSV
      </Button>
      <Button variant="secondary" size="sm" onClick={exportJSON} icon={<FileJson size={16} />}>
        JSON
      </Button>
    </div>
  );
};
