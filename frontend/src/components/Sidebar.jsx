import React from 'react';

const Sidebar = ({ activeTab, setActiveTab }) => {
    return (
        <div className="sidebar">
            <div className="sidebar_title">
                <span>🦆</span> Caddy & Duck
            </div>
            <div className={`nav_item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
                Dashboard
            </div>
            <div className={`nav_item ${activeTab === 'duckdns' ? 'active' : ''}`} onClick={() => setActiveTab('duckdns')}>
                DuckDNS Settings
            </div>
            <div className={`nav_item ${activeTab === 'tools' ? 'active' : ''}`} onClick={() => setActiveTab('tools')}>
                Smart Tools
            </div>
        </div>
    );
};

export default Sidebar;
