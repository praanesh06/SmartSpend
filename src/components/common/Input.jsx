import React from 'react';
import './Input.css';

const Input = ({ label, type = 'text', name, value, onChange, placeholder, error, required, min, ...props }) => {
    return (
        <div className={`form-group ${error ? 'has-error' : ''}`}>
            {label && <label htmlFor={name} className="form-label">{label} {required && <span className="required">*</span>}</label>}
            <input
                type={type}
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="form-input"
                min={min}
                {...props}
            />
            {error && <span className="error-message">{error}</span>}
        </div>
    );
};

export default Input;
