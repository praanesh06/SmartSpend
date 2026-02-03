import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import BalanceCard from '../components/dashboard/BalanceCard';
import TransactionList from '../components/dashboard/TransactionList';
import SpendingTrendChart from '../components/dashboard/SpendingTrendChart';
import CategoryBreakdown from '../components/dashboard/CategoryBreakdown';
import FloatingActionButtons from '../components/transactions/FloatingActionButtons';
import AddTransactionModal from '../components/transactions/AddTransactionModal';
import { transactionService } from '../services/transactionService';
import { getProfile, AVATARS } from '../services/profileService';
import { useAuth } from '../auth/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [userName, setUserName] = useState("User");
    const [avatarUrl, setAvatarUrl] = useState(null);

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // Category State
    const [availableCategories, setAvailableCategories] = useState({
        income: [],
        expense: []
    });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Load Profile
                const profile = await getProfile();
                setUserName(profile.name);
                const avatar = AVATARS.find(a => a.id === profile.avatarId);
                if (avatar) {
                    setAvatarUrl(avatar.url);
                }

                // 2. Fetch Categories
                const categories = await transactionService.getCategories();
                const incomeCats = categories.filter(c => c.type === 'income').map(c => ({ value: c.id, label: c.name }));
                const expenseCats = categories.filter(c => c.type === 'expense').map(c => ({ value: c.id, label: c.name }));

                setAvailableCategories({
                    income: incomeCats,
                    expense: expenseCats
                });

                // 3. Fetch Transactions
                const txs = await transactionService.getTransactions();
                setTransactions(txs);

            } catch (error) {
                console.error("Failed to load dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Month Selection State
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

    // Calculate Dynamic Data
    const totalBalance = transactions.reduce((acc, curr) => acc + curr.amount, 0);

    // Calculate Category Breakdown (Expenses only)
    const categoryData = React.useMemo(() => {
        const expenses = transactions.filter(t => t.type === 'expense');
        const categoryMap = {};

        expenses.forEach(t => {
            const amount = Math.abs(t.amount);
            if (categoryMap[t.category]) {
                categoryMap[t.category] += amount;
            } else {
                categoryMap[t.category] = amount;
            }
        });

        // Convert to array and add colors
        const colors = ['var(--color-accent-primary)', 'var(--gray-900)', 'var(--gray-700)', 'var(--gray-500)', 'var(--gray-400)'];
        return Object.entries(categoryMap).map(([category, amount], index) => ({
            category,
            amount,
            color: colors[index % colors.length]
        })).sort((a, b) => b.amount - a.amount);
    }, [transactions]);

    // Calculate Chart Data (Spending Trend for selected month)
    const chartData = React.useMemo(() => {
        if (!selectedMonth) return [];
        const [year, month] = selectedMonth.split('-').map(Number);

        // Filter transactions for this month
        const filtered = transactions.filter(t => {
            const d = new Date(t.date);
            return d.getFullYear() === year && (d.getMonth() + 1) === month && t.type === 'expense';
        });

        // Group by day
        const daysInMonth = new Date(year, month, 0).getDate();
        const dailyData = Array.from({ length: daysInMonth }, (_, i) => ({
            label: (i + 1).toString(),
            amount: 0
        }));

        filtered.forEach(t => {
            const day = new Date(t.date).getDate();
            if (dailyData[day - 1]) {
                dailyData[day - 1].amount += Math.abs(t.amount);
            }
        });

        return dailyData;
    }, [transactions, selectedMonth]);

    // Modal Control
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        type: 'expense'
    });

    const openModal = (type) => setModalConfig({ isOpen: true, type });
    const closeModal = () => setModalConfig({ ...modalConfig, isOpen: false });

    if (loading) {
        return (
            <div style={{ backgroundColor: 'var(--color-bg-primary)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="brand-icon" style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>◈</div>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', fontWeight: '500' }}>Loading your dashboard...</div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: 'var(--color-bg-primary)', minHeight: '100vh' }}>
            <DashboardLayout userName={userName} avatarUrl={avatarUrl}>
                <aside className="animate-slide-up">
                    <BalanceCard balance={totalBalance} />
                    <TransactionList transactions={transactions} />
                </aside>

                <section>
                    <SpendingTrendChart
                        data={chartData}
                        selectedMonth={selectedMonth}
                        onMonthChange={setSelectedMonth}
                    />
                    <CategoryBreakdown data={categoryData} />
                </section>

                <FloatingActionButtons
                    onAddIncome={() => openModal('income')}
                    onAddExpense={() => openModal('expense')}
                />

                <AddTransactionModal
                    isOpen={modalConfig.isOpen}
                    onClose={closeModal}
                    type={modalConfig.type}
                    categories={availableCategories[modalConfig.type]}
                    onTransactionAdded={(newTx) => {
                        setTransactions([newTx, ...transactions]);
                    }}
                />
            </DashboardLayout>
        </div>
    );
};

export default Dashboard;
