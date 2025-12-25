import React, { useState, useEffect } from 'react';
import { getLocalIP, getPublicIP } from '../api';

const DuckDNSCard = ({ status }) => {
    const isRunning = status?.running;
    const lastUpdate = status?.lastUpdate || 'Never';
    const [localIp, setLocalIp] = useState('...');
    const [publicIp, setPublicIp] = useState('...');
    const [showDomains, setShowDomains] = useState(false);

    useEffect(() => {
        const fetchIPs = async () => {
            const l = await getLocalIP();
            const p = await getPublicIP();
            setLocalIp(l);
            setPublicIp(p);
        };
        fetchIPs();
    }, []);

    const domains = status?.domains ? status.domains.split(',') : [];

    return (
        <div className="card status_card" style={{ position: 'relative' }}>
            <div style={{ flex: 1 }}>
                <div className="status_label">DuckDNS Service</div>
                <div className="status_value" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isRunning ? 'Running' : 'Stopped'}
                    <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: '10px', background: isRunning ? 'var(--accent-green)' : 'var(--accent-red)', color: '#000' }}>
                        {isRunning ? 'ON' : 'OFF'}
                    </span>
                </div>

                <div style={{ marginTop: '15px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>Local IP</div>
                        <div style={{ fontSize: '0.9rem', fontFamily: 'monospace' }}>{localIp}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>Public IP</div>
                        <div style={{ fontSize: '0.9rem', fontFamily: 'monospace', color: 'var(--accent-green)' }}>{publicIp}</div>
                    </div>
                </div>
            </div>

            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                    <div className={`status_indicator`} style={{ color: isRunning ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 'bold' }}>
                        {isRunning ? 'IP Synced' : 'Inactive'}
                    </div>
                    <div className="status_label" style={{ fontSize: '0.7rem' }}>Last: {new Date(lastUpdate).toLocaleTimeString()}</div>
                </div>

                <button
                    className="btn"
                    style={{ fontSize: '0.7rem', padding: '4px 8px', border: '1px solid #444', marginTop: '10px' }}
                    onClick={() => setShowDomains(!showDomains)}
                >
                    {showDomains ? 'Hide Domains' : 'View Synced'}
                </button>
            </div>

            {showDomains && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    zIndex: 10,
                    background: '#2a2a2a',
                    padding: '10px',
                    borderRadius: '0 0 8px 8px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
                    border: '1px solid #444',
                    marginTop: '-5px'
                }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px', borderBottom: '1px solid #444', paddingBottom: '3px' }}>Synced Subdomains:</div>
                    {domains.length > 0 ? (
                        <ul style={{ margin: 0, padding: '0 0 0 15px', fontSize: '0.8rem', color: 'var(--accent-green)' }}>
                            {domains.map(d => <li key={d}>{d}</li>)}
                        </ul>
                    ) : (
                        <div style={{ fontSize: '0.8rem', opacity: 0.5 }}>No domains configured</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DuckDNSCard;
