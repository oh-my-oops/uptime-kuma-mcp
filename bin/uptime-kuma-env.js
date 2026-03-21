#!/usr/bin/env node
/**
 * Wrapper that bootstraps uptime-kuma-mcp config from env vars before running CLI.
 * Supports:
 *   - UPTIME_KUMA_URL + UPTIME_KUMA_TOKEN  (API key or JWT)
 *   - UPTIME_KUMA_URL + UPTIME_KUMA_USERNAME + UPTIME_KUMA_PASSWORD
 */
import { fileURLToPath } from 'url';
import path from 'path';
import { spawnSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const url = process.env.UPTIME_KUMA_URL;
const token = process.env.UPTIME_KUMA_TOKEN;
const username = process.env.UPTIME_KUMA_USERNAME;
const password = process.env.UPTIME_KUMA_PASSWORD;

if (url) {
  try {
    const confPkg = path.join(__dirname, '../node_modules/conf/dist/source/index.js');
    const { default: Conf } = await import(confPkg);
    const conf = new Conf({ projectName: 'uptime-kuma-mcp' });
    conf.set('serverUrl', url);
    // Prioritize username/password over token when both are provided
    if (username && password) {
      conf.set('username', username);
      conf.set('password', password);
      conf.delete('token');
    } else if (token) {
      conf.set('token', token);
      conf.delete('username');
      conf.delete('password');
    }
  } catch (e) {
    // ignore — CLI will report missing config itself
  }
}

const cli = path.join(__dirname, 'uptime-kuma.js');
const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: process.env,
});
process.exit(result.status ?? 0);
