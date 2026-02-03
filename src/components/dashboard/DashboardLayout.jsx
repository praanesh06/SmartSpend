import React from 'react';
import Header from './Header';
import './Dashboard.css';

const DashboardLayout = ({ children, userName, avatarUrl }) => {
    return (
        <div className="dashboard-container">
            <Header userName={userName} avatarUrl={avatarUrl} />
            <div className="dashboard-grid">
                {children}
            </div>
        </div>
    );
};

export default DashboardLayout;
