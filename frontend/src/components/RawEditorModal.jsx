import React, { useState, useEffect } from 'react';
import { getCaddyfile, saveCaddyfile } from '../api';

const RawEditorModal = ({ isOpen, onClose }) => {
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadContent();
        }
    }, [isOpen]);

    const loadContent = async () => {
        const c = await getCaddyfile();
        setContent(c);
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            await saveCaddyfile(content);
            onClose();
            alert("Caddyfile saved & reloaded!");
        } catch (e) {
            alert("Error saving: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal_overlay">
            <div className="modal_content" style={{ maxWidth: '800px', width: '90%' }}>
                <h2 style={{ marginTop: 0 }}>Raw Caddyfile Editor</h2>
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    style={{
                        width: '100%',
                        height: '400px',
                        background: '#1e1e1e',
                        color: '#ddd',
                        fontFamily: 'monospace',
                        border: '1px solid #333',
                        padding: '10px'
                    }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '15px' }}>
                    <button className="btn" onClick={onClose}>Cancel</button>
                    <button className="btn btn_primary" onClick={handleSave} disabled={loading}>
                        {loading ? 'Saving...' : 'Save & Reload'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RawEditorModal;
