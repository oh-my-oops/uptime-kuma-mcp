import { io } from 'socket.io-client';
import { EventEmitter } from 'events';

/**
 * Uptime Kuma Socket.IO Client
 * Handles authentication and API communication with Uptime Kuma server
 */
export class UptimeKumaClient extends EventEmitter {
  constructor(serverUrl) {
    super();
    this.serverUrl = serverUrl;
    this.socket = null;
    this.authenticated = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    // Store monitors received from monitorList event
    this.monitors = {};
    this.monitorListReceived = false;
  }

  /**
   * Connect to Uptime Kuma server
   */
  async connect() {
    return new Promise((resolve, reject) => {
      this.socket = io(this.serverUrl, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: this.maxReconnectAttempts,
      });

      this.socket.on('connect', () => {
        console.log('Connected to Uptime Kuma server');
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('Connection error:', error.message);
        this.reconnectAttempts++;
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          reject(new Error('Failed to connect after maximum attempts'));
        }
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Disconnected from server:', reason);
        this.authenticated = false;
        this.emit('disconnected', reason);
      });

      // Listen for monitorList event (Uptime Kuma v2)
      this.socket.on('monitorList', (data) => {
        this.monitors = data;
        this.monitorListReceived = true;
        this.emit('monitorList', data);
      });
    });
  }

  /**
   * Login with username and password
   */
  async login(username, password, token2FA = null) {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.socket.connected) {
        return reject(new Error('Not connected to server'));
      }

      const loginData = { username, password };
      if (token2FA) {
        loginData.token = token2FA;
      }

      this.socket.emit('login', loginData, (response) => {
        if (response.ok) {
          this.authenticated = true;
          console.log('Logged in successfully');
          resolve(response);
        } else {
          reject(new Error(response.msg || 'Login failed'));
        }
      });
    });
  }

  /**
   * Login with JWT token
   */
  async loginByToken(token) {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.socket.connected) {
        return reject(new Error('Not connected to server'));
      }

      this.socket.emit('loginByToken', token, (response) => {
        if (response.ok) {
          this.authenticated = true;
          console.log('Logged in with token successfully');
          resolve(response);
        } else {
          reject(new Error(response.msg || 'Token login failed'));
        }
      });
    });
  }

  /**
   * Get list of all monitors
   * In Uptime Kuma v2, monitors are pushed via monitorList event after login
   */
  async getMonitorList() {
    // If we already have monitors, return them
    if (this.monitorListReceived) {
      return this.monitors;
    }
    // Wait for monitorList event (max 5 seconds)
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        resolve(this.monitors);
      }, 5000);

      this.once('monitorList', (data) => {
        clearTimeout(timeout);
        resolve(data);
      });
    });
  }

  /**
   * Get monitor details by ID
   */
  async getMonitor(monitorId) {
    return this.emitAsync('getMonitor', monitorId);
  }

  /**
   * Add a new monitor
   */
  async addMonitor(monitor) {
    // Ensure required fields have defaults for Uptime Kuma v2
    const monitorData = {
      type: monitor.type || 'http',
      name: monitor.name,
      url: monitor.url || '',
      hostname: monitor.hostname || '',
      port: monitor.port || null,
      interval: monitor.interval || 60,
      retryInterval: monitor.retryInterval || 60,
      resendInterval: monitor.resendInterval || 0,
      maxretries: monitor.maxretries || 0,
      notificationIDList: monitor.notificationIDList || [],
      accepted_statuscodes: monitor.accepted_statuscodes || ['200-299'],
      // Uptime Kuma v2 requires conditions field
      conditions: monitor.conditions || '[]',
      ...monitor,
    };
    return this.emitAsync('add', monitorData);
  }

  /**
   * Edit an existing monitor
   */
  async editMonitor(monitor) {
    return this.emitAsync('editMonitor', monitor);
  }

  /**
   * Delete a monitor
   */
  async deleteMonitor(monitorId) {
    return this.emitAsync('deleteMonitor', monitorId);
  }

  /**
   * Pause a monitor
   */
  async pauseMonitor(monitorId) {
    return this.emitAsync('pauseMonitor', monitorId);
  }

  /**
   * Resume a monitor
   */
  async resumeMonitor(monitorId) {
    return this.emitAsync('resumeMonitor', monitorId);
  }

  /**
   * Get monitor heartbeats
   */
  async getMonitorBeats(monitorId, period) {
    return this.emitAsync('getMonitorBeats', monitorId, period || 24);
  }

  /**
   * Get all status pages
   */
  async getStatusPages() {
    return this.emitAsync('getStatusPages');
  }

  /**
   * Add a new status page
   */
  async addStatusPage(title, slug) {
    return this.emitAsync('addStatusPage', { title, slug });
  }

  /**
   * Delete a status page
   */
  async deleteStatusPage(slug) {
    return this.emitAsync('deleteStatusPage', slug);
  }

  /**
   * Post an incident to status page
   */
  async postIncident(slug, incident) {
    return this.emitAsync('postIncident', slug, incident);
  }

  /**
   * Get tags
   */
  async getTags() {
    return this.emitAsync('getTags');
  }

  /**
   * Add a tag
   */
  async addTag(tag) {
    return this.emitAsync('addTag', tag);
  }

  /**
   * Edit a tag
   */
  async editTag(tag) {
    return this.emitAsync('editTag', tag);
  }

  /**
   * Delete a tag
   */
  async deleteTag(tagId) {
    return this.emitAsync('deleteTag', tagId);
  }

  /**
   * Add monitor tag
   */
  async addMonitorTag(monitorId, tagId, value) {
    return this.emitAsync('addMonitorTag', { monitorId, tagId, value });
  }

  /**
   * Get settings
   */
  async getSettings() {
    return this.emitAsync('getSettings');
  }

  /**
   * Set settings
   */
  async setSettings(settings, password) {
    return this.emitAsync('setSettings', settings, password);
  }

  /**
   * Get notifications
   */
  async getNotifications() {
    return this.emitAsync('getNotifications');
  }

  /**
   * Add a notification
   */
  async addNotification(notification) {
    return this.emitAsync('addNotification', notification);
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId) {
    return this.emitAsync('deleteNotification', notificationId);
  }

  /**
   * Test a notification
   */
  async testNotification(notification) {
    return this.emitAsync('testNotification', notification);
  }

  /**
   * Get API keys
   */
  async getAPIKeyList() {
    return this.emitAsync('getAPIKeyList');
  }

  /**
   * Add an API key
   */
  async addAPIKey(apiKey) {
    return this.emitAsync('addAPIKey', apiKey);
  }

  /**
   * Delete an API key
   */
  async deleteAPIKey(keyId) {
    return this.emitAsync('deleteAPIKey', keyId);
  }

  /**
   * Disconnect from server
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.authenticated = false;
    }
  }

  /**
   * Helper method to emit socket events with Promise
   */
  emitAsync(event, ...args) {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.socket.connected) {
        return reject(new Error('Not connected to server'));
      }

      if (!this.authenticated && event !== 'login' && event !== 'loginByToken') {
        return reject(new Error('Not authenticated'));
      }

      this.socket.emit(event, ...args, (response) => {
        if (response && response.ok === false) {
          reject(new Error(response.msg || 'Operation failed'));
        } else {
          resolve(response);
        }
      });

      // Timeout after 30 seconds
      setTimeout(() => {
        reject(new Error('Request timeout'));
      }, 30000);
    });
  }
}

export default UptimeKumaClient;
