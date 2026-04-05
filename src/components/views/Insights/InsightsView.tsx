import React, { useMemo } from 'react';
import { Lightbulb, AlertTriangle, TrendingUp, AlertCircle } from 'lucide-react';
import { useAppStore } from '../../../store/useAppStore';
import { Card } from '../../ui/Card/Card';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import styles from './Insights.module.css';
import { format, parseISO } from 'date-fns';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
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

export const InsightsView: React.FC = () => {
  const transactions = useAppStore((state) => state.transactions);

  const insights = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals: Record<string, number> = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    let highestCategory = '';
    let highestAmount = 0;
    Object.entries(categoryTotals).forEach(([cat, amount]) => {
      if (amount > highestAmount) {
        highestAmount = amount;
        highestCategory = cat;
      }
    });

    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
    const isOverspending = totalExpense > totalIncome;

    const monthlyDataMap = new Map<string, { income: number, expense: number }>();
    transactions.forEach(t => {
      const monthYear = format(parseISO(t.date), 'MMM yyyy');
      const current = monthlyDataMap.get(monthYear) || { income: 0, expense: 0 };
      if (t.type === 'income') {
        current.income += t.amount;
      } else {
        current.expense += t.amount;
      }
      monthlyDataMap.set(monthYear, current);
    });

    const monthlyComparison = Array.from(monthlyDataMap.entries()).map(([month, data]) => {
      return {
        month,
        Income: data.income,
        Expense: data.expense,
        Net: data.income - data.expense
      };
    }).reverse();

    return {
      highestCategory,
      highestAmount,
      savingsRate,
      isOverspending,
      monthlyComparison,
      totalIncome,
      totalExpense
    };
  }, [transactions]);

  return (
    <div className={styles.insightsView}>
      <header className={styles.header}>
        <h1 className={styles.title}>AI-Powered Insights</h1>
        <p className={styles.subtitle}>Actionable observations based on your spending habits.</p>
      </header>

      <motion.div 
        className={styles.cardsGrid}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={itemVariants}>
          <Card className={`${styles.insightCard} ${insights.isOverspending ? styles.alertCard : styles.successCard}`}>
            <div className={styles.iconWrapper}>
              {insights.isOverspending ? <AlertTriangle size={24} /> : <TrendingUp size={24} />}
            </div>
            <div className={styles.content}>
              <h3>Financial Health</h3>
              <p>
                {insights.isOverspending 
                  ? `You spent $${(insights.totalExpense - insights.totalIncome).toFixed(2)} more than you earned. Try to reduce discretionary spending.` 
                  : `You saved ${insights.savingsRate.toFixed(1)}% of your income. Great job building your wealth!`}
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className={`${styles.insightCard} ${styles.infoCard}`}>
            <div className={styles.iconWrapper}>
              <AlertCircle size={24} />
            </div>
            <div className={styles.content}>
              <h3>Highest Expense</h3>
              <p>
                Your highest spending category is <strong>{insights.highestCategory || 'None'}</strong>, totaling <strong>${insights.highestAmount.toFixed(2)}</strong>.
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className={`${styles.insightCard} ${styles.neutralCard}`}>
            <div className={styles.iconWrapper}>
              <Lightbulb size={24} />
            </div>
            <div className={styles.content}>
              <h3>Optimization</h3>
              <p>
                Based on your data, reducing your top expense ({insights.highestCategory}) by just 10% could save you ${(insights.highestAmount * 0.1).toFixed(2)} per month.
              </p>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={itemVariants}>
          <Card className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Cash Flow Overview</h3>
            <div className={styles.chartContainer}>
              {insights.monthlyComparison.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={insights.monthlyComparison} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                    <XAxis dataKey="month" stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis tickFormatter={(val) => `$${val}`} stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
                    <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-tertiary)' }} />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Bar dataKey="Income" fill="var(--success-color)" radius={[4, 4, 0, 0]} barSize={30} />
                    <Bar dataKey="Expense" fill="var(--danger-color)" radius={[4, 4, 0, 0]} barSize={30} />
                    <Line type="monotone" dataKey="Net" name="Net Worth Growth" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <div className={styles.emptyState}>Not enough data for cash flow comparison.</div>
              )}
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
};
