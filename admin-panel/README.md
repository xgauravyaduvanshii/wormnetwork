<div align="center">
  <img src="https://raw.githubusercontent.com/xgauravyaduvanshii/wormnetwork/main/database.svg" alt="Admin Panel Console" width="100%"/>
  <br/>
  <h1>🛡 Wormnetwork: Command Center</h1>
</div>

> The central Vite React Dashboard controlling Edge Node allocation.

## 🎛 Overview
The `admin-panel` directory serves as the visual Command Core for managing the underlying SQLite state matrices hosted on the `backend`. 
It grants administrators total control over deploying new SOCKS5 Edge Nodes (AWS EC2, Hetzner, GCP), provisioning Data limits for Client auth tokens, and viewing live tunnel executions.

## 🧱 Technical Stack
- **Vite & React 18**: High performance virtual DOM rendering.
- **Tailwind CSS**: Custom Dark Mode components matching the Wormnetwork aesthetic. 
- **Axios Networking**: Communicates exclusively via CORS proxies to the Node.js `Control Core`.
- **Lucide Icons**: Crisp dynamic SVG vector implementations (`lucide-react`).

## 🚀 Deployment Runtime

**1. Install Modules**
```bash
npm install
```

**2. Mount Dashboard locally**
```bash
npm run dev -- --host
```
The Command Center will boot securely onto `http://localhost:5173`. 
> Note: Ensure the `backend` Node mapping service is running concurrently on port `4000` for authentication hooks to fire successfully.

---
*Command Core logic built exclusively for Wormnetwork ecosystems.*
