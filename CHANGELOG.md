# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-02-03

### Added

#### MCP Server
- Model Context Protocol server implementation
- Socket.IO client for real-time communication with Uptime Kuma
- Full support for all Uptime Kuma API operations
- JWT token and username/password authentication
- Automatic reconnection handling
- Environment variable configuration support

#### CLI Tool
- Command-line interface for Uptime Kuma management
- Global installation support via `npm link`
- Configuration management with persistent storage
- Color-coded output for better readability
- JSON output support for scripting

#### Monitor Management
- `monitor list` - List all monitors
- `monitor get` - Get monitor details
- `monitor add` - Create new monitors
- `monitor edit` - Edit existing monitors
- `monitor delete` - Delete monitors
- `monitor pause` - Pause monitoring
- `monitor resume` - Resume monitoring
- `monitor heartbeats` - View heartbeat history

#### Status Page Management
- `statuspage list` - List all status pages
- `statuspage add` - Create new status pages
- `statuspage delete` - Delete status pages
- Incident posting support

#### Tag Management
- `tag list` - List all tags
- `tag add` - Create new tags
- Monitor tag association

#### Notification Management
- `notification list` - List notification endpoints
- `notification add` - Add notification endpoints
- `notification test` - Test notifications

#### API Key Management
- `apikey list` - List API keys
- `apikey add` - Generate new API keys
- Expiration date support

#### Documentation
- Comprehensive README with usage examples
- Quick start guide (QUICKSTART.md)
- Detailed setup instructions (SETUP.md)
- Skill definition for OpenClaw bot integration
- Claude Desktop configuration examples
- Troubleshooting guide

#### Developer Experience
- TypeScript type definitions
- ESLint configuration
- Example configuration files
- MIT License

### Supported Monitor Types
- HTTP/HTTPS endpoint monitoring
- Ping (ICMP) monitoring
- TCP port monitoring
- DNS resolution monitoring
- Keyword checking
- WebSocket monitoring
- MQTT broker monitoring
- Database monitoring (PostgreSQL, MySQL, MongoDB, Redis)
- Docker container monitoring
- gRPC service monitoring

### Integration Support
- Claude Desktop via MCP
- OpenClaw Bot via CLI
- CI/CD pipelines
- Custom scripts and automation

## [Unreleased]

### Planned Features
- Push notification support
- Maintenance window management
- Proxy configuration
- Docker host management
- Remote browser management
- Enhanced error handling
- Retry logic for failed operations
- WebSocket event streaming
- Monitor grouping support
- Advanced filtering options
- Export/import configurations
- Batch operations
- Monitor templates
- Custom scripts for monitors
- Advanced reporting

### Future Integrations
- GitHub Actions workflow examples
- GitLab CI templates
- Jenkins plugins
- Terraform provider
- Ansible modules
- Kubernetes operator

## Security

### Authentication Methods
- JWT token authentication (recommended)
- Username/password authentication (fallback)
- 2FA support
- API key authentication
- Secure credential storage

### Best Practices Implemented
- No plain text password storage
- Token-based authentication
- Automatic token refresh
- Connection encryption support
- Rate limiting awareness

## Breaking Changes

None in version 1.0.0 (initial release)

## Migration Guide

N/A for version 1.0.0 (initial release)

## Contributors

- OpenClaw Team
- Community Contributors

## Support

For issues, questions, or contributions:
- GitHub Issues: [Report an issue](https://github.com/yourusername/uptime-kuma-mcp/issues)
- Documentation: See README.md and SETUP.md
- Examples: See skills/ directory

---

[1.0.0]: https://github.com/yourusername/uptime-kuma-mcp/releases/tag/v1.0.0
[Unreleased]: https://github.com/yourusername/uptime-kuma-mcp/compare/v1.0.0...HEAD
