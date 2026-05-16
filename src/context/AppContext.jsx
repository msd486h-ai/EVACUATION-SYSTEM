import { useState, useCallback } from 'react';
import { AppContext } from './AppContext.context.js';

export { AppContext } from './AppContext.context.js';

let alertIdCounter = 0;

// Default mock sensor readings (used when no backend connected)
// 3 Temperature Sensors + 6 Flame Sensors + 6 Smoke Detectors
const defaultReadings = {
  temp1: 25.5,
  temp2: 28.3,
  temp3: 22.1,
  flame1: 0,
  flame2: 0,
  flame3: 0,
  flame4: 0,
  flame5: 0,
  flame6: 0,
  smoke1: 12,
  smoke2: 8,
  smoke3: 15,
  smoke4: 10,
  smoke5: 7,
  smoke6: 11,
  timestamp: new Date().toISOString(),
  source: 'demo',
};

export function AppProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [sensors, setSensors] = useState([]);
  const [sensorReadings, setSensorReadingsState] = useState(defaultReadings);
  const [isConnected, setIsConnected] = useState(false);
  const [serialConnected, setSerialConnected] = useState(false);

  const addAlert = useCallback((alert) => {
    alertIdCounter += 1;
    setAlerts(prev => {
      // Avoid duplicate alerts (same title + severity within 5 seconds)
      const isDuplicate = prev.some(a =>
        a.title === (alert.sensorLabel || alert.title) &&
        a.severity === alert.severity &&
        Date.now() - (a._addedAt || 0) < 5000
      );
      if (isDuplicate) return prev;
      return [{ id: alertIdCounter, _addedAt: Date.now(), ...alert }, ...prev];
    });
  }, []);

  const removeAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const setSensorReadings = useCallback((readings) => {
    setSensorReadingsState(readings);

    // Also update the sensors array for compatibility with existing components
    if (readings && typeof readings === 'object') {
      const THRESHOLDS_MAP = {
        temp1: { warning: 50, critical: 70, max: 70, type: 'temperature', label: 'Temperature Sensor 1', location: 'Floor 1 - Server Room' },
        temp2: { warning: 50, critical: 70, max: 70, type: 'temperature', label: 'Temperature Sensor 2', location: 'Floor 2 - Kitchen' },
        temp3: { warning: 50, critical: 70, max: 70, type: 'temperature', label: 'Temperature Sensor 3', location: 'Floor 3 - Conference Room' },
        flame1: { warning: 1, critical: 1, max: 1, type: 'flame', label: 'Flame Sensor 1', location: 'Floor 1 - Server Room' },
        flame2: { warning: 1, critical: 1, max: 1, type: 'flame', label: 'Flame Sensor 2', location: 'Floor 1 - Lobby' },
        flame3: { warning: 1, critical: 1, max: 1, type: 'flame', label: 'Flame Sensor 3', location: 'Floor 2 - Kitchen' },
        flame4: { warning: 1, critical: 1, max: 1, type: 'flame', label: 'Flame Sensor 4', location: 'Floor 2 - Office' },
        flame5: { warning: 1, critical: 1, max: 1, type: 'flame', label: 'Flame Sensor 5', location: 'Floor 3 - Conference Room' },
        flame6: { warning: 1, critical: 1, max: 1, type: 'flame', label: 'Flame Sensor 6', location: 'Floor 3 - Storage' },
        smoke1: { warning: 30, critical: 50, max: 50, type: 'smoke', label: 'Smoke Detector 1', location: 'Floor 1 - Server Room' },
        smoke2: { warning: 30, critical: 50, max: 50, type: 'smoke', label: 'Smoke Detector 2', location: 'Floor 1 - Lobby' },
        smoke3: { warning: 30, critical: 50, max: 50, type: 'smoke', label: 'Smoke Detector 3', location: 'Floor 2 - Kitchen' },
        smoke4: { warning: 30, critical: 50, max: 50, type: 'smoke', label: 'Smoke Detector 4', location: 'Floor 2 - Office' },
        smoke5: { warning: 30, critical: 50, max: 50, type: 'smoke', label: 'Smoke Detector 5', location: 'Floor 3 - Conference Room' },
        smoke6: { warning: 30, critical: 50, max: 50, type: 'smoke', label: 'Smoke Detector 6', location: 'Floor 3 - Storage' },
      };

      const sensorArray = Object.entries(readings)
        .filter(([key, val]) => typeof val === 'number' && key !== 'timestamp' && key !== 'source')
        .map(([key, value]) => {
          const config = THRESHOLDS_MAP[key] || {};
          let status = 'normal';
          if (config.critical !== undefined) {
            if (value >= config.critical) status = 'critical';
            else if (value >= config.warning) status = 'warning';
          }
          return {
            id: key,
            name: config.label || key,
            type: config.type || key,
            location: config.location || 'ESP32 Sensor Array',
            status,
            value,
            threshold: config.max ? { max: config.max } : undefined,
          };
        });
      setSensors(sensorArray);
    }
  }, []);

  const value = {
    alerts,
    addAlert,
    removeAlert,
    sensors,
    setSensors,
    sensorReadings,
    setSensorReadings,
    isConnected,
    setIsConnected,
    serialConnected,
    setSerialConnected,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

