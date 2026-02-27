#!/usr/bin/env node
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { SocksProxyAgent } = require('socks-proxy-agent');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});
const question = (query) => new Promise(resolve => rl.question(query, resolve));

// Our SOCKS5 proxy established in index.js
const PROXY_URL = 'socks5h://127.0.0.1:1080';
const httpsAgent = new SocksProxyAgent(PROXY_URL);
const httpAgent = new SocksProxyAgent(PROXY_URL);

async function downloadChunk(url, start, end, chunkIndex, tempDir) {
    const chunkPath = path.join(tempDir, `chunk_${chunkIndex}`);

    try {
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream',
            headers: {
                Range: `bytes=${start}-${end}`,
            },
            httpAgent,
            httpsAgent
        });

        const writer = fs.createWriteStream(chunkPath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', () => resolve(chunkPath));
            writer.on('error', reject);
        });
    } catch (err) {
        console.error(`❌ Chunk ${chunkIndex} failed:`, err.message);
        throw err;
    }
}

async function startMultiThreadedDownload(url, threads = 8) {
    console.log(`\n🚀 Initializing Mega-Threaded Download via Tunnels Network...`);
    console.log(`🔗 Target: ${url}`);

    try {
        let totalBytes = null;
        try {
            const headRes = await axios.head(url, { httpAgent, httpsAgent });
            totalBytes = parseInt(headRes.headers['content-length'], 10);
        } catch (e) {
            console.log('⚠️ Could not fetch precise content headers.');
        }

        if (!totalBytes || isNaN(totalBytes)) {
            console.log('⚠️ Target server does not support byte ranges (or is a dynamic stream like YouTube). Falling back to single-stream.');
            threads = 1;
        }

        const fileName = path.basename(new URL(url).pathname) || 'tunnel_download.bin';
        console.log(`📦 File Size: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);
        console.log(`⚡ Concurrency: ${threads} Threads\n`);

        const tempDir = path.join(process.cwd(), '.tunnel_temp');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

        const chunkSize = Math.ceil(totalBytes / threads);
        const downloadPromises = [];

        // Step 2: Dispatch Threads
        // Step 2: Dispatch Threads
        if (threads === 1 && (!totalBytes || isNaN(totalBytes))) {
            console.log(`   -> Thread [0] downloading dynamic stream...`);
            // Dynamic stream fallback (doesn't use ranges)
            const chunkPath = path.join(tempDir, `chunk_0`);
            const writer = fs.createWriteStream(chunkPath);
            const response = await axios({
                url,
                method: 'GET',
                responseType: 'stream',
                httpAgent,
                httpsAgent
            });
            response.data.pipe(writer);
            await new Promise((resolve, reject) => {
                writer.on('finish', resolve);
                writer.on('error', reject);
            });
            downloadPromises.push(Promise.resolve(chunkPath));
        } else {
            for (let i = 0; i < threads; i++) {
                const start = i * chunkSize;
                const end = (i === threads - 1) ? totalBytes - 1 : start + chunkSize - 1;
                console.log(`   -> Thread [${i}] pulling bytes ${start}-${end}`);
                downloadPromises.push(downloadChunk(url, start, end, i, tempDir));
            }
        }

        const chunkPaths = await Promise.all(downloadPromises);

        // Step 3: Stitching
        console.log(`\n🧵 All threads finished. Stitching files together...`);
        const finalWriter = fs.createWriteStream(fileName);

        for (const chunkPath of chunkPaths) {
            const data = fs.readFileSync(chunkPath);
            finalWriter.write(data);
            fs.unlinkSync(chunkPath); // Clean up temp chunk
        }

        finalWriter.end();
        if (fs.existsSync(tempDir)) fs.rmdirSync(tempDir);

        console.log(`✅ God-Speed Download Complete: ${fileName}`);

    } catch (err) {
        console.error(`\n❌ Accelerator Failed: Cannot route through tunnel. Is index.js running?`);
        console.error(err.message);
    }
}

async function main() {
    console.log('==============================================');
    console.log('      Tunnels - Turbo Download Client         ');
    console.log('==============================================\n');

    console.log('⚠️ Ensure you have already started the tunnel map via `node index.js`\n');

    const url = await question('Paste File URL to Download: ');
    const threadsInput = await question('Number of Threads (1-50, default 8): ');
    const threads = parseInt(threadsInput, 10) || 8;

    await startMultiThreadedDownload(url, threads);
    process.exit(0);
}

main();
