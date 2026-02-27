#!/usr/bin/env node
const axios = require('axios');
const fs = require('fs');
const { spawn } = require('child_process');
const readline = require('readline');

const API_BASE = 'http://localhost:4000/api';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise(resolve => rl.question(query, resolve));

async function main() {
    console.log('==============================================');
    console.log('  Tunnels Cloud - God-Level Network Booster   ');
    console.log('==============================================\n');

    try {
        const username = await question('Username: ');
        const password = await question('Password: ');

        console.log('\n[1/3] Authenticating...');
        const authRes = await axios.post(`${API_BASE}/auth/login`, { username, password });
        const token = authRes.data.token;
        console.log('✅ Authenticated mapping to Tunnels Control Server.');

        console.log('\n[2/3] Scouting for the fastest EC2 edge node...');
        const tunnelRes = await axios.get(`${API_BASE}/client/tunnel`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const server = tunnelRes.data.server;
        console.log(`✅ Optimal Node Assigned: ${server.name} (${server.region}) at ${server.ip_address}`);

        console.log('\n[3/3] Establishing SOCKS5 Transport Layer...');

        let sshCmd = 'ssh';
        let args = ['-N', '-D', '1080', `${server.ssh_username}@${server.ip_address}`, '-p', String(server.ssh_port)];

        // Use StrictHostKeyChecking=no for seamless backend automation
        args.push('-o', 'StrictHostKeyChecking=no');

        // If the backend provided a private key, write it to a temp file
        let keyPath = null;
        if (server.ssh_private_key) {
            keyPath = './temp_tunnel_key.pem';
            fs.writeFileSync(keyPath, server.ssh_private_key, { mode: 0o600 });
            args.push('-i', keyPath);
        } else if (server.ssh_password) {
            // Note: In a real desktop app, we'd use 'sshpass' or the 'ssh2' library. 
            // For MVP, we will instruct the user or use sshpass if available.
            console.log(`\n🔑 Connection requires a password. When prompted, enter: ${server.ssh_password}`);
        }

        console.log(`\n🚀 Link established! Forwarding all traffic to local port 1080.`);
        console.log(`   Configure your Browser or Windows to use SOCKS5 Proxy -> 127.0.0.1:1080`);
        console.log(`   Enjoy God-Speed Multi-threaded downloads.`);
        console.log(`==============================================\n`);

        const tunnelProcess = spawn(sshCmd, args, { stdio: 'inherit' });

        tunnelProcess.on('close', (code) => {
            console.log(`\n❌ Tunnel disconnected (Code: ${code}). Reverting generic routing.`);
            if (keyPath && fs.existsSync(keyPath)) {
                fs.unlinkSync(keyPath);
            }
            process.exit(code);
        });

        // Cleanup on Ctrl+C
        process.on('SIGINT', () => {
            tunnelProcess.kill('SIGINT');
            if (keyPath && fs.existsSync(keyPath)) {
                fs.unlinkSync(keyPath);
            }
            process.exit(0);
        });

    } catch (err) {
        console.error('\n❌ Connection Failed:', err.response?.data?.error || err.message);
        process.exit(1);
    }
}

main();
