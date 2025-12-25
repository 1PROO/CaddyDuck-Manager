export const getStatus = async () => {
    if (window.electron) return window.electron.getStatus();
    return { running: false, lastUpdate: 'N/A' };
};

export const getCaddyStatus = async () => {
    if (window.electron) return window.electron.getCaddyStatus();
    return false;
};

export const getLogs = async () => {
    if (window.electron) return window.electron.getLogs();
    return [];
};

export const getProxies = async () => {
    if (window.electron) return window.electron.getProxies();
    return [];
};

export const addProxy = async (domain, port) => {
    if (window.electron) return window.electron.addProxy(domain, port);
    throw new Error("Electron API not available");
};

export const deleteProxy = async (domain) => {
    if (window.electron) return window.electron.deleteProxy(domain);
    throw new Error("Electron API not available");
};

export const editProxy = async (oldDomain, newDomain, newPort) => {
    if (window.electron) return window.electron.editProxy(oldDomain, newDomain, newPort);
    throw new Error("Electron API not available");
};

export const startCaddy = () => window.electron?.startCaddy();
export const stopCaddy = () => window.electron?.stopCaddy();

// DuckDNS & Tools
export const getDuckConfig = async () => window.electron?.getDuckConfig() || {};
export const saveDuckConfig = async (token, domains) => window.electron?.saveDuckConfig(token, domains);
export const forceDuckUpdate = () => window.electron?.forceDuckUpdate();
export const getPublicIP = async () => window.electron?.getPublicIP() || 'Unknown';

// Smart Tools
export const getPorts = async () => window.electron?.getPorts() || [];
export const killProcess = async (pid) => window.electron?.killProcess(pid);
export const getLocalIP = async () => window.electron?.getLocalIP() || '127.0.0.1';

// Raw Editor
export const getCaddyfile = async () => window.electron?.getCaddyfile() || '';
export const saveCaddyfile = async (content) => window.electron?.saveCaddyfile(content);

export const onNewLog = (callback) => {
    if (window.electron) window.electron.onNewLog(callback);
};
