import React from 'react';
import { Home, List, PieChart, ShieldAlert } from 'lucide-react';
import styles from './Sidebar.module.css';
import { useAppStore } from '../../../store/useAppStore';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const role = useAppStore((state) => state.role);
  
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home size={20} /> },
    { id: 'transactions', label: 'Transactions', icon: <List size={20} /> },
    { id: 'insights', label: 'Insights', icon: <PieChart size={20} /> },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>$</div>
        <h2>FinDash</h2>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`${styles.navItem} ${currentTab === item.id ? styles.active : ''}`}
            onClick={() => setCurrentTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className={styles.footer}>
        <div className={styles.roleIndicatorWrapper}>
           <ShieldAlert size={16} className={role === 'ADMIN' ? styles.adminColor : styles.viewerColor} />
           <span className={styles.roleText}>{role} MODE</span>
        </div>
      </div>
    </aside>
  );
};
