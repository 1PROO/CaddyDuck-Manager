const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    // Caddy
    getCaddyStatus: () => ipcRenderer.invoke('getCaddyStatus'),
    startCaddy: () => ipcRenderer.invoke('startCaddy'),
    stopCaddy: () => ipcRenderer.invoke('stopCaddy'),
    getProxies: () => ipcRenderer.invoke('getProxies'),
    addProxy: (domain, port) => ipcRenderer.invoke('addProxy', domain, port),
    deleteProxy: (domain) => ipcRenderer.invoke('deleteProxy', domain),
    editProxy: (oldDomain, newDomain, newPort) => ipcRenderer.invoke('editProxy', oldDomain, newDomain, newPort),
    getCaddyfile: () => ipcRenderer.invoke('getCaddyfile'),
    saveCaddyfile: (content) => ipcRenderer.invoke('saveCaddyfile', content),

    // DuckDNS
    getDuckConfig: () => ipcRenderer.invoke('getDuckConfig'),
    saveDuckConfig: (token, domains) => ipcRenderer.invoke('saveDuckConfig', token, domains),
    forceDuckUpdate: () => ipcRenderer.invoke('forceDuckUpdate'),
    getPublicIP: () => ipcRenderer.invoke('getPublicIP'),
    getStatus: () => ipcRenderer.invoke('getStatus'),

    // Tools
    getPorts: () => ipcRenderer.invoke('getPorts'),
    killProcess: (pid) => ipcRenderer.invoke('killProcess', pid),
    getLocalIP: () => ipcRenderer.invoke('getLocalIP'),

    // Logs
    getLogs: () => ipcRenderer.invoke('getLogs'),
    onNewLog: (callback) => ipcRenderer.on('new-log', (e, log) => callback(log))
});
