# Uptime Kuma MCP Setup Guide

## Step 1: Install Dependencies

```bash
cd uptime-kuma-mcp
npm install
```

## Step 2: Setup Uptime Kuma Server

### Option A: Using Docker (Recommended)

```bash
# Pull and run Uptime Kuma
docker run -d \
  --name uptime-kuma \
  -p 3001:3001 \
  -v uptime-kuma:/app/data \
  --restart=always \
  louislam/uptime-kuma:2

# Access http://localhost:3001 and create admin account
```

### Option B: Run from source

```bash
cd uptime-kuma
npm run setup
npm start
```

## Step 3: Configure MCP Server

### 3.1 Create .env file

```bash
cp .env.example .env
```

### 3.2 Edit .env file

```bash
UPTIME_KUMA_URL=http://localhost:3001
UPTIME_KUMA_USERNAME=admin
UPTIME_KUMA_PASSWORD=your-password
```

### 3.3 Or use JWT Token

```bash
# Login to get token
npm link  # To use CLI
uptime-kuma config
# Enter: http://localhost:3001

uptime-kuma login -u admin -p your-password
# Token will be saved automatically

# Get token from config
cat ~/.config/uptime-kuma-mcp/config.json
```

Then update .env:

```bash
UPTIME_KUMA_URL=http://localhost:3001
UPTIME_KUMA_TOKEN=your-jwt-token
```

## Step 4: Test MCP Server

```bash
# Test by running directly
node src/index.js
```

Server will run in stdio mode. You can test by typing JSON RPC requests.

## Step 5: Configure for Claude Desktop

### 5.1 Find Claude Desktop config file

**macOS:**
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```bash
%APPDATA%\Claude\claude_desktop_config.json
```

**Linux:**
```bash
~/.config/Claude/claude_desktop_config.json
```

### 5.2 Add MCP server configuration

Open config file and add:

```json
{
  "mcpServers": {
    "uptime-kuma": {
      "command": "node",
      "args": [
        "/absolute/path/to/uptime-kuma-mcp/src/index.js"
      ],
      "env": {
        "UPTIME_KUMA_URL": "http://localhost:3001",
        "UPTIME_KUMA_TOKEN": "your-jwt-token-here"
      }
    }
  }
}
```

**Note:** Replace `/absolute/path/to/uptime-kuma-mcp` with actual path.

### 5.3 Restart Claude Desktop

Close and reopen Claude Desktop to load new config.

### 5.4 Test connection

In Claude Desktop, ask:

```
List all monitors in Uptime Kuma
```

If you see monitor list (or message about no monitors), connection successful!

## Step 6: Setup CLI Tool (Optional)

```bash
# Link CLI globally
npm link

# Configure
uptime-kuma config

# Login
uptime-kuma login -u admin -p your-password

# Test
uptime-kuma monitor list
```

## Step 7: Test with OpenClaw Bot (Optional)

### 7.1 Install skill

Copy skill file to OpenClaw skills directory:

```bash
cp skills/uptime-kuma.json /path/to/openclaw/skills/
```

### 7.2 Test commands

```bash
# OpenClaw can call
uptime-kuma monitor list
uptime-kuma monitor add -n "Test" -t http -u https://example.com
```

## Troubleshooting

### Error: Connection refused

**Cause:** Uptime Kuma server not running or wrong URL.

**Solution:**
1. Check if Uptime Kuma is running:
   ```bash
   curl http://localhost:3001
   ```

2. Check URL in .env or config is correct

### Error: Authentication failed

**Cause:** Wrong username/password or token.

**Solution:**
1. Check credentials
2. Try logging in again:
   ```bash
   uptime-kuma login -u admin -p your-password
   ```

### Error: MCP server not found in Claude

**Cause:** Wrong path in config or Claude not restarted.

**Solution:**
1. Check absolute path in config
2. Ensure src/index.js file exists
3. Restart Claude Desktop
4. Check Claude Desktop logs

### Error: Module not found

**Cause:** Dependencies not installed.

**Solution:**
```bash
cd /path/to/uptime-kuma-mcp
npm install
```

## Next Steps

1. Create monitors for your services
2. Setup notifications (Telegram, Discord, Email, etc.)
3. Create public status page
4. Setup tags to organize monitors
5. Create API keys for integrations

## Resources

- [Uptime Kuma Documentation](https://github.com/louislam/uptime-kuma/wiki)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Claude Desktop](https://claude.ai/download)
