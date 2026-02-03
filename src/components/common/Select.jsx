import React from 'react';
import './Input.css'; // Share styles with Input

const Select = ({ label, name, value, onChange, options = [], error, required, placeholder = "Select an option", ...props }) => {
    return (
        <div className={`form-group ${error ? 'has-error' : ''}`}>
            {label && <label htmlFor={name} className="form-label">{label} {required && <span className="required">*</span>}</label>}
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                className="form-select"
                {...props}
            >
                <option value="" disabled>{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <span className="error-message">{error}</span>}
        </div>
    );
};

export default Select;
