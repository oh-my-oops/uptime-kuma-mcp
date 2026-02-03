# 🚀 Quick Start Guide

Get started with Uptime Kuma MCP in 5 minutes!

## 📋 Prerequisites

- Node.js >= 20.0.0
- Uptime Kuma server (local or remote)

## ⚡ Setup in 5 Steps

### 1️⃣ Install Dependencies

```bash
npm install
```

### 2️⃣ Setup CLI (Global)

```bash
npm link
```

### 3️⃣ Configure

```bash
uptime-kuma config
# Enter: http://localhost:3001 (or your server URL)
```

### 4️⃣ Login

```bash
uptime-kuma login -u admin -p your-password
```

### 5️⃣ Test

```bash
uptime-kuma monitor list
```

Success! 🎉

---

## 🤖 Using with Claude Desktop

### 1. Find config file

**macOS:**
```bash
open ~/Library/Application\ Support/Claude/
```

**Windows:**
```powershell
explorer %APPDATA%\Claude
```

### 2. Edit `claude_desktop_config.json`

Add this (or create new file if doesn't exist):

```json
{
  "mcpServers": {
    "uptime-kuma": {
      "command": "node",
      "args": ["/FULL/PATH/TO/uptime-kuma-mcp/src/index.js"],
      "env": {
        "UPTIME_KUMA_URL": "http://localhost:3001",
        "UPTIME_KUMA_TOKEN": "YOUR_TOKEN_HERE"
      }
    }
  }
}
```

**Get token:**
```bash
cat ~/.config/uptime-kuma-mcp/config.json | grep token
```

### 3. Restart Claude Desktop

Close completely and reopen.

### 4. Test in Claude

Ask Claude:
```
List all monitors in Uptime Kuma
```

---

## 📱 CLI Usage Examples

### Add HTTP Monitor

```bash
uptime-kuma monitor add \
  -n "My Website" \
  -t http \
  -u https://example.com \
  -i 60
```

### Add Port Monitor

```bash
uptime-kuma monitor add \
  -n "PostgreSQL" \
  -t port \
  -h localhost \
  -p 5432
```

### View status

```bash
uptime-kuma monitor list
```

### Create Status Page

```bash
uptime-kuma statuspage add \
  -t "Public Status" \
  -s public
```

---

## 🔧 With OpenClaw Bot

### 1. Copy skill file

```bash
cp skills/uptime-kuma.json /path/to/openclaw/skills/
```

### 2. OpenClaw can use

```javascript
// In OpenClaw bot
const { exec } = require('child_process');

// Create monitor
exec('uptime-kuma monitor add -n "Site" -t http -u https://site.com');

// List monitors
exec('uptime-kuma monitor list --json', (err, stdout) => {
  const monitors = JSON.parse(stdout);
  console.log(monitors);
});
```

---

## 🆘 Quick Troubleshooting

### Connection error?

```bash
# Check if server is running
curl http://localhost:3001

# If not, start Uptime Kuma
docker run -d -p 3001:3001 -v uptime-kuma:/app/data louislam/uptime-kuma:2
```

### Login failed?

```bash
# Reset and login again
rm ~/.config/uptime-kuma-mcp/config.json
uptime-kuma config
uptime-kuma login -u admin -p your-password
```

### CLI not found?

```bash
# Link again
npm link

# Or run directly
node bin/uptime-kuma.js monitor list
```

---

## 🎯 Common Tasks

### Pause/Resume Monitor

```bash
# Pause
uptime-kuma monitor pause 1

# Resume
uptime-kuma monitor resume 1
```

### View Heartbeats

```bash
# Last 24h
uptime-kuma monitor heartbeats 1

# Last 7 days
uptime-kuma monitor heartbeats 1 -p 168
```

### Delete Monitor

```bash
uptime-kuma monitor delete 1
```

---

## 📚 Further Reading

- [README.md](./README.md) - Full documentation
- [SETUP.md](./SETUP.md) - Detailed setup guide
- [Skills](./skills/uptime-kuma.json) - Skill definition

---

## 💡 Tips

1. **Use token instead of password** - More secure!
   ```bash
   uptime-kuma login -t your-token
   ```

2. **Export monitors to JSON**
   ```bash
   uptime-kuma monitor list --json > monitors.json
   ```

3. **Create tags to organize**
   ```bash
   uptime-kuma tag add -n production -c "#00ff00"
   ```

4. **Check version**
   ```bash
   uptime-kuma --version
   ```

---

## 🎉 Next Steps

1. ✅ Add monitors for your services
2. ✅ Setup notifications (Telegram, Discord, etc.)
3. ✅ Create public status page
4. ✅ Create tags for categorization
5. ✅ Generate API keys for integrations

Happy Monitoring! 🎊
