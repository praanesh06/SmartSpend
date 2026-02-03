import React from 'react';

const SpendingTrendChart = ({ data = [], selectedMonth, onMonthChange }) => {
    const [hoveredPoint, setHoveredPoint] = React.useState(null);

    const isEmpty = !data.length;
    const width = 600;
    const height = 200;
    const padding = 30;

    // Find max value logic needs fallback
    const maxVal = isEmpty ? 100 : Math.max(...data.map(d => d.amount), 100);

    // Calculate points (handle empty)
    const points = isEmpty ? "" : data.map((d, i) => {
        const x = (i / (data.length - 1 || 1)) * (width - 2 * padding) + padding;
        const y = height - padding - (d.amount / maxVal) * (height - 2 * padding);
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="dashboard-card animate-slide-up">
            <div className="chart-header">
                <h3 className="card-title" style={{ marginBottom: 0 }}>Spending Trend</h3>
                <input
                    type="month"
                    className="month-selector"
                    value={selectedMonth}
                    onChange={(e) => onMonthChange(e.target.value)}
                />
            </div>

            <div className="chart-container" style={{ height: '200px', width: '100%', overflow: 'visible', position: 'relative' }}>
                {isEmpty ? (
                    <div className="empty-state">
                        <p>No data available for this month</p>
                    </div>
                ) : (
                    <>
                        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                            {/* Grid lines */}
                            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="var(--gray-100)" strokeWidth="1" />

                            {/* Trend Line */}
                            <polyline
                                fill="none"
                                stroke="var(--color-accent-primary)"
                                strokeWidth="3"
                                points={points}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ transition: 'all 0.3s ease' }}
                            />

                            {/* Area Fill */}
                            <polygon
                                fill="var(--color-accent-primary)"
                                fillOpacity="0.05"
                                points={`${padding},${height - padding} ${points} ${width - padding},${height - padding}`}
                                style={{ transition: 'all 0.3s ease' }}
                            />

                            {/* Data Points */}
                            {data.map((d, i) => {
                                const x = (i / (data.length - 1 || 1)) * (width - 2 * padding) + padding;
                                const y = height - padding - (d.amount / maxVal) * (height - 2 * padding);

                                return (
                                    <g key={i}>
                                        <circle
                                            cx={x} cy={y} r="12" fill="transparent"
                                            onMouseEnter={() => setHoveredPoint({ x, y, ...d })}
                                            onMouseLeave={() => setHoveredPoint(null)}
                                            style={{ cursor: 'pointer' }}
                                        />
                                        <circle
                                            cx={x} cy={y} r={hoveredPoint && hoveredPoint.label === d.label ? 5 : 0}
                                            fill="var(--color-accent-primary)"
                                            style={{ transition: 'r 0.2s', pointerEvents: 'none' }}
                                        />
                                    </g>
                                );
                            })}
                        </svg>

                        {/* Tooltip Overlay */}
                        {hoveredPoint && (
                            <div style={{
                                position: 'absolute',
                                left: `${(hoveredPoint.x / width) * 100}%`,
                                top: `${(hoveredPoint.y / height) * 100}%`,
                                transform: 'translate(-50%, -120%)',
                                backgroundColor: 'var(--gray-900)',
                                color: 'white',
                                padding: 'var(--space-2) var(--space-3)',
                                borderRadius: 'var(--radius-base)',
                                fontSize: 'var(--text-xs)',
                                pointerEvents: 'none',
                                whiteSpace: 'nowrap',
                                zIndex: 10,
                                boxShadow: 'var(--shadow-lg)'
                            }}>
                                <div style={{ fontWeight: 'var(--font-bold)', marginBottom: '2px' }}>Day {hoveredPoint.label}</div>
                                <div style={{ color: 'var(--gray-300)' }}>₹{hoveredPoint.amount.toLocaleString()}</div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default SpendingTrendChart;
