<div align="center">
  <img src="workflow.svg" alt="Wormnetwork Workflow diagram" width="800"/>
  <h1>Wormnetwork</h1>
  <p><strong>God-Level Network Booster & Multi-Threaded Download Accelerator</strong></p>
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Author](https://img.shields.io/badge/Author-xgauravyaduvanshii-blue)](https://github.com/xgauravyaduvanshii)
  [![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-black?logo=github)](https://github.com/xgauravyaduvanshii/wormnetwork)
</div>

---

## 🚀 Overview

**Wormnetwork** is a powerful, highly-optimized network tunneling and acceleration solution. It bypasses ISP throttling and routing bottlenecks by leveraging enterprise-grade edge servers (like AWS EC2, Hetzner, Google Cloud) as network relays. Wormnetwork establishes secure SOCKS5 proxies over SSH and features an integrated multi-threaded download accelerator to saturate your bandwidth!

## ⚡ Features

- **God-Speed Downloads**: Split files into dozens of simultaneous threads directly over proxy pipelines.
- **Secure Encrypted Tunnel**: All network traffic is routed via heavily encrypted SSH port-forwarding modules.
- **Dynamic Edge Routing**: Automatically maps the user to the most optimal active edge node with lowest latency.
- **Full GUI Ecosystem**: Desktop Client GUI and Admin Control Dashboard built entirely in React.
- **Download Tracking**: Real-time SSE updates pushing native byte arrays to beautifully animated React Progress containers.
- **Zero-Config File Saving**: Bypass browser constraints and save chunks natively on your hard disk out of the GUI interface.

## 🛠️ Infrastructure Overview
1. **Control Server**: Node.js & SQLite API to orchestrate users, server arrays, and token authentications.
2. **Edge Nodes**: The fleet of active external cloud box IP addresses that traffic passes through.
3. **Client Native Daemon**: Local Node.js layer for executing `ssh` processes, opening SOCKS proxy, and multiplexing HTTP byte chunks over custom sockets.
4. **Client GUI**: Beautiful Tailwind UI mapped directly to the local daemon endpoints for ease of use.

## 🤝 Contribution Workflow

Wormnetwork is open for contributions! For developers looking to contribute, please check out the [CONTRIBUTING.md](CONTRIBUTING.md) guide.

**Author**: xgauravyaduvanshii  
**Email**: xgauravyaduvanshii  
**GitHub**: [https://github.com/xgauravyaduvanshii/wormnetwork](https://github.com/xgauravyaduvanshii/wormnetwork)

> Powered by cutting edge logic and highly-concurrent socket engineering.
