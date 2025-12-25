import React, { useState, useEffect } from 'react';

const EditProxyModal = ({ isOpen, onClose, onSave, proxyData }) => {
    const [domain, setDomain] = useState('');
    const [port, setPort] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (proxyData) {
            setDomain(proxyData.domain);
            setPort(proxyData.port);
        }
    }, [proxyData]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await onSave(proxyData.domain, domain, port);
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal_overlay">
            <div className="modal_content">
                <h2 style={{ marginTop: 0 }}>Edit Service</h2>
                {error && <div style={{ color: 'var(--accent-red)', marginBottom: '10px' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form_group">
                        <label>Domain Name</label>
                        <input
                            value={domain}
                            onChange={(e) => setDomain(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form_group">
                        <label>Target Port</label>
                        <input
                            value={port}
                            onChange={(e) => setPort(e.target.value)}
                            required
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button type="button" className="btn" onClick={onClose} style={{ color: '#fff' }}>Cancel</button>
                        <button type="submit" className="btn btn_primary" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProxyModal;
