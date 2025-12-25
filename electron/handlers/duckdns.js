const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { addLog } = require('../utils/logger');

const CONFIG_PATH = process.env.NODE_ENV === 'development'
    ? path.join(__dirname, '../../config.json')
    : path.join(process.cwd(), 'config.json');

let updateInterval = null;

const updateDuckDNS = async () => {
    let config;
    try {
        if (!fs.existsSync(CONFIG_PATH)) {
            addLog(`Config file not found at: ${CONFIG_PATH}`, 'ERROR');
            return;
        }
        config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    } catch (e) {
        addLog(`Error reading config: ${e.message}`, 'ERROR');
        return;
    }

    const { duckdns_token, domains } = config;

    if (!duckdns_token || !domains) {
        addLog('Missing DuckDNS token or domains in config.', 'WARN');
        return;
    }

    try {
        const url = `https://www.duckdns.org/update?domains=${domains}&token=${duckdns_token}&ip=`;
        const response = await axios.get(url);

        if (response.data === 'OK') {
            addLog(`DuckDNS update successful for: ${domains}`, 'SUCCESS');
        } else {
            addLog(`DuckDNS update failed: ${response.data}`, 'ERROR');
        }
    } catch (error) {
        addLog(`Network error updating DuckDNS: ${error.message}`, 'ERROR');
    }
};

const startDuckDNSService = () => {
    if (updateInterval) return;
    addLog('Starting DuckDNS update service...', 'INFO');
    updateDuckDNS(); // Initial run
    updateInterval = setInterval(updateDuckDNS, 5 * 60 * 1000); // Every 5 minutes
};

const stopDuckDNSService = () => {
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
        addLog('Stopped DuckDNS update service.', 'INFO');
    }
};

const getServiceStatus = () => {
    const config = getConfig();
    return {
        running: !!updateInterval,
        lastUpdate: new Date().toISOString(),
        domains: config.domains || ''
    };
};

const saveConfig = (token, domains) => {
    try {
        const config = { duckdns_token: token, domains: domains };
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
        addLog('DuckDNS configuration saved.', 'SUCCESS');
        updateDuckDNS();
    } catch (error) {
        addLog(`Failed to save config: ${error.message}`, 'ERROR');
        throw error;
    }
};

const getConfig = () => {
    if (!fs.existsSync(CONFIG_PATH)) return { duckdns_token: '', domains: '' };
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
};

const getPublicIP = async () => {
    try {
        const res = await axios.get('https://api.ipify.org?format=json');
        return res.data.ip;
    } catch (error) {
        return 'Unknown';
    }
};

module.exports = { startDuckDNSService, stopDuckDNSService, getServiceStatus, updateDuckDNS, saveConfig, getConfig, getPublicIP };
