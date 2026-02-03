import React from 'react';
import { PlusIcon, MinusIcon } from '../icons/Icons';
import './FloatingActionButtons.css';

const FloatingActionButtons = ({ onAddIncome, onAddExpense }) => {
    return (
        <div className="fab-container">
            <button
                className="fab-btn fab-expense"
                onClick={onAddExpense}
                aria-label="Add Expense"
                title="Add Expense"
            >
                <MinusIcon size={24} />
            </button>
            <button
                className="fab-btn fab-income"
                onClick={onAddIncome}
                aria-label="Add Income"
                title="Add Income"
            >
                <PlusIcon size={24} />
            </button>
        </div>
    );
};

export default FloatingActionButtons;
