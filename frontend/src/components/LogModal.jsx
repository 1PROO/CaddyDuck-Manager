import React from 'react';
import LogConsole from './LogConsole';

const LogModal = ({ isOpen, onClose, logs }) => {
    if (!isOpen) return null;

    return (
        <div className="modal_overlay">
            <div className="modal_content" style={{ maxWidth: '900px', width: '95%', height: '80vh', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0 }}>System Logs</h2>
                    <button className="btn" onClick={onClose} style={{ color: '#fff' }}>Close</button>
                </div>
                <div style={{ flex: 1, overflow: 'hidden', marginTop: '15px' }}>
                    <LogConsole logs={logs} />
                </div>
            </div>
        </div>
    );
};

export default LogModal;
