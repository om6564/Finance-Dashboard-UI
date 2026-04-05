import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';
import { useAppStore } from '../../../store/useAppStore';
import { Card } from '../../ui/Card/Card';
import styles from './Dashboard.module.css';

const COLORS = ['#6366f1', '#34d399', '#f87171', '#fbbf24', '#a855f7', '#ec4899', '#0ea5e9'];

// Framer Motion variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.customTooltip}>
        <p className={styles.tooltipLabel}>{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className={styles.tooltipData} style={{ color: entry.color }}>
            {entry.name}: ${Number(entry.value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const DashboardView: React.FC = () => {
  const transactions = useAppStore((state) => state.transactions);

  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpense += t.amount;
    });

    return {
      income: totalIncome,
      expense: totalExpense,
      balance: totalIncome - totalExpense
    };
  }, [transactions]);

  const expensesByCategory = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const balanceTrend = useMemo(() => {
    const sortedTransactions = [...transactions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let currentBalance = 0;
    const trendMap = new Map<string, number>();

    sortedTransactions.forEach(t => {
      const dateStr = format(parseISO(t.date), 'MMM dd');
      if (t.type === 'income') currentBalance += t.amount;
      else currentBalance -= t.amount;
      
      trendMap.set(dateStr, currentBalance);
    });

    return Array.from(trendMap.entries()).map(([date, balance]) => ({
      date,
      balance
    }));
  }, [transactions]);

  const StatCard = ({ title, amount, icon: Icon, type }: { title: string, amount: number, icon: any, type: 'neutral' | 'positive' | 'negative' }) => {
    const colorClass = type === 'positive' ? styles.success : type === 'negative' ? styles.danger : styles.primary;
    return (
      <motion.div variants={itemVariants} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
        <Card className={styles.statCard}>
          <div className={styles.statContent}>
            <div className={styles.statInfo}>
              <p className={styles.statTitle}>{title}</p>
              <h3 className={styles.statAmount}>${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            </div>
            <div className={`${styles.statIconWrapper} ${colorClass}`}>
              <Icon size={24} />
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1 className={styles.title}>Dashboard Overview</h1>
        <p className={styles.subtitle}>Here is a summary of your financial activity.</p>
      </header>

      <motion.div 
        className={styles.metricsGrid}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <StatCard title="Total Balance" amount={metrics.balance} icon={Wallet} type="neutral" />
        <StatCard title="Total Income" amount={metrics.income} icon={TrendingUp} type="positive" />
        <StatCard title="Total Expenses" amount={metrics.expense} icon={TrendingDown} type="negative" />
      </motion.div>

      <motion.div 
        className={styles.chartsGrid}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={itemVariants}>
          <Card className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Balance Trend</h3>
            <div className={styles.chartContainer}>
              {balanceTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={balanceTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <YAxis tickFormatter={(val) => `$${val}`} stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--text-secondary)', strokeWidth: 1, strokeDasharray: '5 5' }} />
                    <Area type="monotone" dataKey="balance" name="Balance" stroke="var(--accent-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
                    <XAxis dataKey="date" stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className={styles.emptyState}>No data to display</div>
              )}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Spending by Category</h3>
            <div className={styles.chartContainer}>
              {expensesByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expensesByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {expensesByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className={styles.emptyState}>No expenses to display</div>
              )}
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
};
