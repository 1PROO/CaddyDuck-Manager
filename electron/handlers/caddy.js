const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');
const { addLog } = require('../utils/logger');

const CADDYFILE_PATH = process.env.NODE_ENV === 'development'
    ? path.join(__dirname, '../../Caddyfile')
    : path.join(process.cwd(), 'Caddyfile');

let caddyProcess = null;

const getCaddyCommand = () => {
    if (process.env.NODE_ENV === 'development') return 'caddy';
    // In production, caddy.exe is in the same folder as the app executable
    const distFolder = path.dirname(process.execPath);
    const localCaddy = path.join(distFolder, 'caddy.exe');
    if (fs.existsSync(localCaddy)) return localCaddy;

    // Fallback to Caddyfile directory (for unpacked dev-like builds)
    const altCaddy = path.join(path.dirname(CADDYFILE_PATH), 'caddy.exe');
    return fs.existsSync(altCaddy) ? altCaddy : 'caddy';
};

const checkTLSStatus = (domain) => {
    try {
        const appData = process.env.APPDATA || (process.platform === 'darwin' ? process.env.HOME + '/Library/Application Support' : process.env.HOME + '/.local/share');
        const caddyDataDir = path.join(appData, 'Caddy', 'certificates');

        if (!fs.existsSync(caddyDataDir)) return false;

        // Caddy stores certs in subfolders: acme-v02.api.letsencrypt.org-directory/domain/domain.crt
        const issuers = fs.readdirSync(caddyDataDir);
        for (const issuer of issuers) {
            const domainDir = path.join(caddyDataDir, issuer, domain);
            if (fs.existsSync(domainDir)) {
                const files = fs.readdirSync(domainDir);
                if (files.some(f => f.endsWith('.crt') || f.endsWith('.json'))) return true;
            }
        }
    } catch (e) {
        return false;
    }
    return false;
};

const startCaddy = () => {
    if (caddyProcess) return;

    const cmd = getCaddyCommand();
    const args = ['run', '--config', CADDYFILE_PATH, '--adapter', 'caddyfile'];

    addLog(`Starting Caddy: ${cmd} ${args.join(' ')}`, 'INFO');

    try {
        caddyProcess = spawn(cmd, args);

        caddyProcess.stdout.on('data', (data) => {
            addLog(`Caddy: ${data.toString().trim()}`, 'INFO');
        });

        caddyProcess.stderr.on('data', (data) => {
            const msg = data.toString().trim();
            addLog(`Caddy: ${msg}`, msg.includes('ERROR') ? 'ERROR' : 'INFO');
        });

        caddyProcess.on('close', (code) => {
            addLog(`Caddy process exited with code ${code}`, 'WARN');
            caddyProcess = null;
        });

        caddyProcess.on('error', (err) => {
            addLog(`Failed to start Caddy: ${err.message}`, 'ERROR');
            caddyProcess = null;
        });

    } catch (e) {
        addLog(`Error spawning Caddy: ${e.message}`, 'ERROR');
    }
};

const stopCaddy = () => {
    if (caddyProcess) {
        caddyProcess.kill();
        caddyProcess = null;
        addLog('Caddy process stopped.', 'INFO');
    }
};

const getCaddyStatus = () => {
    return !!caddyProcess;
};

const reloadCaddy = async () => {
    return new Promise((resolve, reject) => {
        const cmd = getCaddyCommand();
        addLog('Reloading Caddy Configuration...', 'INFO');
        exec(`"${cmd}" reload --config "${CADDYFILE_PATH}"`, (error, stdout, stderr) => {
            if (error) {
                addLog(`Reload failed: ${stderr}`, 'ERROR');
                reject(error);
            } else {
                addLog('Reload success.', 'SUCCESS');
                resolve();
            }
        });
    });
};

const readConfig = () => {
    if (!fs.existsSync(CADDYFILE_PATH)) return [];
    try {
        const content = fs.readFileSync(CADDYFILE_PATH, 'utf8');
        const proxies = [];
        const seenDomains = new Set();
        const lines = content.split('\n');

        let currentDomain = null;

        lines.forEach(line => {
            line = line.trim();
            if (line.endsWith('{') && !line.startsWith('admin') && line.length > 1) {
                let domain = line.replace('{', '').trim();
                domain = domain.replace(/^https?:\/\//, ''); // Strip protocol
                currentDomain = domain;
            } else if (line.startsWith('reverse_proxy') && currentDomain) {
                if (!seenDomains.has(currentDomain)) {
                    const parts = line.split(/\s+/);
                    const target = parts[parts.length - 1];
                    const port = target.split(':').pop();

                    proxies.push({
                        domain: currentDomain,
                        port,
                        target,
                        sslActive: checkTLSStatus(currentDomain)
                    });
                    seenDomains.add(currentDomain);
                }
                currentDomain = null;
            } else if (line === '}') {
                currentDomain = null;
            }
        });
        return proxies;
    } catch (e) {
        addLog(`Error reading Caddyfile: ${e.message}`, 'ERROR');
        return [];
    }
};

const addProxy = async (domain, port) => {
    let content = fs.existsSync(CADDYFILE_PATH) ? fs.readFileSync(CADDYFILE_PATH, 'utf8') : '';

    // Check if domain exists (loose check)
    if (content.includes(`${domain} {`)) throw new Error('Domain exists');

    const newBlock = `
http://${domain} {
    reverse_proxy 127.0.0.1:${port}
}

https://${domain} {
    tls {
        on_demand
    }
    reverse_proxy 127.0.0.1:${port}
}
`;
    fs.appendFileSync(CADDYFILE_PATH, newBlock);
    addLog(`Added proxy: ${domain} -> ${port} (HTTP+HTTPS)`, 'INFO');

    if (caddyProcess) await reloadCaddy();
    else startCaddy();
};

const removeProxy = async (domain) => {
    if (!fs.existsSync(CADDYFILE_PATH)) return;
    let content = fs.readFileSync(CADDYFILE_PATH, 'utf8');

    // Remove all blocks associated with this domain (http, https, or plain)
    const blocksToRemove = [
        new RegExp(`http://${domain}\\s*\\{[\\s\\S]*?\\}`, 'g'),
        new RegExp(`https://${domain}\\s*\\{[\\s\\S]*?\\}`, 'g'),
        new RegExp(`^${domain}\\s*\\{[\\s\\S]*?\\}`, 'gm')
    ];

    let newContent = content;
    blocksToRemove.forEach(regex => {
        newContent = newContent.replace(regex, '');
    });

    newContent = newContent.trim();
    fs.writeFileSync(CADDYFILE_PATH, newContent + '\n');
    addLog(`Removed proxy: ${domain}`, 'INFO');

    if (caddyProcess) await reloadCaddy();
};

const editProxy = async (oldDomain, newDomain, newPort) => {
    await removeProxy(oldDomain);
    await addProxy(newDomain, newPort);
};

const getCaddyfileContent = () => {
    if (!fs.existsSync(CADDYFILE_PATH)) return '';
    return fs.readFileSync(CADDYFILE_PATH, 'utf8');
};

const saveCaddyfile = async (content) => {
    try {
        fs.writeFileSync(CADDYFILE_PATH, content);
        addLog('Caddyfile raw update saved.', 'SUCCESS');
        if (caddyProcess) await reloadCaddy();
    } catch (error) {
        addLog(`Failed to save Caddyfile: ${error.message}`, 'ERROR');
        throw error;
    }
};

module.exports = {
    readConfig, addProxy, removeProxy, editProxy,
    startCaddy, stopCaddy, getCaddyStatus, reloadCaddy,
    getCaddyfileContent, saveCaddyfile
};
