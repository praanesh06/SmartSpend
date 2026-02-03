import React from 'react';

const CategoryBreakdown = ({ data = [] }) => {
    const total = data.reduce((acc, curr) => acc + curr.amount, 0);

    if (data.length === 0) {
        return (
            <div className="dashboard-card animate-slide-up">
                <h3 className="card-title">Category Breakdown</h3>
                <div className="empty-state">
                    <p>No expense data for this period</p>
                </div>
            </div>
        );
    }

    let currentOffset = 25; // Start at top

    return (
        <div className="dashboard-card animate-slide-up">
            <h3 className="card-title">Category Breakdown</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 'var(--space-8)' }}>

                {/* Donut Chart */}
                <div style={{ width: '160px', height: '160px', position: 'relative' }}>
                    <svg viewBox="0 0 42 42" className="donut-chart" style={{ transform: 'rotate(-45deg)' }}>
                        <circle cx="21" cy="21" r="15.9155" fill="transparent" stroke="var(--gray-100)" strokeWidth="4"></circle>

                        {data.map((item, index) => {
                            const percent = (item.amount / total) * 100;
                            const strokeDasharray = `${percent} ${100 - percent}`;
                            const strokeDashoffset = currentOffset;
                            currentOffset -= percent;

                            return (
                                <circle
                                    key={index}
                                    cx="21"
                                    cy="21"
                                    r="15.9155"
                                    fill="transparent"
                                    stroke={item.color}
                                    strokeWidth="5"
                                    strokeDasharray={strokeDasharray}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    style={{ transition: 'all 0.5s ease' }}
                                >
                                    <title>{item.category}: {Math.round(percent)}%</title>
                                </circle>
                            );
                        })}
                    </svg>
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>Expenses</div>
                        <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--color-text-primary)' }}>
                            ₹{total.toLocaleString()}
                        </div>
                    </div>
                </div>

                {/* Legend */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', flex: 1, minWidth: '150px' }}>
                    {data.slice(0, 5).map((item, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color, display: 'inline-block', flexShrink: 0 }}></span>
                            <span style={{ color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.category}</span>
                            <span style={{ color: 'var(--color-text-secondary)', marginLeft: 'auto', fontWeight: 'var(--font-medium)' }}>{Math.round((item.amount / total) * 100)}%</span>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
};

export default CategoryBreakdown;
