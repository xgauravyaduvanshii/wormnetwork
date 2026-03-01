<div align="center">
  <img src="https://raw.githubusercontent.com/xgauravyaduvanshii/wormnetwork/main/threads.svg" alt="Threading Compiler Schema" width="100%"/>
  <br/>
  <h1>🖥 Wormnetwork: Client Engine</h1>
</div>

> The isolated multi-threaded backend driving your desktop execution.

## 🛠 Overview
The `client` directory houses the local integration layer for your physical machine. Acting as an intermediary between the `client-ui` desktop dashboard and the `backend` Control Server, it handles the extremely complex socket abstractions needed for SOCKS5 manipulation natively.

## 🧩 The Protocol Matrix

### SSH Dynamic Forwarding (The SOCKS Socket)
The `tunnel.js` sequence spins up a silent `child_process.spawn`. We inject custom PEM artifacts and parse SSH parameters to establish a raw `-D 1080` port forward securely onto an Edge EC2 Node. 
This bypasses standard web HTTP filters allowing TCP relay encapsulation!

### 50-Thread HTTP Range Compiler
The `download.js` logic completely shatters traditional browser bandwidth limitations.
1. The daemon issues a `HEAD` request catching total `Content-Length`.
2. It mathematically segments the byte matrix array into chunks dividing amongst user thread thresholds (up to x50).
3. Utilizing `SocksProxyAgent` attached to `Axios`, it pushes `Range: bytes=START-END` pipelines into the active SSH socket natively bypassing all ISP tracking routes.
4. Finished bytes compile securely into the `/downloads` buffer via raw `fs.createWriteStream`.

### Local Express WebService
Finally, `local-server.js` serves Server-Sent-Events (SSE) chunk progression arrays directly back to the User's GUI without overwhelming loop delays.

## 🚀 Execution Profile 

**1. Install Engine Dependencies**
```bash
npm install
```

**2. Initialize Daemon Integration**
```bash
node local-server.js
```
The Daemon natively bonds to `http://localhost:3001` providing routing hooks exclusively for the companion React Desktop Interface.

---
*Designed for ultra-fast throughput. Hand-coded for Wormnetwork.*
