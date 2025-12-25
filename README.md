# 🦆 Caddy & DuckDNS Manager

> [!IMPORTANT]
> **🚀 نسخة التثبيت السريع (Setup Edition):** يمكنك الآن تحميل البرنامج وتثبيته مباشرة دون الدخول في أي تعقيدات برمجية. هذا التطبيق مصمم ليعمل "خارج الصندوق" (Out of the box) لخدمة المستخدمين الذين يبحثون عن حل سريع واحترافي.

A powerful, user-friendly Electron application designed to simplify the management of **Caddy Server** proxies and **DuckDNS** dynamic DNS updates. Built for developers and home-lab enthusiasts who want a premium, all-in-one dashboard to manage their local and public web services.

---

## ✨ Features

### 🚀 Caddy Management
- **Visual Proxy Manager**: Easily add, edit, and remove reverse proxy entries without touching a config file.
- **Dual Protocol Generation**: Automatically generates separate HTTP and HTTPS blocks for maximum compatibility.
- **On-Demand TLS**: Leverages Caddy's `tls { on_demand }` feature to handle certificates only when needed, avoiding rate limits.
- **SSL/TLS Status Indicator**: Real-time visual feedback (🔒) on whether a domain has a valid SSL certificate.
- **Raw Editor**: Full access to the `Caddyfile` for advanced users who need custom directives.

### 🦆 DuckDNS Integration
- **Multi-Domain Support**: Manage up to 5 subdomains simultaneously.
- **Automated Sync**: Background service keeps your DuckDNS record updated with your current public IP.
- **Dynamic UI**: Add/Remove subdomain slots on the fly.
- **Token Security**: Toggleable visibility for your DuckDNS token.
- **Direct Link**: Integrated link to the DuckDNS dashboard for easy token retrieval.

### 🛡️ Smart Tools
- **Port Scanner**: Identify processes listening on specific ports and kill them directly from the app to free up resources.
- **System Info**: Real-time display of both **Local (LAN)** and **Public (WAN)** IP addresses.
- **Live Logs**: Integrated system log console to monitor Caddy and DuckDNS activity in real-time.

---

## 🛠️ Technology Stack
- **Frontend**: React, Vite, Vanilla CSS (Premium Dark Theme).
- **Backend**: Electron, Node.js (fs, child_process, os).
- **Core Engine**: Caddy Server (embedded binary).
- **Icons**: Custom design for a premium desktop experience.

---

## 🚀 Getting Started

### Prerequisites
- Windows OS (Tested on Windows 10/11).
- Caddy binary (`caddy.exe`) placed in the same directory as the executable.

### Installation
1. Download the latest release from the [Releases](https://github.com/your-repo/releases) page.
2. Run `CaddyDuckManager Setup.exe` to install.
3. Launch the app and head to the **DuckDNS Settings** to enter your token.

### Development
```bash
# Install dependencies
npm install
cd frontend && npm install

# Run in development mode
npm run dev
```

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/your-repo/issues).

---

*Made with ❤️ for the Self-Hosting Community.*
