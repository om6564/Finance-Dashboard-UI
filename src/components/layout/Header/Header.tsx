import React from 'react';
import { Moon, Sun, UserCircle } from 'lucide-react';
import styles from './Header.module.css';
import { useAppStore } from '../../../store/useAppStore';
import { Select } from '../../ui/Input/Input';

export const Header: React.FC = () => {
  const { theme, toggleTheme, role, setRole } = useAppStore();

  return (
    <header className={styles.header}>
      <div className={styles.searchBar}>
        {/* Potentially global search here later */}
      </div>
      
      <div className={styles.actions}>
        <div className={styles.roleSelect}>
          <UserCircle size={20} className={styles.icon} />
          <Select
            options={[
              { value: 'VIEWER', label: 'Viewer Role' },
              { value: 'ADMIN', label: 'Admin Role' },
            ]}
            value={role}
            onChange={(e) => setRole(e.target.value as 'VIEWER' | 'ADMIN')}
            className={styles.selectWrapper}
          />
        </div>

        <button 
          className={styles.themeToggle} 
          onClick={toggleTheme}
          aria-label="Toggle Theme"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        <div className={styles.avatar}>
          <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix" alt="User" />
        </div>
      </div>
    </header>
  );
};
