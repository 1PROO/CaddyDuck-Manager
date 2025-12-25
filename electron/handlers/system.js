const os = require('os');
const { exec } = require('child_process');
const { addLog } = require('../utils/logger');

const getLocalIP = () => {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return '127.0.0.1';
};

const getProcessList = () => {
    return new Promise((resolve) => {
        exec('tasklist /NH /FO CSV', (err, stdout) => {
            if (err) return resolve([]);
            const lines = stdout.split('\r\n');
            const processes = lines.map(line => {
                const parts = line.split('","');
                if (parts.length < 2) return null;
                return {
                    name: parts[0].replace('"', ''),
                    pid: parts[1]
                };
            }).filter(Boolean);
            resolve(processes);
        });
    });
};

const getListeningPorts = () => {
    return new Promise(async (resolve) => {
        const processes = await getProcessList();

        exec('netstat -ano | findstr LISTENING', (err, stdout) => {
            if (err) return resolve([]);

            const lines = stdout.split('\r\n');
            const ports = [];
            const seen = new Set();

            lines.forEach(line => {
                const parts = line.trim().split(/\s+/);
                if (parts.length < 4) return;

                const localAddr = parts[1];
                const port = localAddr.split(':').pop();
                const pid = parts[4];
                const protocol = parts[0];

                if (!seen.has(port)) {
                    const proc = processes.find(p => p.pid === pid);
                    ports.push({
                        port,
                        pid,
                        name: proc ? proc.name : 'Unknown',
                        protocol
                    });
                    seen.add(port);
                }
            });
            resolve(ports);
        });
    });
};

const killProcess = (pid) => {
    return new Promise((resolve, reject) => {
        exec(`taskkill /F /PID ${pid}`, (err, stdout, stderr) => {
            if (err) {
                addLog(`Failed to kill process ${pid}: ${stderr}`, 'ERROR');
                reject(err);
            } else {
                addLog(`Process ${pid} killed successfully.`, 'SUCCESS');
                resolve(stdout);
            }
        });
    });
};

module.exports = { getListeningPorts, killProcess, getLocalIP };
