import React, { useState, useEffect } from 'react';
import { getPorts, killProcess } from '../api';

const SmartTools = () => {
    const [ports, setPorts] = useState([]);
    const [loading, setLoading] = useState(false);

    const scanPorts = async () => {
        setLoading(true);
        try {
            const data = await getPorts();
            setPorts(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        scanPorts();
    }, []);

    const handleKill = async (pid) => {
        if (window.confirm(`Are you sure you want to kill process PID ${pid}?`)) {
            await killProcess(pid);
            await scanPorts();
        }
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h2>Smart Port Scanner</h2>
                <button className="btn btn_primary" onClick={scanPorts} disabled={loading}>
                    {loading ? 'Scanning...' : 'Refresh Scan'}
                </button>
            </div>

            <table className="proxy_table">
                <thead>
                    <tr>
                        <th>Process Name</th>
                        <th>PID</th>
                        <th>Port</th>
                        <th>Protocol</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {ports.length === 0 ? (
                        <tr><td colSpan="5" style={{ textAlign: 'center' }}>No listening ports found (or permission denied)</td></tr>
                    ) : (
                        ports.map(p => (
                            <tr key={`${p.pid}-${p.port}`}>
                                <td>{p.name}</td>
                                <td>{p.pid}</td>
                                <td style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>{p.port}</td>
                                <td>{p.protocol}</td>
                                <td>
                                    <button className="btn btn_danger" onClick={() => handleKill(p.pid)}>Kill Process</button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default SmartTools;
