import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import AddTransactionModal from '../components/transactions/AddTransactionModal';
import { transactionService } from '../services/transactionService';
import { getProfile, AVATARS } from '../services/profileService';
import {
    FoodIcon,
    TransportIcon,
    ShoppingIcon,
    EntertainmentIcon,
    UtilitiesIcon,
    RentIcon,
    SalaryIcon,
    MinusIcon,
    PlusIcon
} from '../components/icons/Icons';
import './Transactions.css';

const CategoryIcon = ({ category, type }) => {
    const iconProps = { size: 24 };

    const iconMap = {
        'Food & Dining': <FoodIcon {...iconProps} />,
        'Transportation': <TransportIcon {...iconProps} />,
        'Shopping': <ShoppingIcon {...iconProps} />,
        'Entertainment': <EntertainmentIcon {...iconProps} />,
        'Utilities': <UtilitiesIcon {...iconProps} />,
        'Rent': <RentIcon {...iconProps} />,
        'Salary': <SalaryIcon {...iconProps} />,
        'Freelance': <PlusIcon {...iconProps} />,
        'Side Hustle': <PlusIcon {...iconProps} />,
        'Pension': <PlusIcon {...iconProps} />,
        'Personal Savings': <PlusIcon {...iconProps} />,
        'Other': type === 'income' ? <PlusIcon {...iconProps} /> : <MinusIcon {...iconProps} />
    };

    return iconMap[category] || <MinusIcon {...iconProps} />;
};

const Transactions = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [userName, setUserName] = useState("User");
    const [avatarUrl, setAvatarUrl] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // Edit modal state
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [transactionToEdit, setTransactionToEdit] = useState(null);

    // Delete confirmation state
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [transactionToDelete, setTransactionToDelete] = useState(null);

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, income, expense
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterMonth, setFilterMonth] = useState('all'); // all, or YYYY-MM
    const [sortBy, setSortBy] = useState('date-desc'); // date-desc, date-asc, amount-desc, amount-asc

    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Load Profile
                const profile = await getProfile();
                setUserName(profile.name);
                const avatar = AVATARS.find(a => a.id === profile.avatarId);
                if (avatar) {
                    setAvatarUrl(avatar.url);
                }

                // Fetch Categories
                const cats = await transactionService.getCategories();
                setCategories(cats);

                // Fetch Transactions
                const txs = await transactionService.getTransactions();
                setTransactions(txs);

                // Check if there's a transaction ID in the URL
                const txId = searchParams.get('id');
                if (txId) {
                    const tx = txs.find(t => t.id === parseInt(txId));
                    if (tx) {
                        setSelectedTransaction(tx);
                    }
                }
            } catch (error) {
                console.error("Failed to load transactions:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [searchParams]);

    // Get available months from transactions
    const availableMonths = React.useMemo(() => {
        const monthSet = new Set();
        transactions.forEach(t => {
            const date = new Date(t.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            monthSet.add(monthKey);
        });
        return Array.from(monthSet).sort().reverse();
    }, [transactions]);

    // Filter and sort transactions
    const filteredTransactions = React.useMemo(() => {
        let filtered = [...transactions];

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(t =>
                t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (t.note && t.note.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        // Type filter
        if (filterType !== 'all') {
            filtered = filtered.filter(t => t.type === filterType);
        }

        // Category filter
        if (filterCategory !== 'all') {
            filtered = filtered.filter(t => t.category === filterCategory);
        }

        // Month filter
        if (filterMonth !== 'all') {
            filtered = filtered.filter(t => {
                const date = new Date(t.date);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                return monthKey === filterMonth;
            });
        }

        // Sort
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'date-desc':
                    return new Date(b.date) - new Date(a.date);
                case 'date-asc':
                    return new Date(a.date) - new Date(b.date);
                case 'amount-desc':
                    return Math.abs(b.amount) - Math.abs(a.amount);
                case 'amount-asc':
                    return Math.abs(a.amount) - Math.abs(b.amount);
                default:
                    return 0;
            }
        });

        return filtered;
    }, [transactions, searchQuery, filterType, filterCategory, filterMonth, sortBy]);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatAmount = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(Math.abs(amount));
    };

    const handleTransactionClick = (transaction) => {
        setSelectedTransaction(transaction);
        navigate(`/transactions?id=${transaction.id}`, { replace: true });
    };

    const closeDetails = () => {
        setSelectedTransaction(null);
        navigate('/transactions', { replace: true });
    };

    // Handle edit transaction
    const handleEdit = () => {
        if (selectedTransaction) {
            setTransactionToEdit(selectedTransaction);
            setEditModalOpen(true);
        }
    };

    // Handle delete transaction
    const handleDelete = () => {
        if (selectedTransaction) {
            setTransactionToDelete(selectedTransaction);
            setDeleteConfirmOpen(true);
        }
    };

    // Confirm delete
    const confirmDelete = async () => {
        if (!transactionToDelete) return;

        try {
            await transactionService.deleteTransaction(transactionToDelete.id);

            // Update local state
            setTransactions(transactions.filter(t => t.id !== transactionToDelete.id));

            // Close delete confirmation and details panel
            setDeleteConfirmOpen(false);
            setTransactionToDelete(null);
            setSelectedTransaction(null);
            navigate('/transactions', { replace: true });
        } catch (error) {
            console.error("Failed to delete transaction:", error);
            alert("Failed to delete transaction. Please try again.");
        }
    };

    // Cancel delete
    const cancelDelete = () => {
        setDeleteConfirmOpen(false);
        setTransactionToDelete(null);
    };

    // Handle transaction updated from modal
    const handleTransactionUpdated = (updatedTransaction) => {
        // Update the transaction in the list
        setTransactions(transactions.map(t =>
            t.id === updatedTransaction.id ? updatedTransaction : t
        ));

        // Update selected transaction if it's the one being edited
        if (selectedTransaction?.id === updatedTransaction.id) {
            setSelectedTransaction(updatedTransaction);
        }

        // Close edit modal
        setEditModalOpen(false);
        setTransactionToEdit(null);
    };

    // Calculate statistics
    const stats = React.useMemo(() => {
        const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0);
        return {
            total: transactions.length,
            income,
            expense,
            balance: income - expense
        };
    }, [transactions]);

    if (loading) {
        return (
            <div style={{ backgroundColor: 'var(--color-bg-primary)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="brand-icon" style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>◈</div>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', fontWeight: '500' }}>Loading transactions...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="transactions-page">
            <DashboardLayout userName={userName} avatarUrl={avatarUrl}>
                <div className="transactions-container">
                    {/* Header */}
                    <div className="transactions-header">
                        <div>
                            <h1 className="page-title">All Transactions</h1>
                            <p className="page-subtitle">View and manage your transaction history</p>
                        </div>
                        <button className="btn-back" onClick={() => navigate('/dashboard')}>
                            ← Back to Dashboard
                        </button>
                    </div>

                    {/* Statistics Cards */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-label">Total Transactions</div>
                            <div className="stat-value">{stats.total}</div>
                        </div>
                        <div className="stat-card income">
                            <div className="stat-label">Total Income</div>
                            <div className="stat-value">+{formatAmount(stats.income)}</div>
                        </div>
                        <div className="stat-card expense">
                            <div className="stat-label">Total Expenses</div>
                            <div className="stat-value">-{formatAmount(stats.expense)}</div>
                        </div>
                        <div className="stat-card balance">
                            <div className="stat-label">Net Balance</div>
                            <div className="stat-value">{formatAmount(stats.balance)}</div>
                        </div>
                    </div>

                    {/* Filters and Search */}
                    <div className="filters-section">
                        <div className="search-box">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM19 19l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search transactions..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="filter-controls">
                            <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>
                                <option value="all">All Months</option>
                                {availableMonths.map(month => {
                                    const date = new Date(month + '-01');
                                    const monthName = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
                                    return <option key={month} value={month}>{monthName}</option>;
                                })}
                            </select>

                            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                                <option value="all">All Types</option>
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>

                            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                                <option value="all">All Categories</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                                ))}
                            </select>

                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                <option value="date-desc">Newest First</option>
                                <option value="date-asc">Oldest First</option>
                                <option value="amount-desc">Highest Amount</option>
                                <option value="amount-asc">Lowest Amount</option>
                            </select>
                        </div>
                    </div>

                    {/* Transactions Content */}
                    <div className="transactions-content">
                        {/* Transaction Details Panel - Now on Left */}
                        {selectedTransaction && (
                            <div className="transaction-details-panel">
                                <div className="details-header">
                                    <h3>Transaction Details</h3>
                                    <button className="btn-close" onClick={closeDetails}>✕</button>
                                </div>

                                <div className="details-content">
                                    <div className="details-icon-section">
                                        <div className={`details-icon ${selectedTransaction.type}`}>
                                            <CategoryIcon category={selectedTransaction.category} type={selectedTransaction.type} />
                                        </div>
                                        <div className={`details-amount ${selectedTransaction.type}`}>
                                            {selectedTransaction.type === 'income' ? '+' : '-'}{formatAmount(selectedTransaction.amount)}
                                        </div>
                                    </div>

                                    <div className="details-info">
                                        <div className="detail-row">
                                            <span className="detail-label">Category</span>
                                            <span className="detail-value">{selectedTransaction.category}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Type</span>
                                            <span className={`detail-badge ${selectedTransaction.type}`}>
                                                {selectedTransaction.type === 'income' ? 'Income' : 'Expense'}
                                            </span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Date</span>
                                            <span className="detail-value">{formatDate(selectedTransaction.date)}</span>
                                        </div>
                                        <div className="detail-row">
                                            <span className="detail-label">Transaction ID</span>
                                            <span className="detail-value detail-id">#{selectedTransaction.id}</span>
                                        </div>
                                        {selectedTransaction.source && (
                                            <div className="detail-row">
                                                <span className="detail-label">Source</span>
                                                <span className="detail-value">{selectedTransaction.source}</span>
                                            </div>
                                        )}
                                        {selectedTransaction.note && (
                                            <div className="detail-row note">
                                                <span className="detail-label">Note</span>
                                                <span className="detail-value">{selectedTransaction.note}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="details-actions">
                                        <button className="btn-action btn-edit" onClick={handleEdit}>
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                            </svg>
                                            Edit
                                        </button>
                                        <button className="btn-action btn-delete" onClick={handleDelete}>
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                            </svg>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Transactions List - Now on Right */}
                        <div className="transactions-list-section">
                            {filteredTransactions.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-state-icon">🔍</div>
                                    <p>No transactions found</p>
                                    <span>Try adjusting your filters</span>
                                </div>
                            ) : (
                                <div className="transaction-items">
                                    {filteredTransactions.map((transaction) => (
                                        <div
                                            key={transaction.id}
                                            className={`transaction-card ${selectedTransaction?.id === transaction.id ? 'active' : ''}`}
                                            onClick={() => handleTransactionClick(transaction)}
                                        >
                                            <div className="transaction-card-icon">
                                                <CategoryIcon category={transaction.category} type={transaction.type} />
                                            </div>
                                            <div className="transaction-card-info">
                                                <div className="transaction-card-category">{transaction.category}</div>
                                                <div className="transaction-card-date">{formatDate(transaction.date)}</div>
                                            </div>
                                            <div className={`transaction-card-amount ${transaction.type}`}>
                                                {transaction.type === 'income' ? '+' : '-'}{formatAmount(transaction.amount)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Edit Transaction Modal */}
                    {transactionToEdit && (
                        <AddTransactionModal
                            isOpen={editModalOpen}
                            onClose={() => {
                                setEditModalOpen(false);
                                setTransactionToEdit(null);
                            }}
                            type={transactionToEdit.type}
                            categories={categories.filter(c => c.type === transactionToEdit.type).map(c => ({ value: c.id, label: c.name }))}
                            onTransactionAdded={handleTransactionUpdated}
                            editMode={true}
                            transactionToEdit={{
                                id: transactionToEdit.id,
                                category_id: transactionToEdit.category_id,
                                amount: Math.abs(transactionToEdit.amount),
                                date: transactionToEdit.date,
                                notes: transactionToEdit.note
                            }}
                        />
                    )}

                    {/* Delete Confirmation Dialog */}
                    {deleteConfirmOpen && (
                        <div className="modal-overlay" onClick={cancelDelete}>
                            <div className="delete-confirm-dialog" onClick={(e) => e.stopPropagation()}>
                                <div className="delete-confirm-header">
                                    <h3>Delete Transaction</h3>
                                    <button className="btn-close" onClick={cancelDelete}>✕</button>
                                </div>
                                <div className="delete-confirm-content">
                                    <div className="delete-warning-icon">⚠️</div>
                                    <p>Are you sure you want to delete this transaction?</p>
                                    <div className="delete-transaction-info">
                                        <strong>{transactionToDelete?.category}</strong>
                                        <span>{formatAmount(transactionToDelete?.amount)}</span>
                                    </div>
                                    <p className="delete-warning-text">This action cannot be undone.</p>
                                </div>
                                <div className="delete-confirm-actions">
                                    <button className="btn-cancel" onClick={cancelDelete}>Cancel</button>
                                    <button className="btn-confirm-delete" onClick={confirmDelete}>Delete</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </DashboardLayout>
        </div>
    );
};

export default Transactions;
