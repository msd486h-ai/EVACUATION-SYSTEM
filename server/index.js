/**
 * Smart Fire Evacuation - Backend Server
 *
 * Receives sensor data from ESP32 via MQTT or Serial port,
 * broadcasts to frontend via Socket.io,
 * and sends alerts to Telegram bot.
 */

require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const SerialReader = require('./serial');
const MqttClient = require('./mqtt');
const TelegramAlertBot = require('./telegram');
const { THRESHOLDS, evaluateAll } = require('./thresholds');

// ─── Configuration ───────────────────────────────────────────────────────────

const PORT = parseInt(process.env.PORT || '3000', 10);
const SERIAL_PORT = process.env.SERIAL_PORT || null;
const SERIAL_BAUD = parseInt(process.env.SERIAL_BAUD || '115200', 10);
const MQTT_ENABLED = process.env.MQTT_ENABLED !== 'false';  // enabled by default
const SERIAL_ENABLED = process.env.SERIAL_ENABLED !== 'false';  // enabled by default

// ─── State ───────────────────────────────────────────────────────────────────

const sensorHistory = {};      // { temperature: [{value, timestamp}, ...], ... }
const alerts = [];             // Array of all alerts
const MAX_HISTORY = 100;       // Max data points per sensor
const MAX_ALERTS = 200;        // Max alerts to keep in memory
let connectedClients = 0;
let mqttClient = null;         // MQTT client instance
let serialReader = null;       // Serial reader instance

// ─── Express Setup ───────────────────────────────────────────────────────────

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// ─── Socket.io Setup ─────────────────────────────────────────────────────────

const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  connectedClients++;
  console.log(`[Socket] Client connected (${connectedClients} total)`);

  // Send current state to newly connected client
  const latestReadings = getLatestReadings();
  socket.emit('sensor:initial', {
    readings: latestReadings,
    history: sensorHistory,
    thresholds: THRESHOLDS,
  });

  // Send recent alerts
  socket.emit('alerts:initial', alerts.slice(-20));

  socket.on('disconnect', () => {
    connectedClients--;
    console.log(`[Socket] Client disconnected (${connectedClients} total)`);
  });
});

// ─── REST API Endpoints ──────────────────────────────────────────────────────

// Get current sensor readings (from MQTT or Serial)
app.get('/api/sensors', (req, res) => {
  const readings = getLatestReadings();
  const sensorArray = Object.entries(readings)
    .filter(([_, v]) => typeof v === 'number')
    .map(([key, value]) => {
      const config = THRESHOLDS[key] || {};
      const evaluation = evaluateAll({ [key]: value });
      return {
        id: key,
        name: config.label || key,
        type: config.type || key,
        location: config.location || 'ESP32 Sensor Array',
        value,
        unit: config.unit || '',
        status: evaluation.length > 0 ? evaluation[0].severity : 'normal',
        threshold: config.critical ? { max: config.critical } : undefined,
        trend: (sensorHistory[key] || []).slice(-5).map(h => h.value),
        timestamp: readings.timestamp,
      };
    });

  res.json({ data: sensorArray });
});

// Get sensor history for charts
app.get('/api/sensors/history', (req, res) => {
  res.json(sensorHistory);
});

// Get alerts
app.get('/api/alerts', (req, res) => {
  const limit = parseInt(req.query.limit || '50', 10);
  res.json(alerts.slice(-limit));
});

// Get system status
app.get('/api/status', (req, res) => {
  const readings = getLatestReadings();
  res.json({
    mqttConnected: mqttClient ? mqttClient.connected : false,
    serialConnected: serialReader ? serialReader.connected : false,
    connectedClients,
    latestReadings: readings,
    alertCount: alerts.length,
    criticalCount: alerts.filter(a => a.severity === 'critical').length,
    uptime: process.uptime(),
  });
});

// Get thresholds
app.get('/api/thresholds', (req, res) => {
  res.json(THRESHOLDS);
});

// Get evacuation paths (static data)
app.get('/api/evacuation-paths', (req, res) => {
  const routes = [
    { name: 'Primary Exit - North Stairwell', status: 'safe', distance: '45m', time: '1 min' },
    { name: 'Secondary Exit - South Corridor', status: 'safe', distance: '62m', time: '1.5 min' },
    { name: 'East Emergency Exit', status: 'safe', distance: '55m', time: '1.2 min' },
    { name: 'West Exit', status: 'blocked', distance: '-', time: '-' },
  ];
  res.json(routes);
});

// Get available serial ports
app.get('/api/ports', async (req, res) => {
  try {
    const ports = await SerialReader.listPorts();
    res.json(ports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get MQTT status
app.get('/api/mqtt-status', (req, res) => {
  res.json({
    enabled: MQTT_ENABLED,
    connected: mqttClient ? mqttClient.connected : false,
    broker: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    topic: process.env.MQTT_TOPIC || 'fire/sensors',
  });
});

// Manual alert trigger (for testing from frontend)
app.post('/api/alerts', (req, res) => {
  const { title, message, severity } = req.body;
  const alert = {
    id: Date.now(),
    title,
    message,
    severity: severity || 'info',
    timestamp: new Date().toISOString(),
    source: 'manual',
  };
  alerts.push(alert);
  if (alerts.length > MAX_ALERTS) alerts.shift();

  io.emit('alert:new', alert);

  // Also send to Telegram
  if (telegramBot.enabled) {
    telegramBot.sendAlert({
      sensor: title,
      sensorLabel: title,
      value: '',
      threshold: '',
      severity: alert.severity,
      message,
      timestamp: alert.timestamp,
    });
  }

  res.json(alert);
});

// ─── Unified Data Handler ─────────────────────────────────────────────────────

/**
 * Process a sensor reading from any source (MQTT or Serial).
 * Stores history, broadcasts via Socket.io, evaluates thresholds,
 * and triggers alerts + Telegram notifications.
 */
function handleSensorReading(reading) {
  // Store in history
  for (const [key, value] of Object.entries(reading)) {
    if (typeof value !== 'number') continue;
    if (!sensorHistory[key]) sensorHistory[key] = [];
    sensorHistory[key].push({ value, timestamp: reading.timestamp });
    if (sensorHistory[key].length > MAX_HISTORY) {
      sensorHistory[key].shift();
    }
  }

  // Broadcast to all connected clients
  io.emit('sensor:update', reading);

  // Evaluate thresholds
  const newAlerts = evaluateAll(reading);
  for (const alert of newAlerts) {
    const config = THRESHOLDS[alert.sensor] || {};
    const fullAlert = {
      id: `${alert.sensor}-${Date.now()}`,
      sensor: alert.sensor,
      sensorLabel: config.label || alert.sensor,
      value: alert.value,
      unit: config.unit || '',
      threshold: alert.threshold,
      severity: alert.severity,
      message: alert.message,
      timestamp: alert.timestamp,
      source: 'esp32',
    };

    // Check for duplicate recent alerts (same sensor + severity within 30s)
    const recent = alerts.find(a =>
      a.sensor === fullAlert.sensor &&
      a.severity === fullAlert.severity &&
      (Date.now() - new Date(a.timestamp).getTime()) < 30000
    );

    if (!recent) {
      alerts.push(fullAlert);
      if (alerts.length > MAX_ALERTS) alerts.shift();

      // Broadcast alert to frontend
      io.emit('alert:new', fullAlert);

      // Send to Telegram
      telegramBot.sendAlert(fullAlert);

      console.log(`[Alert] ${fullAlert.severity.toUpperCase()}: ${fullAlert.message}`);
    }
  }
}

/**
 * Get latest readings by merging data from both MQTT and Serial sources.
 */
function getLatestReadings() {
  const serialData = serialReader ? serialReader.getLatestReadings() : {};
  const mqttData = mqttClient ? mqttClient.getLatestReadings() : {};
  return { ...serialData, ...mqttData };
}

// ─── Serial Port Reader ──────────────────────────────────────────────────────

if (SERIAL_ENABLED) {
  serialReader = new SerialReader({
    portPath: SERIAL_PORT,
    baudRate: SERIAL_BAUD,
    onData: handleSensorReading,
    onConnect: () => {
      io.emit('serial:status', { connected: true });
    },
    onDisconnect: () => {
      io.emit('serial:status', { connected: false });
    },
    onError: (err) => {
      console.error('[Serial] Error:', err.message);
    },
  });
}

// ─── MQTT Client ─────────────────────────────────────────────────────────────

if (MQTT_ENABLED) {
  mqttClient = new MqttClient({
    onData: handleSensorReading,
    onConnect: () => {
      io.emit('mqtt:status', { connected: true });
    },
    onDisconnect: () => {
      io.emit('mqtt:status', { connected: false });
    },
    onError: (err) => {
      console.error('[MQTT] Error:', err.message);
    },
  });
}

// ─── Telegram Bot ────────────────────────────────────────────────────────────

const telegramBot = new TelegramAlertBot({
  onCommand: async (command, msg) => {
    const chatId = msg.chat.id.toString();

    if (command === 'status') {
      const readings = serialReader.getLatestReadings();
      await telegramBot.sendStatus(readings, THRESHOLDS);
    }

    if (command === 'sensors') {
      const readings = serialReader.getLatestReadings();
      const lines = ['📡 *Connected Sensors*\n'];
      for (const [key, config] of Object.entries(THRESHOLDS)) {
        const value = readings[key];
        if (value !== undefined) {
          lines.push(`• ${config.label}: ${value}${config.unit}`);
        }
      }
      await telegramBot.sendMessage(lines.join('\n'));
    }
  },
});

telegramBot.init();

// ─── Start Server ────────────────────────────────────────────────────────────

server.listen(PORT, () => {
  console.log('');
  console.log('  🔥 Smart Fire Evacuation - Backend Server');
  console.log('  ──────────────────────────────────────────');
  console.log(`  Server:    http://localhost:${PORT}`);
  console.log(`  API:       http://localhost:${PORT}/api/sensors`);
  console.log(`  Socket.io: ws://localhost:${PORT}`);
  console.log(`  MQTT:      ${MQTT_ENABLED ? 'Enabled' : 'Disabled'}${mqttClient && mqttClient.connected ? ' (Connected)' : ''}`);
  console.log(`  Serial:    ${SERIAL_ENABLED ? 'Enabled' : 'Disabled'}`);
  console.log(`  Telegram:  ${telegramBot.enabled ? 'Configured' : 'Not configured'}`);
  console.log('');

  // Connect MQTT client
  if (MQTT_ENABLED && mqttClient) {
    mqttClient.connect();
  }

  // Connect serial port after a short delay
  if (SERIAL_ENABLED && serialReader) {
    setTimeout(() => {
      serialReader.connect();
    }, 1000);
  }
});

// ─── Graceful Shutdown ───────────────────────────────────────────────────────

process.on('SIGINT', () => {
  console.log('\n[Server] Shutting down...');
  if (serialReader) serialReader.disconnect();
  if (mqttClient) mqttClient.disconnect();
  telegramBot.stop();
  server.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  if (serialReader) serialReader.disconnect();
  if (mqttClient) mqttClient.disconnect();
  telegramBot.stop();
  server.close();
  process.exit(0);
});
