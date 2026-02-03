import React, { useState, useEffect } from 'react';
import Input from '../common/Input';
import Select from '../common/Select';
import './TransactionForm.css';

const TransactionForm = ({
    type,
    categories = [],
    onSubmit,
    onCancel,
    loading,
    editMode = false,
    initialData = null
}) => {
    const [formData, setFormData] = useState({
        category: '', // This will now hold the ID
        amount: '',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }), // HH:MM
        source: '',
        notes: ''
    });

    const [errors, setErrors] = useState({});

    // Populate form when editing
    useEffect(() => {
        if (editMode && initialData) {
            setFormData({
                category: initialData.category_id || '',
                amount: initialData.amount || '',
                date: initialData.date || new Date().toISOString().split('T')[0],
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
                source: initialData.source || '',
                notes: initialData.notes || ''
            });
        }
    }, [editMode, initialData]);

    const validate = () => {
        const newErrors = {};
        if (!formData.category) newErrors.category = 'Category is required';
        if (!formData.amount || Number(formData.amount) <= 0) newErrors.amount = 'Amount must be greater than 0';
        if (!formData.date) newErrors.date = 'Date is required';
        if (!formData.time) newErrors.time = 'Time is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error for field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            onSubmit(formData);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="transaction-form animate-fade-in">
            <Select
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                options={categories}
                error={errors.category}
                required
                placeholder="Select category"
            />

            <Input
                label="Amount"
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                error={errors.amount}
                required
            />

            <div className="form-row">
                <Input
                    label="Date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    error={errors.date}
                    required
                />
                <Input
                    label="Time"
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    error={errors.time}
                    required
                />
            </div>

            <Input
                label={type === 'income' ? 'Source' : 'Description'}
                type="text"
                name="source"
                value={formData.source}
                onChange={handleChange}
                placeholder={type === 'income' ? 'e.g. Salary, Client' : 'e.g. Rent, Groceries'}
            />

            <div className="form-group">
                <label htmlFor="notes" className="form-label">Notes (Optional)</label>
                <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="form-input form-textarea"
                    placeholder="Add any additional details..."
                    rows="2"
                />
            </div>

            <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={onCancel} disabled={loading}>
                    Cancel
                </button>
                <button type="submit" className={`btn-primary ${type}`} disabled={loading}>
                    {loading ? 'Saving...' : (editMode ? 'Update transaction' : 'Save transaction')}
                </button>
            </div>
        </form>
    );
};

export default TransactionForm;
