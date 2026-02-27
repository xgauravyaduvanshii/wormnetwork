const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { SocksProxyAgent } = require('socks-proxy-agent');
const https = require('https');

const app = express();
app.use(cors());
app.use(express.json());

const LOCAL_PORT = 3001;
const TUNNEL_PORT = 1080;
const PROXY_URL = `socks5h://127.0.0.1:${TUNNEL_PORT}`;

let tunnelProcess = null;
let tunnelKeyPath = null;
let currentToken = null;
let currentServer = null;

// Download State Tracking
let activeDownloads = {};

app.use('/downloads', express.static(path.join(__dirname, 'downloads')));

// Create downloads directory if not exists
const dlDir = path.join(__dirname, 'downloads');
if (!fs.existsSync(dlDir)) {
    fs.mkdirSync(dlDir);
}

const BACKEND_URL = 'http://localhost:4000/api';

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        // Step 1: Authenticate against the big remote Control Server
        const authRes = await axios.post(`${BACKEND_URL}/auth/login`, { username, password });
        currentToken = authRes.data.token;

        // Step 2: Grab the assigned edge EC2 node for this user
        const tunnelRes = await axios.get(`${BACKEND_URL}/client/tunnel`, {
            headers: { Authorization: `Bearer ${currentToken}` }
        });
        currentServer = tunnelRes.data.server;

        res.json({ message: 'Login complete', server: currentServer.name });
    } catch (e) {
        res.status(401).json({ error: e.response?.data?.error || 'Authentication failed' });
    }
});

// Replace with dynamic logic from remote backend as needed
// Hardcoding the default server the user provided for UI demonstration
const defaultServer = {
    ip_address: '16.170.159.99',
    ssh_port: 22,
    ssh_username: 'ubuntu',
    ssh_password: 'Wife@9695', // Used if key fails
    ssh_private_key: `-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA0XyxYpDZMe8vUlL5WYGki9ZJB2NF1YMagG/yfv/2e7hZZJc7
azX/qXOlKztCWJLLT88ki4GiiL0bD+y3pSviHRBd/YedmyRTWz+IBGoftJhzhXCS
Y+1Mvtbdzdn2R2+ujqqvyqcwNPOJ94AG5RiOD9UYE50XX4ON0M58ekFhRYs4kura
GsK7xTbI1aMXjf3BliOwPePKDsklxeGnBEWePyl+5y0N/AHv/9bCbeK7RlGLd6a2
8QgvI6KE28A47B/3E3LP8erkjK2s+kO0D99zd6UmDom3vLmmYcBoGFG8uNhWqrge
psWWF8oLlOeOHDhnmx2KAEG6nnfXhAGnY9SWQwIDAQABAoIBAQCIHydAbfDD8rDk
JIhkMcqTFv3DMC2bjKI23QdMoNQwFlz38REqHB9xo3Sq/8mftlsoE+iiQe00PvUL
xvyZ9kbqLc11RZ8SxWrouwKOI8tQVVOTXM+y4Opig0oDTeMrDhX2HFE4NKUtcyau
TWGtkeQVw5jufcBHTztieBoIct1bCusSNt+KvQbsFEps+0/JrTxhMkhzBLzxPdO0
RQ525N5NDN5xyADhm0igLpl8La98SxCEhafGnVRTq1lFHvmtvxdr/b/IxSp3paUj
2FUPUfVKM5gwnEqZ1cqwL9rIKbbe/ET+XLCtdvsaMJTAJAzdGUsmS6W/5kcVIBzn
i9l7mNQ5AoGBAPtjP5g+Inswm6KpvaqjsBDisaRMfPg+EItHCH28/KHWtQlou5ja
qOupBgZvxq8ylCb08cnN/4F7+9iL6PLpz+zRsfN6hb0G+l8zpHqY1G5qFLAqVF86
5Dh8FdpCagUSljecwLMnCWxgihOZP208nWw90fwhxROrBD6Ypa0qw7N1AoGBANVU
o9vLdznMgwQRCdIMAPuq+KcFHkXhLQ1+usApW5o4+yTPQNCAYfRk0JeR+sT9vYtG
duLCZfcafaaj5G8RvVQHkSSpVUClPfqAZIjilrq/80+2DJSXZo/bM/QGaj65SjT3
/YV3veQPOWLt7XuusFbbJCeMylbF6ciLaT6hlIPXAoGAGBym5uVezU4WP33kcU+N
/bCgtU+Y1P6u+4zupZDQ8nzzlFl1VO30MdZee5ORDRDe4PWxk1es4DCSMW0KBPKk
POTIGsBvv3fB4AvGBPRPu9906IjG2vN9HGXaerrQDHiB7Aee/BAMeVaxJ7wVN1cP
CmjLkVFz47UNjSt7CKcHalkCgYBh0czNBTAnVaqh27o4EX8F53DbDRLDkiwZawnx
AUXaotQuHcanlKbV7MBlL+/gEkWurmHnOqKMux3womglsemxtUKNoAPSf7K6wdLX
nabl/QxxeZWtMPs7bZUWCTcAifAH98rNP4nYIE79GQJzWzfKq/OZGwrQ3TGE3sAk
kuzJwwKBgQD3uFE6nXwpkPBjv8yjUV5ZQNFZ4dB8BZUlR5szcgUigl8k7J/4aYYv
5RLzoaWInAGO0WkiXQOb31NYrnwbDmarqM3O8zVboS/sTXGpC2EsGSihAPp26e2t
3nZXeP22I2RBct028Zc30Uvju43aKQ9L0yYcDTE5vuyaKWkm4WP6bA==
-----END RSA PRIVATE KEY-----`
};

app.get('/api/status', (req, res) => {
    res.json({ isConnected: !!tunnelProcess, hasToken: !!currentToken, server: currentServer });
});

app.post('/api/connect', (req, res) => {
    if (tunnelProcess) {
        return res.json({ message: 'Already connected', status: 'connected' });
    }

    if (!currentServer) {
        return res.status(401).json({ error: 'Please login first to retrieve an edge node.' });
    }

    try {
        let sshCmd = 'ssh';
        let args = ['-N', '-D', String(TUNNEL_PORT), `${currentServer.ssh_username}@${currentServer.ip_address}`, '-p', String(currentServer.ssh_port)];
        args.push('-o', 'StrictHostKeyChecking=no');

        if (currentServer.ssh_private_key) {
            tunnelKeyPath = path.join(__dirname, 'temp_tunnel_key.pem');
            fs.writeFileSync(tunnelKeyPath, currentServer.ssh_private_key, { mode: 0o600 });
            args.push('-i', tunnelKeyPath);
        } else {
            console.log("No private key provided, assuming password auth (not fully supported by node spawn without sshpass)");
        }

        tunnelProcess = spawn(sshCmd, args);

        tunnelProcess.on('close', (code) => {
            console.log(`Tunnel closed with code ${code}`);
            tunnelProcess = null;
            if (tunnelKeyPath && fs.existsSync(tunnelKeyPath)) fs.unlinkSync(tunnelKeyPath);
        });

        res.json({ message: 'Tunnel establishing sequence initiated.', status: 'connecting' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/disconnect', (req, res) => {
    if (tunnelProcess) {
        tunnelProcess.kill('SIGINT');
        tunnelProcess = null;
        if (tunnelKeyPath && fs.existsSync(tunnelKeyPath)) {
            fs.unlinkSync(tunnelKeyPath);
        }
    }
    res.json({ message: 'Disconnected', status: 'disconnected' });
});

// SSE Endpoint for tracking download progress
app.get('/api/downloads/progress', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const interval = setInterval(() => {
        res.write(`data: ${JSON.stringify(Object.values(activeDownloads))}\n\n`);
    }, 1000);

    req.on('close', () => clearInterval(interval));
});

app.get('/api/downloads', (req, res) => {
    res.json(Object.values(activeDownloads));
});

// Single-thread downloader with progress tracking and TLS bypass
app.post('/api/download', async (req, res) => {
    if (!tunnelProcess) {
        return res.status(400).json({ error: 'Tunnel must be active to download.' });
    }

    const { url, threads = 8 } = req.body;
    const downloadId = Date.now().toString();
    const fileName = path.basename(new URL(url).pathname) || `file_${downloadId}.bin`;
    const downloadPath = path.join(dlDir, fileName);

    activeDownloads[downloadId] = {
        id: downloadId,
        fileName,
        url,
        status: 'starting',
        progress: 0,
        downloadedBytes: 0,
        totalBytes: 0
    };

    // Simulate async download initiation immediately
    res.json({ message: 'Download started', downloadId, fileName: fileName });

    // Bypass TLS expiry locally on proxy level
    const httpsAgent = new SocksProxyAgent(PROXY_URL, { tls: { rejectUnauthorized: false } });
    const httpAgent = new SocksProxyAgent(PROXY_URL);

    try {
        const headRes = await axios.head(url, { httpAgent, httpsAgent, validateStatus: () => true });
        const total = parseInt(headRes.headers['content-length'], 10) || 0;
        activeDownloads[downloadId].totalBytes = total;
        activeDownloads[downloadId].status = 'downloading';

        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream',
            httpAgent,
            httpsAgent
        });

        const writer = fs.createWriteStream(downloadPath);
        response.data.pipe(writer);

        response.data.on('data', (chunk) => {
            if (activeDownloads[downloadId]) {
                activeDownloads[downloadId].downloadedBytes += chunk.length;
                if (total > 0) {
                    activeDownloads[downloadId].progress = Math.round((activeDownloads[downloadId].downloadedBytes / total) * 100);
                } else {
                    activeDownloads[downloadId].progress = 100; // dynamic stream
                }
            }
        });

        writer.on('finish', () => {
            if (activeDownloads[downloadId]) {
                activeDownloads[downloadId].status = 'completed';
                activeDownloads[downloadId].progress = 100;
                activeDownloads[downloadId].path = `/downloads/${fileName}`;
            }
        });

        writer.on('error', (err) => {
            if (activeDownloads[downloadId]) {
                activeDownloads[downloadId].status = 'failed';
                activeDownloads[downloadId].error = err.message;
            }
        });

    } catch (e) {
        if (activeDownloads[downloadId]) {
            activeDownloads[downloadId].status = 'failed';
            activeDownloads[downloadId].error = e.message;
        }
        console.error('Download error:', e.message);
    }
});

app.listen(LOCAL_PORT, () => {
    console.log(`🚀 Graphical Client Integration Backend running on port ${LOCAL_PORT}`);
});
