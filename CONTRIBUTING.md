# Contributing to Uptime Kuma MCP

Thank you for your interest in contributing to Uptime Kuma MCP! We welcome contributions from the community.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:

1. **Clear title** - Summarize the issue
2. **Description** - Detailed description of the bug
3. **Steps to reproduce** - How to reproduce the issue
4. **Expected behavior** - What should happen
5. **Actual behavior** - What actually happens
6. **Environment** - OS, Node.js version, Uptime Kuma version
7. **Logs** - Relevant error messages or logs

### Suggesting Features

Feature requests are welcome! Please:

1. Check if the feature already exists or is planned
2. Describe the feature in detail
3. Explain the use case
4. Consider how it fits with existing features

### Pull Requests

1. **Fork** the repository
2. **Create a branch** for your feature or fix
3. **Make your changes** with clear commit messages
4. **Test** your changes thoroughly
5. **Submit a pull request**

## 🔧 Development Setup

### Prerequisites

- Node.js >= 20.0.0
- npm or yarn
- Uptime Kuma server for testing

### Setup

```bash
# Clone your fork
git clone https://github.com/your-username/uptime-kuma-mcp.git
cd uptime-kuma-mcp

# Install dependencies
npm install

# Link for local development
npm link

# Make changes and test
uptime-kuma --version
```

### Project Structure

```
uptime-kuma-mcp/
├── src/
│   ├── index.js              # MCP server main
│   └── uptime-kuma-client.js # Socket.IO client
├── bin/
│   └── uptime-kuma.js        # CLI tool
├── skills/
│   └── uptime-kuma.json      # Skill definition
├── package.json
└── README.md
```

## 📝 Code Style

### JavaScript

- Use ES6+ features
- Use `const` and `let`, avoid `var`
- Use meaningful variable names
- Add comments for complex logic
- Keep functions small and focused

### Example

```javascript
// Good
async function getMonitorList() {
  return this.emitAsync('getMonitorList');
}

// Bad
async function gml() {
  return this.emitAsync('getMonitorList');
}
```

### Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add support for maintenance windows
fix: resolve authentication timeout issue
docs: update installation instructions
chore: update dependencies
```

## 🧪 Testing

### Manual Testing

```bash
# Test CLI
uptime-kuma config
uptime-kuma login -u admin -p password
uptime-kuma monitor list

# Test MCP server
node src/index.js
```

### Before Submitting

- [ ] Code runs without errors
- [ ] Tested with actual Uptime Kuma server
- [ ] Documentation updated if needed
- [ ] CHANGELOG.md updated
- [ ] No sensitive data in commits

## 📋 Pull Request Checklist

- [ ] Branch is up to date with main
- [ ] Clear description of changes
- [ ] Related issue referenced (if applicable)
- [ ] Tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] No merge conflicts

## 🎯 Good First Issues

Looking for where to start? Check issues labeled:
- `good-first-issue`
- `help-wanted`
- `documentation`

## 💡 Feature Ideas

Some areas that could use improvement:

### MCP Server
- [ ] Add caching for frequently accessed data
- [ ] Implement WebSocket event streaming
- [ ] Add support for batch operations
- [ ] Better error handling and retry logic

### CLI Tool
- [ ] Interactive mode for configuration
- [ ] Progress bars for long operations
- [ ] Export/import configuration
- [ ] Shell completion support

### Documentation
- [ ] Video tutorials
- [ ] More examples and use cases
- [ ] API reference documentation
- [ ] Troubleshooting guide expansion

### Integration
- [ ] GitHub Actions examples
- [ ] Docker Compose examples
- [ ] Kubernetes deployment examples
- [ ] Terraform modules

## 🐛 Debugging Tips

### Enable Debug Logging

```bash
# For MCP server
DEBUG=* node src/index.js

# For CLI
DEBUG=* uptime-kuma monitor list
```

### Common Issues

**Connection problems:**
- Check Uptime Kuma server is running
- Verify server URL is correct
- Check firewall settings

**Authentication errors:**
- Verify credentials are correct
- Check if 2FA is enabled
- Try generating a new token

## 📖 Resources

- [Uptime Kuma API Documentation](https://github.com/louislam/uptime-kuma/wiki)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Socket.IO Documentation](https://socket.io/docs/)
- [Commander.js](https://github.com/tj/commander.js)

## 🏆 Recognition

Contributors will be:
- Listed in CHANGELOG.md
- Mentioned in release notes
- Added to README.md contributors section (for significant contributions)

## 📞 Questions?

- Open a discussion on GitHub
- Ask in issues with `question` label
- Check existing documentation

## 🙏 Thank You

Your contributions make this project better for everyone. We appreciate your time and effort!

---

## Code of Conduct

### Our Pledge

We pledge to make participation in our project a harassment-free experience for everyone.

### Our Standards

**Positive behavior:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community

**Unacceptable behavior:**
- Harassment or discriminatory language
- Trolling or insulting comments
- Public or private harassment
- Publishing others' private information
- Other unethical or unprofessional conduct

### Enforcement

Project maintainers have the right to remove, edit, or reject comments, commits, code, issues, and other contributions that don't align with this Code of Conduct.

### Attribution

This Code of Conduct is adapted from the [Contributor Covenant](https://www.contributor-covenant.org/).
