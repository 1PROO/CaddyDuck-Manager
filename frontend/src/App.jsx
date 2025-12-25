import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DuckDNSCard from './components/DuckDNSCard';
import CaddyControlCard from './components/CaddyControlCard';
import ProxyTable from './components/ProxyTable';
import AddProxyModal from './components/AddProxyModal';
import EditProxyModal from './components/EditProxyModal';
import RawEditorModal from './components/RawEditorModal';
import LogModal from './components/LogModal';
import DuckDNSConfig from './components/DuckDNSConfig';
import SmartTools from './components/SmartTools';

import {
    getStatus, getLogs, getProxies, addProxy, deleteProxy,
    onNewLog, editProxy, startCaddy, stopCaddy, getCaddyStatus
} from './api';

function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [duckStatus, setDuckStatus] = useState(null);
    const [caddyRunning, setCaddyRunning] = useState(false);
    const [proxies, setProxies] = useState([]);
    const [logs, setLogs] = useState([]);

    // Modals
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isRawEditorOpen, setIsRawEditorOpen] = useState(false);
    const [isLogModalOpen, setIsLogModalOpen] = useState(false);
    const [editingProxy, setEditingProxy] = useState(null);

    const fetchData = async () => {
        try {
            const s = await getStatus();
            setDuckStatus(s);

            const c = await getCaddyStatus();
            setCaddyRunning(c);

            const p = await getProxies();
            setProxies(p);

            const l = await getLogs();
            if (l.length > logs.length) setLogs(l);
        } catch (e) {
            console.error("Failed to fetch data", e);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 3000);

        onNewLog((log) => {
            setLogs(prev => [log, ...prev].slice(0, 100));
        });

        return () => clearInterval(interval);
    }, []);

    const handleAddProxy = async (domain, port) => {
        await addProxy(domain, port);
        await fetchData();
    };

    const handleEditProxy = async (oldDomain, newDomain, newPort) => {
        await editProxy(oldDomain, newDomain, newPort);
        await fetchData();
    };

    const handleDeleteProxy = async (domain) => {
        if (window.confirm(`Are you sure you want to remove ${domain}?`)) {
            await deleteProxy(domain);
            await fetchData();
        }
    };

    const openEditModal = (proxy) => {
        setEditingProxy(proxy);
        setIsEditModalOpen(true);
    };

    const handleStartCaddy = async () => {
        await startCaddy();
        await fetchData();
    };

    const handleStopCaddy = async () => {
        await stopCaddy();
        await fetchData();
    };

    return (
        <div className="app_container">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            <div className="main_content">
                <div className="top_bar" style={{ display: 'flex', justifyContent: 'flex-end', padding: '10px 0' }}>
                    <button className="btn" style={{ background: '#333' }} onClick={() => setIsLogModalOpen(true)}>
                        📜 Show System Logs
                    </button>
                </div>

                {activeTab === 'dashboard' && (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2>Dashboard</h2>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button className="btn" style={{ border: '1px solid #555' }} onClick={() => setIsRawEditorOpen(true)}>
                                    📝 Advanced Editor
                                </button>
                                <button className="btn btn_primary" onClick={() => setIsAddModalOpen(true)}>
                                    + Add New Service
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <DuckDNSCard status={duckStatus} />
                            <CaddyControlCard
                                isRunning={caddyRunning}
                                onStart={handleStartCaddy}
                                onStop={handleStopCaddy}
                            />
                        </div>

                        <ProxyTable
                            proxies={proxies}
                            onDelete={handleDeleteProxy}
                            onEdit={openEditModal}
                        />
                    </>
                )}

                {activeTab === 'duckdns' && <DuckDNSConfig />}

                {activeTab === 'tools' && <SmartTools />}
            </div>

            {/* Modals */}
            <AddProxyModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddProxy}
            />

            <EditProxyModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSave={handleEditProxy}
                proxyData={editingProxy}
            />

            <RawEditorModal
                isOpen={isRawEditorOpen}
                onClose={() => setIsRawEditorOpen(false)}
            />

            <LogModal
                isOpen={isLogModalOpen}
                onClose={() => setIsLogModalOpen(false)}
                logs={logs}
            />
        </div>
    );
}

export default App;
