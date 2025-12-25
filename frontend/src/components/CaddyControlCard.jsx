import React from 'react';

const CaddyControlCard = ({ isRunning, onStart, onStop }) => {
    return (
        <div className="card status_card">
            <div>
                <div className="status_label">Caddy Server</div>
                <div className="status_value">
                    {isRunning ? 'Running' : 'Stopped'}
                </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div className="status_indicator" style={{ color: isRunning ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {isRunning ? '●' : '○'}
                </div>
                {isRunning ? (
                    <button className="btn btn_danger" onClick={onStop}>Stop</button>
                ) : (
                    <button className="btn btn_primary" onClick={onStart}>Start</button>
                )}
            </div>
        </div>
    );
};

export default CaddyControlCard;
