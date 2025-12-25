import React from 'react';

const ProxyTable = ({ proxies, onDelete, onEdit }) => {
    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>Active Proxies</h3>
            </div>
            <table className="proxy_table">
                <thead>
                    <tr>
                        <th>Domain</th>
                        <th>Target Port</th>
                        <th>Status</th>
                        <th>SSL/TLS</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {proxies.length === 0 ? (
                        <tr><td colSpan="5" style={{ textAlign: 'center' }}>No proxies configured</td></tr>
                    ) : (
                        proxies.map((p) => (
                            <tr key={p.domain}>
                                <td><a href={`http://${p.domain}`} target="_blank" rel="noreferrer" style={{ color: '#fff' }}>{p.domain}</a></td>
                                <td>{p.port}</td>
                                <td><span style={{ color: 'var(--accent-green)' }}>● Online</span></td>
                                <td>
                                    {p.sslActive ? (
                                        <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <span style={{ fontSize: '1.1rem' }}>🔒</span> Active
                                        </span>
                                    ) : (
                                        <span style={{ color: '#888', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <span style={{ fontSize: '1.1rem' }}>⏳</span> Pending
                                        </span>
                                    )}
                                </td>
                                <td style={{ display: 'flex', gap: '5px' }}>
                                    <button className="btn" style={{ border: '1px solid #555', padding: '5px 10px' }} onClick={() => onEdit(p)}>Edit</button>
                                    <button className="btn btn_danger" onClick={() => onDelete(p.domain)}>Remove</button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default ProxyTable;
