/**
 * Telegram bot integration for emergency alerts.
 * Sends formatted alert messages when sensor thresholds are exceeded.
 */

const TelegramBot = require('node-telegram-bot-api');

class TelegramAlertBot {
  constructor(options = {}) {
    this.token = options.token || process.env.TELEGRAM_BOT_TOKEN;
    this.chatId = options.chatId || process.env.TELEGRAM_CHAT_ID;
    this.bot = null;
    this.enabled = !!(this.token && this.token !== 'your_token_here');
    this.rateLimitMs = 30000; // 30 seconds between messages per sensor
    this.lastSent = {}; // Track last sent time per sensor key
    this.onCommand = options.onCommand || (() => {});
  }

  /**
   * Initialize the Telegram bot.
   */
  init() {
    if (!this.enabled) {
      console.log('[Telegram] Bot not configured. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env');
      return;
    }

    try {
      this.bot = new TelegramBot(this.token, { polling: true });
      console.log('[Telegram] Bot initialized successfully');

      // Register bot commands
      this.registerCommands();

    } catch (err) {
      console.error('[Telegram] Failed to initialize bot:', err.message);
      this.enabled = false;
    }
  }

  /**
   * Register interactive bot commands.
   */
  registerCommands() {
    if (!this.bot) return;

    // /status - Get current sensor readings
    this.bot.onText(/\/status/, (msg) => {
      this.onCommand('status', msg);
    });

    // /sensors - List all sensors
    this.bot.onText(/\/sensors/, (msg) => {
      this.onCommand('sensors', msg);
    });

    // /help - Show available commands
    this.bot.onText(/\/help/, (msg) => {
      const helpText = [
        '🔥 *Smart Fire Evacuation Bot*',
        '',
        'Available commands:',
        '/status - Current sensor readings',
        '/sensors - List all sensors',
        '/help - Show this help message',
        '',
        'You will receive automatic alerts when sensor values exceed safety thresholds.',
      ].join('\n');
      this.bot.sendMessage(msg.chat.id, helpText, { parse_mode: 'Markdown' });
    });

    // Handle unknown commands
    this.bot.on('message', (msg) => {
      if (msg.text && !msg.text.startsWith('/')) {
        this.bot.sendMessage(msg.chat.id, 'Use /help to see available commands.');
      }
    });
  }

  /**
   * Send an alert message to Telegram.
   * Rate-limited to avoid spam (max 1 per sensor per 30 seconds).
   */
  async sendAlert(alert) {
    if (!this.enabled || !this.bot) return;

    const rateKey = `${alert.severity}-${alert.sensor}`;
    const now = Date.now();

    // Rate limit check
    if (this.lastSent[rateKey] && (now - this.lastSent[rateKey]) < this.rateLimitMs) {
      return; // Skip - rate limited
    }

    this.lastSent[rateKey] = now;

    const emoji = alert.severity === 'critical' ? '🚨' : alert.severity === 'warning' ? '⚠️' : 'ℹ️';
    const severityLabel = alert.severity.toUpperCase();

    const message = [
      `${emoji} *${severityLabel} ALERT* ${emoji}`,
      '',
      `*Sensor:* ${alert.sensorLabel || alert.sensor}`,
      `*Value:* ${alert.value}${alert.unit || ''}`,
      `*Threshold:* ${alert.threshold}${alert.unit || ''}`,
      `*Time:* ${new Date(alert.timestamp).toLocaleString()}`,
      '',
      alert.message || '',
    ].join('\n');

    try {
      const chatId = this.chatId || (alert.chatId);
      if (!chatId) {
        console.warn('[Telegram] No chat ID configured. Message not sent.');
        return;
      }
      await this.bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
      console.log(`[Telegram] Alert sent: ${alert.severity} - ${alert.sensor}`);
    } catch (err) {
      console.error('[Telegram] Failed to send alert:', err.message);
    }
  }

  /**
   * Send current sensor status to Telegram.
   */
  async sendStatus(readings, thresholds) {
    if (!this.enabled || !this.bot || !this.chatId) return;

    const lines = ['📊 *Current Sensor Status*\n'];

    for (const [key, value] of Object.entries(readings)) {
      if (typeof value !== 'number') continue;
      const config = thresholds[key];
      if (!config) continue;

      let status = '✅';
      if (value >= config.critical) status = '🔴';
      else if (value >= config.warning) status = '🟡';

      lines.push(`${status} *${config.label}:* ${value}${config.unit}`);
    }

    lines.push(`\n🕐 _Updated: ${new Date().toLocaleString()}_`);

    try {
      await this.bot.sendMessage(this.chatId, lines.join('\n'), { parse_mode: 'Markdown' });
    } catch (err) {
      console.error('[Telegram] Failed to send status:', err.message);
    }
  }

  /**
   * Send a custom message to the configured chat.
   */
  async sendMessage(text) {
    if (!this.enabled || !this.bot || !this.chatId) return;

    try {
      await this.bot.sendMessage(this.chatId, text, { parse_mode: 'Markdown' });
    } catch (err) {
      console.error('[Telegram] Failed to send message:', err.message);
    }
  }

  /**
   * Stop the bot.
   */
  stop() {
    if (this.bot) {
      this.bot.stopPolling();
      console.log('[Telegram] Bot stopped');
    }
  }
}

module.exports = TelegramAlertBot;
