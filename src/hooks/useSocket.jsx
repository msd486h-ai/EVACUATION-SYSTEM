import { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { initSocket, disconnectSocket } from '../services/socket.js';

export function useSocket() {
  const { setIsConnected, setSensors, setSensorReadings, addAlert, setSerialConnected } = useContext(AppContext);

  useEffect(() => {
    const sock = initSocket();

    // Connection events
    sock.on('connect', () => {
      setIsConnected(true);
    });

    sock.on('disconnect', () => {
      setIsConnected(false);
    });

    // Real-time sensor data from ESP32
    sock.on('sensor:update', (reading) => {
      if (setSensorReadings) {
        setSensorReadings(reading);
      }
    });

    // Initial state on connection
    sock.on('sensor:initial', (data) => {
      if (data.readings && setSensorReadings) {
        setSensorReadings(data.readings);
      }
    });

    // New alert from backend (threshold exceeded)
    sock.on('alert:new', (alert) => {
      if (addAlert) {
        addAlert({
          ...alert,
          title: alert.sensorLabel || alert.sensor || alert.title,
          message: alert.message || '',
          severity: alert.severity || 'info',
          source: alert.source || 'backend',
          delivered: alert.source === 'esp32' ? ['telegram'] : [],
        });
      }
    });

    // Initial alerts on connection
    sock.on('alerts:initial', (initialAlerts) => {
      if (Array.isArray(initialAlerts)) {
        initialAlerts.forEach(alert => {
          addAlert?.({
            ...alert,
            title: alert.sensorLabel || alert.sensor || alert.title,
            message: alert.message || '',
            severity: alert.severity || 'info',
            source: alert.source || 'backend',
          });
        });
      }
    });

    // Serial connection status
    sock.on('serial:status', ({ connected }) => {
      if (setSerialConnected) {
        setSerialConnected(connected);
      }
    });

    return () => {
      sock.off('connect');
      sock.off('disconnect');
      sock.off('sensor:update');
      sock.off('sensor:initial');
      sock.off('alert:new');
      sock.off('alerts:initial');
      sock.off('serial:status');
      disconnectSocket();
    };
  }, [setIsConnected, setSensors, setSensorReadings, addAlert, setSerialConnected]);
}
