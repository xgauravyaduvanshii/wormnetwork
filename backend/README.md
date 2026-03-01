<div align="center">
  <img src="https://raw.githubusercontent.com/xgauravyaduvanshii/wormnetwork/main/database.svg" alt="SQLite Engine Schema" width="100%"/>
  <br/>
  <h1>🧠 Wormnetwork: Control Backend</h1>
</div>

> The central nervous system mapping Nodes to Clients globally.

## 🛠 Overview
The `backend` directory contains the core Express Framework and SQLite database necessary for the Wormnetwork infrastructure. It orchestrates user authentication, edge server pooling, latency routing, and data tracking schemas.

## 🧱 Architecture
Constructed utilizing native `sqlite3` without heavy ORMs to guarantee microsecond mapping performance.
- **Server Registry**: Hosts EC2 and VPS Node endpoints, storing SOCKS IP mapping protocols.
- **Client Allocator**: Dynamically assigns optimal Nodes based on `.current_load` logic.
- **JWT Protection**: Generates JSON Web Tokens ensuring secure SOCKS proxy mapping for Desktop UI clients.
- **Database Architecture**: `users` (Client logic), `servers` (Node logic), `tunnel_logs` (Data Tracking).

## 🚀 Setup & Execution 

**1. Install Dependencies**
```bash
npm install
```

**2. Seed the Database**
Preconfigure the Default EC2 mappings by running the seeder (Uses Mock/Dummy IP addresses).
```bash
node seed_server.js
```

**3. Boot the Control Plane**
```bash
node server.js
```

The REST API will locally mount onto `http://localhost:4000`.

## 📡 Essential Endpoint Index
* `POST /api/auth/login`: Issues mapping validation JWT tokens.
* `GET /api/admin/servers`: Retrieves edge infrastructure array. 
* `GET /api/client/tunnel`: Calculates `.current_load` algorithm fetching lowest-latency server node for User assignment.

---
*Built intricately as part of the Wormnetwork Ecosystem.*
