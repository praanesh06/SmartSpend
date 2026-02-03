import React from 'react';

const BalanceCard = ({ balance }) => {
    // Format currency
    const formattedBalance = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(balance);

    return (
        <div className="dashboard-card balance-card animate-slide-up">
            <div className="balance-label">Current Balance</div>
            <div className="balance-amount">{formattedBalance}</div>
        </div>
    );
};

export default BalanceCard;
