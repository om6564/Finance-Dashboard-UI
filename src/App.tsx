import { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './components/layout/Sidebar/Sidebar';
import { Header } from './components/layout/Header/Header';
import { DashboardView } from './components/views/Dashboard/DashboardView';
import { TransactionsView } from './components/views/Transactions/TransactionsView';
import { InsightsView } from './components/views/Insights/InsightsView';
import { useAppStore } from './store/useAppStore';

function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const theme = useAppStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Global notification for role change
  const role = useAppStore((state) => state.role);
  useEffect(() => {
    if (role === 'ADMIN') {
      toast.success('Switched to Admin Role', { icon: '🛡️' });
    } else {
      toast('Switched to Viewer Role', { icon: '👀' });
    }
  }, [role]);


  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'transactions':
        return <TransactionsView />;
      case 'insights':
        return <InsightsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <main className="main-content" style={{ marginLeft: '250px' }}>
        <Header />
        <div className="content-wrapper">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-md)',
          },
        }}
      />
    </div>
  );
}

export default App;
