import React from 'react';
import { useNavigate } from 'react-router-dom';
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
} from '../icons/Icons';

const CategoryIcon = ({ category, type }) => {
    const iconProps = { size: 20 };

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

const TransactionItem = ({ id, category, date, amount, icon, type, note, source, onClick }) => {
    const isIncome = type === 'income';
    const formattedAmount = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(Math.abs(amount));

    return (
        <div className="transaction-item" onClick={() => onClick(id)} style={{ cursor: 'pointer' }}>
            <div className="t-info">
                <div className="t-icon-container">
                    <CategoryIcon category={category} type={type} />
                </div>
                <div className="t-details">
                    <span className="t-category">{category}</span>
                    <span className="t-date">{date}</span>
                    {(source || note) && (
                        <span className="t-meta">
                            {source && <span className="t-source">{source}</span>}
                            {source && note && <span className="t-separator">•</span>}
                            {note && <span className="t-note">{note}</span>}
                        </span>
                    )}
                </div>
            </div>
            <div className={`t-amount ${isIncome ? 'income' : 'expense'}`}>
                {isIncome ? '+' : '-'}{formattedAmount}
            </div>
        </div>
    );
};

const TransactionList = ({ transactions = [] }) => {
    const navigate = useNavigate();

    const handleTransactionClick = (id) => {
        navigate(`/transactions?id=${id}`);
    };

    const handleViewAll = () => {
        navigate('/transactions');
    };

    if (transactions.length === 0) {
        return (
            <div className="dashboard-card animate-slide-up">
                <h3 className="card-title">Recent Transactions</h3>
                <div className="empty-state">
                    <div className="empty-state-icon">💸</div>
                    <p>No transactions yet</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-card animate-slide-up">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                <h3 className="card-title" style={{ margin: 0 }}>Recent Transactions</h3>
                <button
                    onClick={handleViewAll}
                    style={{
                        padding: 'var(--space-2) var(--space-4)',
                        background: 'var(--color-bg-primary)',
                        border: '1px solid var(--color-border-light)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--color-text-primary)',
                        fontSize: 'var(--text-sm)',
                        fontWeight: 'var(--font-medium)',
                        cursor: 'pointer',
                        transition: 'all var(--transition-base)'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.background = 'var(--color-bg-secondary)';
                        e.target.style.borderColor = 'var(--color-border-medium)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.background = 'var(--color-bg-primary)';
                        e.target.style.borderColor = 'var(--color-border-light)';
                    }}
                >
                    View All →
                </button>
            </div>
            <div className="transaction-list">
                {transactions.slice(0, 10).map((t) => (
                    <TransactionItem key={t.id} {...t} onClick={handleTransactionClick} />
                ))}
            </div>
        </div>
    );
};

export default TransactionList;
