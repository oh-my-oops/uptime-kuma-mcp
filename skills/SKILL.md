---
name: uptime-kuma
description: Manage Uptime Kuma monitoring system - Monitor uptime, heartbeat, status pages and incidents
user-invocable: true
---

<!-- metadata: { "openclaw": { "requires": { "bins": ["uptime-kuma"], "env": ["UPTIME_KUMA_URL"] } } } -->

# Uptime Kuma Management Skill

Use the `uptime-kuma` command to manage Uptime Kuma monitoring system - track uptime, heartbeat, status pages and incidents.

## Prerequisites

- `uptime-kuma` CLI installed (`npm link` in uptime-kuma-mcp directory)
- Connection configured to Uptime Kuma server (`uptime-kuma config`)
- Logged in (`uptime-kuma login`)

## Command Reference

### Configuration & Login

```bash
# Configure server URL
uptime-kuma config

# Login with username/password
uptime-kuma login -u admin -p password123

# Login with JWT token
uptime-kuma login -t eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Monitor Management

```bash
# List all monitors
uptime-kuma monitor list

# List as JSON
uptime-kuma monitor list --json

# Get monitor details
uptime-kuma monitor get <id>

# Add HTTP monitor
uptime-kuma monitor add -n "My Website" -t http -u https://example.com

# Add HTTP monitor with custom interval (30 seconds)
uptime-kuma monitor add -n "API Server" -t http -u https://api.example.com -i 30

# Add Port monitor
uptime-kuma monitor add -n "Database" -t port -h db.example.com -p 5432

# Add Ping monitor
uptime-kuma monitor add -n "Server" -t ping -h 192.168.1.100

# Delete monitor
uptime-kuma monitor delete <id>

# Pause monitor
uptime-kuma monitor pause <id>

# Resume monitor
uptime-kuma monitor resume <id>

# Get heartbeat history (last 24 hours)
uptime-kuma monitor heartbeats <id>

# Get heartbeat for 48 hours
uptime-kuma monitor heartbeats <id> -p 48
```

### Status Page Management

```bash
# List all status pages
uptime-kuma statuspage list
uptime-kuma sp list

# Create new status page
uptime-kuma statuspage add -t "Service Status" -s service-status
uptime-kuma sp add -t "API Status" -s api
```

### Tag Management

```bash
# List all tags
uptime-kuma tag list

# Create new tag
uptime-kuma tag add -n production

# Create tag with color
uptime-kuma tag add -n critical -c "#ff0000"
```

### Notification Management

```bash
# List notification endpoints
uptime-kuma notification list
uptime-kuma notif list
```

### API Key Management

```bash
# List all API keys
uptime-kuma apikey list

# Create new API key
uptime-kuma apikey add -n "Integration Key"

# Create API key with expiration
uptime-kuma apikey add -n "Temp Key" -e 2025-12-31
```

## Supported Monitor Types

| Type | Description |
|------|-------------|
| `http` | HTTP(s) - Check website/API via HTTP/HTTPS |
| `ping` | Ping - Check if host responds to ICMP |
| `port` | TCP Port - Check if port is open |
| `dns` | DNS - Check DNS resolution |
| `keyword` | HTTP(s) Keyword - Check if content contains keyword |
| `websocket` | WebSocket - Check WebSocket connection |
| `mqtt` | MQTT - Check MQTT broker |
| `postgres` | PostgreSQL - Check PostgreSQL database |
| `mysql` | MySQL/MariaDB - Check MySQL database |
| `mongodb` | MongoDB - Check MongoDB database |
| `redis` | Redis - Check Redis server |
| `docker` | Docker Container - Check container status |
| `grpc-keyword` | gRPC - Check gRPC service |

## Output Format

All commands output JSON for easy parsing. Example:

```json
{
  "id": 1,
  "name": "My Website",
  "type": "http",
  "url": "https://example.com",
  "active": true,
  "interval": 60
}
```

Errors are also returned as JSON:

```json
{
  "error": "Monitor not found"
}
```

## Common Workflows

### Initial Setup

```bash
# Step 1: Configure server URL
uptime-kuma config

# Step 2: Login
uptime-kuma login -u admin -p your-password
```

### Add website monitor

```bash
# Create HTTP monitor for website
uptime-kuma monitor add -n "My Website" -t http -u https://mywebsite.com

# Verify monitor created
uptime-kuma monitor list
```

### Monitor database services

```bash
# Monitor PostgreSQL
uptime-kuma monitor add -n "Main DB" -t postgres -h db.example.com -p 5432

# Monitor Redis
uptime-kuma monitor add -n "Cache Server" -t redis -h redis.example.com -p 6379
```

### Create public status page

```bash
# Create status page
uptime-kuma statuspage add -t "Service Status" -s status

# URL will be: http://your-server:3001/status/status
```

### Check system health

```bash
# View all monitors
uptime-kuma monitor list

# View heartbeat of problematic monitor
uptime-kuma monitor heartbeats <id> -p 24

# Export JSON for analysis
uptime-kuma monitor list --json > monitors.json
```

### Maintenance workflow

```bash
# Pause monitor before maintenance
uptime-kuma monitor pause <id>

# After maintenance, resume monitor
uptime-kuma monitor resume <id>
```

## OpenClaw Bot Integration

OpenClaw bot can use this CLI to automate:

```bash
# Bot automatically creates monitor for new website
uptime-kuma monitor add -n "New Customer Site" -t http -u https://customer.com

# Bot checks status of all monitors
uptime-kuma monitor list --json

# Bot creates status page for customer
uptime-kuma statuspage add -t "Customer Status" -s customer-123

# Bot pauses monitor during maintenance
uptime-kuma monitor pause 5

# Bot resumes monitor after maintenance
uptime-kuma monitor resume 5
```

## Troubleshooting

### Cannot connect to server

```bash
# Check server is running
curl http://localhost:3001

# Reconfigure URL
uptime-kuma config
```

### Authentication failed

```bash
# Re-login
uptime-kuma login -u admin -p your-password
```

### Monitor not working

```bash
# View monitor details
uptime-kuma monitor get <id>

# View heartbeat history for debugging
uptime-kuma monitor heartbeats <id>
```

## Best Practices

- Use JWT token instead of storing username/password when possible
- Set reasonable interval (60-300 seconds) to avoid server overload
- Use tags to organize monitors by environment (production, staging, etc.)
- Create public status page for customers to monitor
- Setup notifications to receive alerts promptly
- Use API keys with expiration for external integrations
