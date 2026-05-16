/**
 * Threshold configuration for each sensor type.
 * When a reading crosses a threshold, an alert is generated.
 */

const THRESHOLDS = {
  // 3 Temperature Sensors
  temp1: {
    unit: '°C',
    label: 'Temperature Sensor 1',
    warning: 50,
    critical: 70,
    icon: 'thermometer',
    type: 'temperature',
    location: 'Floor 1 - Server Room',
  },
  temp2: {
    unit: '°C',
    label: 'Temperature Sensor 2',
    warning: 50,
    critical: 70,
    icon: 'thermometer',
    type: 'temperature',
    location: 'Floor 2 - Kitchen',
  },
  temp3: {
    unit: '°C',
    label: 'Temperature Sensor 3',
    warning: 50,
    critical: 70,
    icon: 'thermometer',
    type: 'temperature',
    location: 'Floor 3 - Conference Room',
  },
  // 6 Flame Sensors
  flame1: {
    unit: '',
    label: 'Flame Sensor 1',
    warning: 1,
    critical: 1,
    icon: 'flame',
    type: 'flame',
    location: 'Floor 1 - Server Room',
  },
  flame2: {
    unit: '',
    label: 'Flame Sensor 2',
    warning: 1,
    critical: 1,
    icon: 'flame',
    type: 'flame',
    location: 'Floor 1 - Lobby',
  },
  flame3: {
    unit: '',
    label: 'Flame Sensor 3',
    warning: 1,
    critical: 1,
    icon: 'flame',
    type: 'flame',
    location: 'Floor 2 - Kitchen',
  },
  flame4: {
    unit: '',
    label: 'Flame Sensor 4',
    warning: 1,
    critical: 1,
    icon: 'flame',
    type: 'flame',
    location: 'Floor 2 - Office',
  },
  flame5: {
    unit: '',
    label: 'Flame Sensor 5',
    warning: 1,
    critical: 1,
    icon: 'flame',
    type: 'flame',
    location: 'Floor 3 - Conference Room',
  },
  flame6: {
    unit: '',
    label: 'Flame Sensor 6',
    warning: 1,
    critical: 1,
    icon: 'flame',
    type: 'flame',
    location: 'Floor 3 - Storage',
  },
  // 6 Smoke Detectors
  smoke1: {
    unit: '%',
    label: 'Smoke Detector 1',
    warning: 30,
    critical: 50,
    icon: 'cloud',
    type: 'smoke',
    location: 'Floor 1 - Server Room',
  },
  smoke2: {
    unit: '%',
    label: 'Smoke Detector 2',
    warning: 30,
    critical: 50,
    icon: 'cloud',
    type: 'smoke',
    location: 'Floor 1 - Lobby',
  },
  smoke3: {
    unit: '%',
    label: 'Smoke Detector 3',
    warning: 30,
    critical: 50,
    icon: 'cloud',
    type: 'smoke',
    location: 'Floor 2 - Kitchen',
  },
  smoke4: {
    unit: '%',
    label: 'Smoke Detector 4',
    warning: 30,
    critical: 50,
    icon: 'cloud',
    type: 'smoke',
    location: 'Floor 2 - Office',
  },
  smoke5: {
    unit: '%',
    label: 'Smoke Detector 5',
    warning: 30,
    critical: 50,
    icon: 'cloud',
    type: 'smoke',
    location: 'Floor 3 - Conference Room',
  },
  smoke6: {
    unit: '%',
    label: 'Smoke Detector 6',
    warning: 30,
    critical: 50,
    icon: 'cloud',
    type: 'smoke',
    location: 'Floor 3 - Storage',
  },
};

/**
 * Evaluate a sensor reading against thresholds.
 * Returns { severity: 'normal'|'warning'|'critical', threshold, message }
 */
function evaluateReading(key, value) {
  const config = THRESHOLDS[key];
  if (!config) return { severity: 'normal', threshold: null, message: '' };

  if (value >= config.critical) {
    return {
      severity: 'critical',
      threshold: config.critical,
      message: `${config.label} is CRITICAL at ${value}${config.unit} (threshold: ${config.critical}${config.unit})`,
    };
  }
  if (value >= config.warning) {
    return {
      severity: 'warning',
      threshold: config.warning,
      message: `${config.label} is WARNING at ${value}${config.unit} (threshold: ${config.warning}${config.unit})`,
    };
  }
  return { severity: 'normal', threshold: config.critical, message: '' };
}

/**
 * Evaluate all readings in a sensor data object.
 * Returns an array of alerts for any values exceeding thresholds.
 */
function evaluateAll(readings) {
  const alerts = [];
  for (const [key, value] of Object.entries(readings)) {
    if (typeof value !== 'number') continue;
    const result = evaluateReading(key, value);
    if (result.severity !== 'normal') {
      alerts.push({
        sensor: key,
        value,
        ...result,
        timestamp: new Date().toISOString(),
      });
    }
  }
  return alerts;
}

module.exports = { THRESHOLDS, evaluateReading, evaluateAll };
