#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import Conf from 'conf';
import { UptimeKumaClient } from '../src/uptime-kuma-client.js';
import * as readline from 'readline';

const config = new Conf({
  projectName: 'uptime-kuma-mcp',
});

const program = new Command();

/**
 * Prompt for input
 */
function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

/**
 * Get authenticated client
 */
async function getClient() {
  const serverUrl = config.get('serverUrl');
  const token = config.get('token');
  const username = config.get('username');
  const password = config.get('password');

  if (!serverUrl) {
    console.error(chalk.red('Error: Server URL not configured. Run `uptime-kuma config` first.'));
    process.exit(1);
  }

  const spinner = ora('Connecting to Uptime Kuma server...').start();

  try {
    const client = new UptimeKumaClient(serverUrl);
    await client.connect();

    if (token) {
      await client.loginByToken(token);
    } else if (username && password) {
      await client.login(username, password);
    } else {
      spinner.fail('No authentication credentials found. Run `uptime-kuma login` first.');
      process.exit(1);
    }

    spinner.succeed('Connected and authenticated');
    return client;
  } catch (error) {
    spinner.fail(`Failed to connect: ${error.message}`);
    process.exit(1);
  }
}

/**
 * Program configuration
 */
program
  .name('uptime-kuma')
  .description('CLI for Uptime Kuma MCP Server')
  .version('1.0.0');

/**
 * Config command
 */
program
  .command('config')
  .description('Configure Uptime Kuma server connection')
  .action(async () => {
    console.log(chalk.blue.bold('\nUptime Kuma Configuration\n'));

    const serverUrl = await prompt('Server URL (e.g., http://localhost:3001): ');
    config.set('serverUrl', serverUrl);

    console.log(chalk.green('\n✓ Configuration saved!\n'));
  });

/**
 * Login command
 */
program
  .command('login')
  .description('Login to Uptime Kuma server')
  .option('-u, --username <username>', 'Username')
  .option('-p, --password <password>', 'Password')
  .option('-t, --token <token>', 'JWT token')
  .action(async (options) => {
    const serverUrl = config.get('serverUrl');
    if (!serverUrl) {
      console.error(chalk.red('Error: Server URL not configured. Run `uptime-kuma config` first.'));
      process.exit(1);
    }

    const spinner = ora('Connecting to server...').start();

    try {
      const client = new UptimeKumaClient(serverUrl);
      await client.connect();
      spinner.succeed('Connected to server');

      if (options.token) {
        const loginSpinner = ora('Logging in with token...').start();
        const response = await client.loginByToken(options.token);
        config.set('token', options.token);
        config.delete('username');
        config.delete('password');
        loginSpinner.succeed('Logged in successfully with token');
      } else {
        const username = options.username || await prompt('Username: ');
        const password = options.password || await prompt('Password: ');

        const loginSpinner = ora('Logging in...').start();
        const response = await client.login(username, password);

        if (response.token) {
          config.set('token', response.token);
          config.delete('username');
          config.delete('password');
          loginSpinner.succeed('Logged in successfully. Token saved.');
        } else {
          config.set('username', username);
          config.set('password', password);
          loginSpinner.succeed('Logged in successfully. Credentials saved.');
        }
      }

      client.disconnect();
    } catch (error) {
      spinner.fail(`Login failed: ${error.message}`);
      process.exit(1);
    }
  });

/**
 * Monitor commands
 */
const monitor = program.command('monitor').description('Manage monitors');

monitor
  .command('list')
  .description('List all monitors')
  .option('-j, --json', 'Output as JSON')
  .action(async (options) => {
    const client = await getClient();

    try {
      const monitors = await client.getMonitorList();

      if (options.json) {
        console.log(JSON.stringify(monitors, null, 2));
      } else {
        console.log(chalk.blue.bold('\nMonitors:\n'));
        Object.values(monitors).forEach((mon) => {
          const status = mon.active ? chalk.green('●') : chalk.red('●');
          console.log(`${status} [${mon.id}] ${mon.name} (${mon.type})`);
          if (mon.url) console.log(`  URL: ${mon.url}`);
          if (mon.hostname) console.log(`  Host: ${mon.hostname}`);
        });
        console.log();
      }
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } finally {
      client.disconnect();
    }
  });

monitor
  .command('get <id>')
  .description('Get monitor details')
  .action(async (id) => {
    const client = await getClient();

    try {
      const monitor = await client.getMonitor(parseInt(id));
      console.log(JSON.stringify(monitor, null, 2));
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } finally {
      client.disconnect();
    }
  });

monitor
  .command('add')
  .description('Add a new monitor')
  .requiredOption('-n, --name <name>', 'Monitor name')
  .requiredOption('-t, --type <type>', 'Monitor type (http, ping, port, dns, etc.)')
  .option('-u, --url <url>', 'URL to monitor')
  .option('-h, --hostname <hostname>', 'Hostname')
  .option('-p, --port <port>', 'Port number', parseInt)
  .option('-i, --interval <seconds>', 'Check interval in seconds', parseInt, 60)
  .action(async (options) => {
    const client = await getClient();
    const spinner = ora('Creating monitor...').start();

    try {
      const monitor = {
        type: options.type,
        name: options.name,
        interval: options.interval,
      };

      if (options.url) monitor.url = options.url;
      if (options.hostname) monitor.hostname = options.hostname;
      if (options.port) monitor.port = options.port;

      const result = await client.addMonitor(monitor);
      spinner.succeed(`Monitor created with ID: ${result.monitorID}`);
    } catch (error) {
      spinner.fail(`Failed to create monitor: ${error.message}`);
    } finally {
      client.disconnect();
    }
  });

monitor
  .command('delete <id>')
  .description('Delete a monitor')
  .action(async (id) => {
    const client = await getClient();
    const spinner = ora('Deleting monitor...').start();

    try {
      await client.deleteMonitor(parseInt(id));
      spinner.succeed('Monitor deleted successfully');
    } catch (error) {
      spinner.fail(`Failed to delete monitor: ${error.message}`);
    } finally {
      client.disconnect();
    }
  });

monitor
  .command('pause <id>')
  .description('Pause a monitor')
  .action(async (id) => {
    const client = await getClient();
    const spinner = ora('Pausing monitor...').start();

    try {
      await client.pauseMonitor(parseInt(id));
      spinner.succeed('Monitor paused');
    } catch (error) {
      spinner.fail(`Failed to pause monitor: ${error.message}`);
    } finally {
      client.disconnect();
    }
  });

monitor
  .command('resume <id>')
  .description('Resume a monitor')
  .action(async (id) => {
    const client = await getClient();
    const spinner = ora('Resuming monitor...').start();

    try {
      await client.resumeMonitor(parseInt(id));
      spinner.succeed('Monitor resumed');
    } catch (error) {
      spinner.fail(`Failed to resume monitor: ${error.message}`);
    } finally {
      client.disconnect();
    }
  });

monitor
  .command('heartbeats <id>')
  .description('Get monitor heartbeats')
  .option('-p, --period <hours>', 'Period in hours', parseInt, 24)
  .action(async (id, options) => {
    const client = await getClient();

    try {
      const heartbeats = await client.getMonitorBeats(parseInt(id), options.period);
      console.log(JSON.stringify(heartbeats, null, 2));
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } finally {
      client.disconnect();
    }
  });

/**
 * Status Page commands
 */
const statuspage = program.command('statuspage').description('Manage status pages').alias('sp');

statuspage
  .command('list')
  .description('List all status pages')
  .action(async () => {
    const client = await getClient();

    try {
      const pages = await client.getStatusPages();
      console.log(JSON.stringify(pages, null, 2));
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } finally {
      client.disconnect();
    }
  });

statuspage
  .command('add')
  .description('Add a new status page')
  .requiredOption('-t, --title <title>', 'Status page title')
  .requiredOption('-s, --slug <slug>', 'URL slug')
  .action(async (options) => {
    const client = await getClient();
    const spinner = ora('Creating status page...').start();

    try {
      await client.addStatusPage(options.title, options.slug);
      spinner.succeed(`Status page created: ${options.slug}`);
    } catch (error) {
      spinner.fail(`Failed to create status page: ${error.message}`);
    } finally {
      client.disconnect();
    }
  });

/**
 * Tag commands
 */
const tag = program.command('tag').description('Manage tags');

tag
  .command('list')
  .description('List all tags')
  .action(async () => {
    const client = await getClient();

    try {
      const tags = await client.getTags();
      console.log(JSON.stringify(tags, null, 2));
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } finally {
      client.disconnect();
    }
  });

tag
  .command('add')
  .description('Add a new tag')
  .requiredOption('-n, --name <name>', 'Tag name')
  .option('-c, --color <color>', 'Tag color (hex)')
  .action(async (options) => {
    const client = await getClient();
    const spinner = ora('Creating tag...').start();

    try {
      await client.addTag(options);
      spinner.succeed(`Tag created: ${options.name}`);
    } catch (error) {
      spinner.fail(`Failed to create tag: ${error.message}`);
    } finally {
      client.disconnect();
    }
  });

/**
 * Notification commands
 */
const notification = program.command('notification').description('Manage notifications').alias('notif');

notification
  .command('list')
  .description('List all notification endpoints')
  .action(async () => {
    const client = await getClient();

    try {
      const notifications = await client.getNotifications();
      console.log(JSON.stringify(notifications, null, 2));
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } finally {
      client.disconnect();
    }
  });

/**
 * API Key commands
 */
const apikey = program.command('apikey').description('Manage API keys');

apikey
  .command('list')
  .description('List all API keys')
  .action(async () => {
    const client = await getClient();

    try {
      const apiKeys = await client.getAPIKeyList();
      console.log(JSON.stringify(apiKeys, null, 2));
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
    } finally {
      client.disconnect();
    }
  });

apikey
  .command('add')
  .description('Add a new API key')
  .requiredOption('-n, --name <name>', 'API key name')
  .option('-e, --expires <date>', 'Expiry date (ISO format)')
  .action(async (options) => {
    const client = await getClient();
    const spinner = ora('Creating API key...').start();

    try {
      const result = await client.addAPIKey({
        name: options.name,
        expires: options.expires || null,
        active: true,
      });
      spinner.succeed(`API key created: ${result.key}`);
      console.log(chalk.yellow('\nIMPORTANT: Save this key, it will not be shown again!\n'));
    } catch (error) {
      spinner.fail(`Failed to create API key: ${error.message}`);
    } finally {
      client.disconnect();
    }
  });

// Parse command line arguments
program.parse();
