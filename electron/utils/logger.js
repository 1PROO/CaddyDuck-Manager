const logs = [];
const MAX_LOGS = 100;

let mainWindow = null;

const setMainWindow = (win) => {
    mainWindow = win;
};

const addLog = (message, type = 'INFO') => {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] [${type}] ${message}`;
    console.log(logEntry); // Still log to terminal

    logs.unshift(logEntry);
    if (logs.length > MAX_LOGS) logs.pop();

    if (mainWindow) {
        mainWindow.webContents.send('new-log', logEntry);
    }
};

const getLogs = () => logs;

module.exports = { addLog, getLogs, setMainWindow };
