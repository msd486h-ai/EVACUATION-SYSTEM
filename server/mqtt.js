/**
 * MQTT client for ESP32 sensor data.
 *
 * Subscribes to MQTT topics that ESP32 devices publish to,
 * parses incoming JSON payloads, and forwards them through
 * the same callback interface as the serial reader.
 *
 * Topic structure:
 *   fire/sensors       – main sensor readings (JSON)
 *   fire/status        – device online/offline (LWT)
 *   fire/alerts        – device-side alert triggers (optional)
 */

const mqtt = require('mqtt');

class MqttClient {
  /**
   * @param {Object} options
   * @param {string}  options.brokerUrl  – e.g. 'mqtt://localhost:1883'
   * @param {string}  [options.topic]    – subscribe topic (default 'fire/sensors')
   * @param {string}  [options.username] – broker auth username
   * @param {string}  [options.password] – broker auth password
   * @param {Function} options.onData      – called with parsed sensor reading
   * @param {Function} [options.onConnect] – called when connected to broker
   * @param {Function} [options.onDisconnect] – called when disconnected
   * @param {Function} [options.onError]   – called on errors
   */
  constructor(options = {}) {
    this.brokerUrl = options.brokerUrl || process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';
    this.topic = options.topic || process.env.MQTT_TOPIC || 'fire/sensors';
    this.statusTopic = 'fire/status';
    this.username = options.username || process.env.MQTT_USERNAME || null;
    this.password = options.password || process.env.MQTT_PASSWORD || null;

    this.onData = options.onData || (() => {});
    this.onConnect = options.onConnect || (() => {});
    this.onDisconnect = options.onDisconnect || (() => {});
    this.onError = options.onError || (() => {});

    this.client = null;
    this.connected = false;
    this.latestReadings = {};
    this.reconnectTimer = null;
  }

  /**
   * Connect to the MQTT broker and subscribe.
   */
  connect() {
    const opts = {
      clientId: `server-${Math.random().toString(16).slice(2, 10)}`,
      clean: true,
      connectTimeout: 10_000,
      reconnectPeriod: 5_000,       // auto-reconnect by mqtt.js
    };

    if (this.username) opts.username = this.username;
    if (this.password) opts.password = this.password;

    console.log(`[MQTT] Connecting to ${this.brokerUrl} ...`);
    this.client = mqtt.connect(this.brokerUrl, opts);

    this.client.on('connect', () => {
      console.log(`[MQTT] Connected to broker`);
      this.connected = true;

      // Subscribe to sensor data topic
      this.client.subscribe(this.topic, { qos: 1 }, (err) => {
        if (err) {
          console.error('[MQTT] Subscribe error:', err.message);
        } else {
          console.log(`[MQTT] Subscribed to "${this.topic}"`);
        }
      });

      // Subscribe to device status topic (LWT)
      this.client.subscribe(this.statusTopic, { qos: 1 }, (err) => {
        if (err) {
          console.error('[MQTT] Status subscribe error:', err.message);
        } else {
          console.log(`[MQTT] Subscribed to "${this.statusTopic}"`);
        }
      });

      this.onConnect();
    });

    this.client.on('message', (topic, message) => {
      this._handleMessage(topic, message);
    });

    this.client.on('error', (err) => {
      console.error('[MQTT] Error:', err.message);
      this.onError(err);
    });

    this.client.on('close', () => {
      if (this.connected) {
        console.log('[MQTT] Disconnected from broker');
        this.connected = false;
        this.onDisconnect();
      }
    });

    this.client.on('reconnect', () => {
      console.log('[MQTT] Reconnecting...');
    });

    this.client.on('offline', () => {
      if (this.connected) {
        this.connected = false;
        this.onDisconnect();
      }
    });
  }

  /**
   * Handle an incoming MQTT message.
   */
  _handleMessage(topic, message) {
    const payload = message.toString();

    // ── Device status topic (LWT) ──────────────────────────────────────
    if (topic === this.statusTopic) {
      console.log(`[MQTT] Device status: ${payload}`);
      return;
    }

    // ── Sensor data topic ──────────────────────────────────────────────
    try {
      const data = JSON.parse(payload);

      if (typeof data !== 'object' || data === null) {
        console.warn('[MQTT] Invalid payload (not an object):', payload);
        return;
      }

      const reading = {
        ...data,
        timestamp: data.timestamp || new Date().toISOString(),
        source: 'esp32-mqtt',
      };

      this.latestReadings = { ...this.latestReadings, ...reading };
      this.onData(reading);

    } catch (err) {
      // Not JSON – log short lines only
      if (payload.length < 200) {
        console.log('[MQTT] Non-JSON message:', payload);
      }
    }
  }

  /**
   * Publish a message to a topic (e.g. send commands to ESP32).
   */
  publish(topic, message, opts = {}) {
    if (!this.client || !this.connected) {
      console.warn('[MQTT] Cannot publish – not connected');
      return;
    }
    this.client.publish(topic, JSON.stringify(message), { qos: 1, ...opts });
  }

  /**
   * Get the latest sensor readings.
   */
  getLatestReadings() {
    return { ...this.latestReadings };
  }

  /**
   * Disconnect from the broker.
   */
  disconnect() {
    if (this.client) {
      this.client.end(true);
      this.client = null;
    }
    this.connected = false;
  }
}

module.exports = MqttClient;
