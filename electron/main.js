const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const caddy = require('./handlers/caddy');
const duckdns = require('./handlers/duckdns');
const system = require('./handlers/system');
const { getLogs, setMainWindow } = require('./utils/logger');

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        backgroundColor: '#1a1a1a',
        icon: path.join(__dirname, '../icon.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    if (process.env.NODE_ENV === 'development') {
        win.loadURL('http://localhost:5173');
    } else {
        win.loadFile(path.join(__dirname, '../frontend/dist/index.html'));
    }

    setMainWindow(win);
}

app.whenReady().then(() => {
    createWindow();

    // Caddy Handlers
    ipcMain.handle('getCaddyStatus', () => caddy.getCaddyStatus());
    ipcMain.handle('startCaddy', () => {
        caddy.startCaddy();
        return true;
    });
    ipcMain.handle('stopCaddy', () => {
        caddy.stopCaddy();
        return true;
    });
    ipcMain.handle('getProxies', () => caddy.readConfig());
    ipcMain.handle('addProxy', (e, d, p) => caddy.addProxy(d, p));
    ipcMain.handle('deleteProxy', (e, d) => caddy.removeProxy(d));
    ipcMain.handle('editProxy', (e, od, nd, np) => caddy.editProxy(od, nd, np));
    ipcMain.handle('getCaddyfile', () => caddy.getCaddyfileContent());
    ipcMain.handle('saveCaddyfile', (e, content) => caddy.saveCaddyfile(content));

    // DuckDNS Handlers
    ipcMain.handle('getDuckConfig', () => duckdns.getConfig());
    ipcMain.handle('saveDuckConfig', (e, t, d) => duckdns.saveConfig(t, d));
    ipcMain.handle('forceDuckUpdate', () => duckdns.updateDuckDNS());
    ipcMain.handle('getPublicIP', () => duckdns.getPublicIP());
    ipcMain.handle('getStatus', () => duckdns.getServiceStatus());

    // Auto-start
    caddy.startCaddy();
    duckdns.startDuckDNSService();

    // System/Tools Handlers
    ipcMain.handle('getPorts', () => system.getListeningPorts());
    ipcMain.handle('killProcess', (e, pid) => system.killProcess(pid));
    ipcMain.handle('getLocalIP', () => system.getLocalIP());

    // Logs
    ipcMain.handle('getLogs', () => getLogs());

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        caddy.stopCaddy(); // Ensure Caddy stops when app closes
        app.quit();
    }
});
