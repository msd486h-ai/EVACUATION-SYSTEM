/**
 * Serial port reader for ESP32.
 * Reads JSON-formatted sensor data from ESP32 via USB serial connection.
 */

const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

class SerialReader {
  constructor(options = {}) {
    this.portPath = options.portPath || process.env.SERIAL_PORT || null;
    this.baudRate = parseInt(options.baudRate || process.env.SERIAL_BAUD || '115200', 10);
    this.port = null;
    this.parser = null;
    this.onData = options.onData || (() => {});
    this.onError = options.onError || (() => {});
    this.onConnect = options.onConnect || (() => {});
    this.onDisconnect = options.onDisconnect || (() => {});
    this.latestReadings = {};
    this.connected = false;
    this.reconnectTimer = null;
  }

  /**
   * Auto-detect the ESP32 serial port.
   * Returns the port path or null.
   */
  async autoDetect() {
    try {
      const ports = await SerialPort.list();
      // Look for common ESP32 identifiers
      const espPort = ports.find(p =>
        (p.manufacturer && (
          p.manufacturer.includes('Espressif') ||
          p.manufacturer.includes('Silicon Labs') ||
          p.manufacturer.includes('CH340') ||
          p.manufacturer.includes('CP210') ||
          p.manufacturer.includes('WCH')
        )) ||
        (p.vendorId && (
          p.vendorId === '10c4' ||  // CP210x
          p.vendorId === '1a86' ||  // CH340
          p.vendorId === '303a'     // ESP32 USB-JTAG
        ))
      );
      if (espPort) {
        console.log(`[Serial] Auto-detected ESP32 on ${espPort.path} (${espPort.manufacturer || 'unknown'})`);
        return espPort.path;
      }
      // Fallback: return first available COM port
      if (ports.length > 0) {
        console.log(`[Serial] No ESP32 auto-detected. Using first available port: ${ports[0].path}`);
        return ports[0].path;
      }
      return null;
    } catch (err) {
      console.error('[Serial] Auto-detect failed:', err.message);
      return null;
    }
  }

  /**
   * Connect to the serial port and start reading.
   */
  async connect() {
    // Auto-detect if no port specified
    if (!this.portPath) {
      this.portPath = await this.autoDetect();
    }

    if (!this.portPath) {
      console.error('[Serial] No serial port found. Connect ESP32 and restart, or set SERIAL_PORT in .env');
      this.onError(new Error('No serial port found'));
      // Retry after 5 seconds
      this.scheduleReconnect();
      return;
    }

    console.log(`[Serial] Connecting to ${this.portPath} at ${this.baudRate} baud...`);

    try {
      this.port = new SerialPort({
        path: this.portPath,
        baudRate: this.baudRate,
        autoOpen: false,
      });

      this.parser = this.port.pipe(new ReadlineParser({ delimiter: '\n' }));

      // Handle incoming data
      this.parser.on('data', (line) => {
        this.processLine(line.trim());
      });

      // Handle port errors
      this.port.on('error', (err) => {
        console.error('[Serial] Port error:', err.message);
        this.connected = false;
        this.onDisconnect();
        this.onError(err);
        this.scheduleReconnect();
      });

      // Handle port close
      this.port.on('close', () => {
        console.log('[Serial] Port closed');
        this.connected = false;
        this.onDisconnect();
        this.scheduleReconnect();
      });

      // Open the port
      this.port.open((err) => {
        if (err) {
          console.error('[Serial] Failed to open port:', err.message);
          this.onError(err);
          this.scheduleReconnect();
          return;
        }
        console.log('[Serial] Connected successfully');
        this.connected = true;
        this.onConnect();
      });

    } catch (err) {
      console.error('[Serial] Connection failed:', err.message);
      this.onError(err);
      this.scheduleReconnect();
    }
  }

  /**
   * Process a single line of serial data.
   * Expected format: JSON object with sensor readings
   * e.g. {"temperature":25.5,"smoke":12,"gas":340,"humidity":45,"co2":600}
   */
  processLine(line) {
    if (!line) return;

    try {
      const data = JSON.parse(line);

      // Validate that we got an object with numeric values
      if (typeof data !== 'object' || data === null) {
        console.warn('[Serial] Invalid data format (not an object):', line);
        return;
      }

      // Add timestamp and source
      const reading = {
        ...data,
        timestamp: new Date().toISOString(),
        source: 'esp32-serial',
      };

      // Update latest readings
      this.latestReadings = { ...this.latestReadings, ...reading };

      // Emit to callback
      this.onData(reading);

    } catch (err) {
      // Not valid JSON - could be debug output from ESP32
      // Only log at debug level to avoid spam
      if (line.length < 200) {
        console.log('[Serial] Non-JSON line:', line);
      }
    }
  }

  /**
   * Schedule a reconnection attempt.
   */
  scheduleReconnect() {
    if (this.reconnectTimer) return; // Already scheduled
    const delay = 5000;
    console.log(`[Serial] Reconnecting in ${delay / 1000}s...`);
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (!this.connected) {
        // Re-auto-detect on reconnect
        this.portPath = process.env.SERIAL_PORT || null;
        await this.connect();
      }
    }, delay);
  }

  /**
   * Get the latest sensor readings.
   */
  getLatestReadings() {
    return { ...this.latestReadings };
  }

  /**
   * Disconnect from the serial port.
   */
  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.port && this.port.isOpen) {
      this.port.close();
    }
    this.connected = false;
  }

  /**
   * List available serial ports.
   */
  static async listPorts() {
    return SerialPort.list();
  }
}

module.exports = SerialReader;
