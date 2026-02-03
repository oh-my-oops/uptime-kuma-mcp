#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { UptimeKumaClient } from './uptime-kuma-client.js';
import Conf from 'conf';

// Configuration store
const config = new Conf({
  projectName: 'uptime-kuma-mcp',
});

// Global client instance
let kumaClient = null;

/**
 * Get or create Uptime Kuma client
 */
async function getClient() {
  if (kumaClient && kumaClient.authenticated) {
    return kumaClient;
  }

  const serverUrl = config.get('serverUrl') || process.env.UPTIME_KUMA_URL;
  const username = config.get('username') || process.env.UPTIME_KUMA_USERNAME;
  const password = config.get('password') || process.env.UPTIME_KUMA_PASSWORD;
  const token = config.get('token') || process.env.UPTIME_KUMA_TOKEN;

  if (!serverUrl) {
    throw new Error('Uptime Kuma server URL not configured. Use `uptime-kuma config` or set UPTIME_KUMA_URL environment variable.');
  }

  kumaClient = new UptimeKumaClient(serverUrl);
  await kumaClient.connect();

  // Login with token or username/password
  if (token) {
    await kumaClient.loginByToken(token);
  } else if (username && password) {
    await kumaClient.login(username, password);
  } else {
    throw new Error('Authentication credentials not configured. Use `uptime-kuma login` or set environment variables.');
  }

  return kumaClient;
}

/**
 * MCP Server
 */
const server = new Server(
  {
    name: 'uptime-kuma-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * List available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      // Monitor Management Tools
      {
        name: 'monitor_list',
        description: 'Get list of all monitors',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'monitor_get',
        description: 'Get details of a specific monitor',
        inputSchema: {
          type: 'object',
          properties: {
            monitorId: {
              type: 'number',
              description: 'Monitor ID',
            },
          },
          required: ['monitorId'],
        },
      },
      {
        name: 'monitor_add',
        description: 'Add a new monitor',
        inputSchema: {
          type: 'object',
          properties: {
            type: {
              type: 'string',
              description: 'Monitor type (http, ping, port, dns, keyword, etc.)',
            },
            name: {
              type: 'string',
              description: 'Monitor name',
            },
            url: {
              type: 'string',
              description: 'URL to monitor (for HTTP monitors)',
            },
            hostname: {
              type: 'string',
              description: 'Hostname (for ping/port monitors)',
            },
            port: {
              type: 'number',
              description: 'Port number (for port monitors)',
            },
            interval: {
              type: 'number',
              description: 'Check interval in seconds (default: 60)',
            },
            maxretries: {
              type: 'number',
              description: 'Max retries before marking as down (default: 0)',
            },
            notificationIDList: {
              type: 'array',
              items: { type: 'number' },
              description: 'List of notification IDs to use',
            },
          },
          required: ['type', 'name'],
        },
      },
      {
        name: 'monitor_edit',
        description: 'Edit an existing monitor',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'number',
              description: 'Monitor ID',
            },
            type: {
              type: 'string',
              description: 'Monitor type',
            },
            name: {
              type: 'string',
              description: 'Monitor name',
            },
            url: {
              type: 'string',
              description: 'URL to monitor',
            },
            interval: {
              type: 'number',
              description: 'Check interval in seconds',
            },
            active: {
              type: 'boolean',
              description: 'Whether monitor is active',
            },
          },
          required: ['id'],
        },
      },
      {
        name: 'monitor_delete',
        description: 'Delete a monitor',
        inputSchema: {
          type: 'object',
          properties: {
            monitorId: {
              type: 'number',
              description: 'Monitor ID to delete',
            },
          },
          required: ['monitorId'],
        },
      },
      {
        name: 'monitor_pause',
        description: 'Pause a monitor',
        inputSchema: {
          type: 'object',
          properties: {
            monitorId: {
              type: 'number',
              description: 'Monitor ID to pause',
            },
          },
          required: ['monitorId'],
        },
      },
      {
        name: 'monitor_resume',
        description: 'Resume a paused monitor',
        inputSchema: {
          type: 'object',
          properties: {
            monitorId: {
              type: 'number',
              description: 'Monitor ID to resume',
            },
          },
          required: ['monitorId'],
        },
      },
      {
        name: 'monitor_heartbeats',
        description: 'Get heartbeat data for a monitor',
        inputSchema: {
          type: 'object',
          properties: {
            monitorId: {
              type: 'number',
              description: 'Monitor ID',
            },
            period: {
              type: 'number',
              description: 'Period in hours (default: 24)',
            },
          },
          required: ['monitorId'],
        },
      },

      // Status Page Tools
      {
        name: 'statuspage_list',
        description: 'Get list of all status pages',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'statuspage_add',
        description: 'Add a new status page',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Status page title',
            },
            slug: {
              type: 'string',
              description: 'URL slug for status page',
            },
          },
          required: ['title', 'slug'],
        },
      },
      {
        name: 'statuspage_delete',
        description: 'Delete a status page',
        inputSchema: {
          type: 'object',
          properties: {
            slug: {
              type: 'string',
              description: 'Status page slug',
            },
          },
          required: ['slug'],
        },
      },
      {
        name: 'incident_post',
        description: 'Post an incident to a status page',
        inputSchema: {
          type: 'object',
          properties: {
            slug: {
              type: 'string',
              description: 'Status page slug',
            },
            title: {
              type: 'string',
              description: 'Incident title',
            },
            content: {
              type: 'string',
              description: 'Incident content/description',
            },
            style: {
              type: 'string',
              description: 'Incident style (info, warning, danger, primary)',
            },
          },
          required: ['slug', 'title', 'content'],
        },
      },

      // Tag Management Tools
      {
        name: 'tag_list',
        description: 'Get list of all tags',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'tag_add',
        description: 'Add a new tag',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Tag name',
            },
            color: {
              type: 'string',
              description: 'Tag color (hex)',
            },
          },
          required: ['name'],
        },
      },

      // Notification Tools
      {
        name: 'notification_list',
        description: 'Get list of all notification endpoints',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'notification_add',
        description: 'Add a new notification endpoint',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Notification name',
            },
            type: {
              type: 'string',
              description: 'Notification type (telegram, discord, slack, smtp, etc.)',
            },
            isDefault: {
              type: 'boolean',
              description: 'Apply to all monitors by default',
            },
            applyExisting: {
              type: 'boolean',
              description: 'Apply to existing monitors',
            },
            // Add more notification-specific fields as needed
          },
          required: ['name', 'type'],
        },
      },
      {
        name: 'notification_test',
        description: 'Test a notification endpoint',
        inputSchema: {
          type: 'object',
          properties: {
            notification: {
              type: 'object',
              description: 'Notification configuration to test',
            },
          },
          required: ['notification'],
        },
      },

      // API Key Management
      {
        name: 'apikey_list',
        description: 'Get list of all API keys',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'apikey_add',
        description: 'Add a new API key',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'API key name',
            },
            expires: {
              type: 'string',
              description: 'Expiry date (ISO format)',
            },
            active: {
              type: 'boolean',
              description: 'Whether key is active',
            },
          },
          required: ['name'],
        },
      },
    ],
  };
});

/**
 * Handle tool calls
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const client = await getClient();

    switch (name) {
      // Monitor Management
      case 'monitor_list': {
        const monitors = await client.getMonitorList();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(monitors, null, 2),
            },
          ],
        };
      }

      case 'monitor_get': {
        const monitor = await client.getMonitor(args.monitorId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(monitor, null, 2),
            },
          ],
        };
      }

      case 'monitor_add': {
        const result = await client.addMonitor(args);
        return {
          content: [
            {
              type: 'text',
              text: `Monitor created successfully with ID: ${result.monitorID}`,
            },
          ],
        };
      }

      case 'monitor_edit': {
        await client.editMonitor(args);
        return {
          content: [
            {
              type: 'text',
              text: `Monitor ${args.id} updated successfully`,
            },
          ],
        };
      }

      case 'monitor_delete': {
        await client.deleteMonitor(args.monitorId);
        return {
          content: [
            {
              type: 'text',
              text: `Monitor ${args.monitorId} deleted successfully`,
            },
          ],
        };
      }

      case 'monitor_pause': {
        await client.pauseMonitor(args.monitorId);
        return {
          content: [
            {
              type: 'text',
              text: `Monitor ${args.monitorId} paused`,
            },
          ],
        };
      }

      case 'monitor_resume': {
        await client.resumeMonitor(args.monitorId);
        return {
          content: [
            {
              type: 'text',
              text: `Monitor ${args.monitorId} resumed`,
            },
          ],
        };
      }

      case 'monitor_heartbeats': {
        const heartbeats = await client.getMonitorBeats(args.monitorId, args.period);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(heartbeats, null, 2),
            },
          ],
        };
      }

      // Status Page Management
      case 'statuspage_list': {
        const pages = await client.getStatusPages();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(pages, null, 2),
            },
          ],
        };
      }

      case 'statuspage_add': {
        await client.addStatusPage(args.title, args.slug);
        return {
          content: [
            {
              type: 'text',
              text: `Status page "${args.title}" created with slug: ${args.slug}`,
            },
          ],
        };
      }

      case 'statuspage_delete': {
        await client.deleteStatusPage(args.slug);
        return {
          content: [
            {
              type: 'text',
              text: `Status page "${args.slug}" deleted`,
            },
          ],
        };
      }

      case 'incident_post': {
        await client.postIncident(args.slug, {
          title: args.title,
          content: args.content,
          style: args.style || 'info',
        });
        return {
          content: [
            {
              type: 'text',
              text: `Incident posted to status page "${args.slug}"`,
            },
          ],
        };
      }

      // Tag Management
      case 'tag_list': {
        const tags = await client.getTags();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(tags, null, 2),
            },
          ],
        };
      }

      case 'tag_add': {
        await client.addTag(args);
        return {
          content: [
            {
              type: 'text',
              text: `Tag "${args.name}" created`,
            },
          ],
        };
      }

      // Notification Management
      case 'notification_list': {
        const notifications = await client.getNotifications();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(notifications, null, 2),
            },
          ],
        };
      }

      case 'notification_add': {
        await client.addNotification(args);
        return {
          content: [
            {
              type: 'text',
              text: `Notification "${args.name}" created`,
            },
          ],
        };
      }

      case 'notification_test': {
        await client.testNotification(args.notification);
        return {
          content: [
            {
              type: 'text',
              text: 'Notification test sent successfully',
            },
          ],
        };
      }

      // API Key Management
      case 'apikey_list': {
        const apiKeys = await client.getAPIKeyList();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(apiKeys, null, 2),
            },
          ],
        };
      }

      case 'apikey_add': {
        const result = await client.addAPIKey(args);
        return {
          content: [
            {
              type: 'text',
              text: `API key created: ${result.key}`,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * Start server
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Uptime Kuma MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
