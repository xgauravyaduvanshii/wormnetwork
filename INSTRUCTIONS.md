# Wormnetwork Setup Instructions

Follow these exact steps to run all isolated environments in the Wormnetwork ecosystem.

### Prerequisites
- `Node.js` v18+
- Active AWS EC2 / External VPS Instances formatted with SSH access credentials.

## 1. Running the Control Node
The Control Node contains the Backend Database routing system and the Admin Dashboard.
From the project root directory:
```bash
./start.sh
```
This spawns:
- Backend Node App on `http://localhost:4000`
- React Admin Dashboard on `http://localhost:5173`

*(Database seeds automatically setup default tables and demo variables).*

## 2. Running the Desktop Client
The Client runs purely on local host and orchestrates active connections to the Control node.
Open a new shell at the project root and run:
```bash
./start-client.sh
```
This spawns:
- Local Daemon Backend on `http://localhost:3001`
- React User Interface Desktop on `http://localhost:3000`

### Testing Download Speeds
Login to the Desktop Client using credentials setup in the Admin Dashboard (`testuser`/`user123`), connect to the Edge Node instance, and submit a file URL in the Download task bar. Wormnetwork will bypass your local ISP route and maximize node throughput arrays.
