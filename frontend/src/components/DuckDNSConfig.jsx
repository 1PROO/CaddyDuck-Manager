import React, { useState, useEffect } from 'react';
import { getDuckConfig, saveDuckConfig, forceDuckUpdate, getPublicIP, getLocalIP } from '../api';

const DuckDNSConfig = () => {
    const [token, setToken] = useState('');
    const [showToken, setShowToken] = useState(false);
    const [subdomains, setSubdomains] = useState([]);
    const [publicIp, setPublicIp] = useState('Loading...');
    const [localIp, setLocalIp] = useState('Loading...');
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const config = await getDuckConfig();
        setToken(config.duckdns_token || '');

        if (config.domains) {
            const domainArray = config.domains.split(',')
                .map(d => d.replace('.duckdns.org', '').trim())
                .filter(d => d !== '');
            setSubdomains(domainArray);
        } else {
            setSubdomains(['']);
        }

        const pIp = await getPublicIP();
        setPublicIp(pIp);

        const lIp = await getLocalIP();
        setLocalIp(lIp);
    };

    const handleAddSubdomain = () => {
        setSubdomains([...subdomains, '']);
    };

    const handleRemoveSubdomain = (index) => {
        const newSubs = subdomains.filter((_, i) => i !== index);
        setSubdomains(newSubs.length > 0 ? newSubs : ['']);
    };

    const handleSubdomainChange = (index, value) => {
        const newSubs = [...subdomains];
        newSubs[index] = value.replace('.duckdns.org', '').trim();
        setSubdomains(newSubs);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setMessage('Saving...');
        try {
            const domainsString = subdomains
                .filter(s => s.trim() !== '')
                .map(s => `${s.trim()}.duckdns.org`)
                .join(',');

            await saveDuckConfig(token, domainsString);
            setMessage('Configuration saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (e) {
            setMessage('Error saving configuration.');
        }
    };

    const handleForceUpdate = async () => {
        setMessage('Updating DuckDNS...');
        await forceDuckUpdate();
        setMessage('Update command sent to DuckDNS.');
        setTimeout(() => setMessage(''), 3000);
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                    🦆 DuckDNS Settings
                </h2>
                <a
                    href="https://www.duckdns.org"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                        fontSize: '0.8rem',
                        color: 'var(--accent-green)',
                        textDecoration: 'none',
                        border: '1px solid var(--accent-green)',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                    }}
                >
                    🌐 Create Account / Token
                </a>
            </div>

            {/* IP Info Section */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '15px',
                marginBottom: '30px'
            }}>
                <div style={{ background: '#222', padding: '15px', borderRadius: '8px', borderLeft: '4px solid var(--accent-green)' }}>
                    <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '5px', textTransform: 'uppercase' }}>Public IP Address</div>
                    <div style={{ color: 'var(--accent-green)', fontFamily: 'monospace', fontSize: '1.2rem', fontWeight: 'bold' }}>{publicIp}</div>
                </div>
                <div style={{ background: '#222', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #444' }}>
                    <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '5px', textTransform: 'uppercase' }}>Local IP Address</div>
                    <div style={{ color: '#fff', fontFamily: 'monospace', fontSize: '1.2rem', fontWeight: 'bold' }}>{localIp}</div>
                </div>
            </div>

            <form onSubmit={handleSave}>
                {/* Token Section */}
                <div className="form_group">
                    <label>DuckDNS Token</label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <input
                            type={showToken ? 'text' : 'password'}
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                            placeholder="Your DuckDNS Token"
                            style={{ paddingRight: '45px', fontFamily: 'monospace' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowToken(!showToken)}
                            style={{
                                position: 'absolute',
                                right: '10px',
                                background: 'transparent',
                                border: 'none',
                                color: '#888',
                                cursor: 'pointer',
                                fontSize: '1.2rem'
                            }}
                            title={showToken ? "Hide Token" : "Show Token"}
                        >
                            {showToken ? '👁️' : '🔒'}
                        </button>
                    </div>
                </div>

                {/* Subdomains Section */}
                <div className="form_group" style={{ marginTop: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <label style={{ margin: 0 }}>Active Subdomains</label>
                        <button
                            type="button"
                            className="btn"
                            onClick={handleAddSubdomain}
                            style={{ padding: '4px 12px', fontSize: '0.8rem', background: '#333' }}
                        >
                            + Add New
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {subdomains.map((sub, index) => (
                            <div key={index} style={{ display: 'flex', alignItems: 'center', background: '#252525', borderRadius: '6px', padding: '2px 10px' }}>
                                <input
                                    type="text"
                                    value={sub}
                                    onChange={(e) => handleSubdomainChange(index, e.target.value)}
                                    placeholder="subdomain"
                                    style={{ border: 'none', background: 'transparent', flex: 1, padding: '10px 5px' }}
                                />
                                <span style={{ opacity: 0.5, fontSize: '0.9rem', marginRight: '10px' }}>.duckdns.org</span>
                                <button
                                    type="button"
                                    onClick={() => handleRemoveSubdomain(index)}
                                    style={{
                                        background: 'rgba(255,0,0,0.1)',
                                        border: 'none',
                                        color: '#ff4444',
                                        cursor: 'pointer',
                                        borderRadius: '4px',
                                        padding: '5px 8px',
                                        fontSize: '0.9rem'
                                    }}
                                    title="Delete Subdomain"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                    <button type="submit" className="btn btn_primary" style={{ flex: 2 }}>
                        ✅ Save Configuration
                    </button>
                    <button type="button" className="btn" style={{ flex: 1, border: '1px solid #444' }} onClick={handleForceUpdate}>
                        🔄 Force Sync
                    </button>
                </div>

                {message && (
                    <div style={{
                        marginTop: '20px',
                        padding: '12px',
                        borderRadius: '6px',
                        background: 'rgba(50, 255, 50, 0.1)',
                        color: 'var(--accent-green)',
                        textAlign: 'center',
                        fontSize: '0.9rem',
                        border: '1px solid rgba(50, 255, 50, 0.2)'
                    }}>
                        {message}
                    </div>
                )}
            </form>
        </div>
    );
};

export default DuckDNSConfig;
