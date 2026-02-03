import React, { useState } from 'react';
import Modal from '../common/Modal';
import TransactionForm from './TransactionForm';
import { transactionService } from '../../services/transactionService';

const AddTransactionModal = ({
    isOpen,
    onClose,
    type,
    categories,
    onTransactionAdded,
    editMode = false,
    transactionToEdit = null
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (formData) => {
        setLoading(true);
        setError(null);
        try {
            if (editMode && transactionToEdit) {
                // Update existing transaction
                const updatedTransaction = await transactionService.updateTransaction(
                    transactionToEdit.id,
                    {
                        ...formData,
                        type,
                        amount: Number(formData.amount),
                        category_id: formData.category
                    }
                );
                onTransactionAdded(updatedTransaction);
            } else {
                // Create new transaction
                const newTransaction = await transactionService.createTransaction({
                    ...formData,
                    type,
                    amount: Number(formData.amount),
                    category_id: formData.category
                });
                onTransactionAdded(newTransaction);
            }
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || `Failed to ${editMode ? 'update' : 'create'} transaction`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editMode
                ? `Edit ${type === 'income' ? 'income' : 'expense'}`
                : `Add new ${type === 'income' ? 'income' : 'expense'}`
            }
        >
            {error && (
                <div className="error-alert" style={{ marginBottom: 'var(--space-6)' }}>
                    <span style={{ fontWeight: 'bold' }}>!</span>
                    {error}
                </div>
            )}
            <TransactionForm
                type={type}
                categories={categories}
                onSubmit={handleSubmit}
                onCancel={onClose}
                loading={loading}
                editMode={editMode}
                initialData={transactionToEdit}
            />
        </Modal>
    );
};

export default AddTransactionModal;
