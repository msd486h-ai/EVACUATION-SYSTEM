import { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { useSensors } from '../hooks/useSensors.jsx';
import { useAlerts } from '../hooks/useAlerts.jsx';
import { SensorCard } from '../components/SensorCard.jsx';
import { ChartWidget } from '../components/ChartWidget.jsx';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { EvacMap } from '../components/EvacMap.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import { createAlert } from '../services/api.js';
import {
  Shield, Siren, Phone, ArrowRight, Activity, Thermometer,
  Cloud, Flame, Wifi, Clock, CheckCircle,
  AlertTriangle, Radio, Users
} from 'lucide-react';

// Quick stat card component
function StatCard({ icon: Icon, label, value, unit, color, trend }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card glass-card-hover p-4"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={18} style={{ color }} />
        </div>
        {trend && (
          <span className="text-xs" style={{ color: trend > 0 ? '#FF4D4D' : '#00FF88' }}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-text-primary">{value}<span className="text-sm text-text-muted ml-1">{unit}</span></p>
      <p className="text-xs text-text-muted mt-1">{label}</p>
    </motion.div>
  );
}

// Emergency action button
function EmergencyButton({ icon: Icon, label, color, onClick }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all"
      style={{
        background: `${color}20`,
        border: `1px solid ${color}40`,
        color,
      }}
    >
      <Icon size={18} />
      {label}
    </motion.button>
  );
}

// Skeleton loader
function SkeletonCard() {
  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-3 mb-3">
        <div className="skeleton w-10 h-10 rounded-xl" />
        <div className="flex-1">
          <div className="skeleton h-4 w-24 mb-2" />
          <div className="skeleton h-3 w-16" />
        </div>
      </div>
      <div className="skeleton h-8 w-32 mb-2" />
      <div className="skeleton h-1.5 w-full" />
    </div>
  );
}

// System safe state
function SafeState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-8 text-center"
    >
      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent-green/10 flex items-center justify-center animate-pulse-green">
        <Shield size={40} className="text-accent-green" />
      </div>
      <h3 className="text-xl font-bold text-accent-green mb-2">System Safe</h3>
      <p className="text-text-secondary text-sm mb-4">All sensors operational. No threats detected.</p>
      <div className="flex justify-center gap-6">
        <div>
          <p className="text-2xl font-bold text-text-primary">98%</p>
          <p className="text-xs text-text-muted">Health Score</p>
        </div>
        <div className="w-px bg-border-glass" />
        <div>
          <p className="text-2xl font-bold text-text-primary">15/15</p>
          <p className="text-xs text-text-muted">Sensors Online</p>
        </div>
        <div className="w-px bg-border-glass" />
        <div>
          <p className="text-2xl font-bold text-text-primary">0</p>
          <p className="text-xs text-text-muted">Active Alerts</p>
        </div>
      </div>
    </motion.div>
  );
}

export function Dashboard() {
  const { sensors, setSensors, isConnected, sensorReadings, serialConnected } = useContext(AppContext);
  const { loading, error } = useSensors();
  const { alerts, addAlert, removeAlert } = useAlerts();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hasCritical = alerts.some(a => a.severity === 'critical');

  // Threshold config matching backend - 3 temp, 6 flame, 6 smoke
  const THRESHOLDS = {
    temp1: { warning: 50, critical: 70, max: 70 },
    temp2: { warning: 50, critical: 70, max: 70 },
    temp3: { warning: 50, critical: 70, max: 70 },
    flame1: { warning: 1, critical: 1, max: 1 },
    flame2: { warning: 1, critical: 1, max: 1 },
    flame3: { warning: 1, critical: 1, max: 1 },
    flame4: { warning: 1, critical: 1, max: 1 },
    flame5: { warning: 1, critical: 1, max: 1 },
    flame6: { warning: 1, critical: 1, max: 1 },
    smoke1: { warning: 30, critical: 50, max: 50 },
    smoke2: { warning: 30, critical: 50, max: 50 },
    smoke3: { warning: 30, critical: 50, max: 50 },
    smoke4: { warning: 30, critical: 50, max: 50 },
    smoke5: { warning: 30, critical: 50, max: 50 },
    smoke6: { warning: 30, critical: 50, max: 50 },
  };

  // Build sensor cards from real-time readings
  const sensorCards = (() => {
    // If we have real data from ESP32
    if (sensorReadings && sensorReadings.source === 'esp32-serial') {
      return Object.entries(sensorReadings)
        .filter(([key, val]) => typeof val === 'number' && key !== 'timestamp' && key !== 'source')
        .map(([key, value]) => {
          const threshold = THRESHOLDS[key];
          let status = 'normal';
          if (threshold) {
            if (value >= threshold.critical) status = 'critical';
            else if (value >= threshold.warning) status = 'warning';
          }
          return {
            id: key,
            name: key.charAt(0).toUpperCase() + key.slice(1) + ' Sensor',
            type: key,
            location: 'ESP32 Sensor Array',
            status,
            value,
            trend: [value * 0.85, value * 0.9, value * 0.88, value * 0.95, value],
            threshold: threshold ? { max: threshold.max } : undefined,
          };
        });
    }
    // Fallback: use sensors from context (from REST API)
    if (sensors.length > 0) return sensors;
    // Last fallback: mock data for demo - 3 temp, 6 flame, 6 smoke
    return [
      { id: 'temp1', name: 'Temperature Sensor 1', type: 'temperature', location: 'Floor 1 - Server Room', status: 'normal', value: 25.5, trend: [23, 24, 24.5, 25, 25.5], threshold: { max: 70 } },
      { id: 'temp2', name: 'Temperature Sensor 2', type: 'temperature', location: 'Floor 2 - Kitchen', status: 'critical', value: 87.3, trend: [72, 78, 82, 85, 87.3], threshold: { max: 70 } },
      { id: 'temp3', name: 'Temperature Sensor 3', type: 'temperature', location: 'Floor 3 - Conference Room', status: 'normal', value: 22.1, trend: [21, 21.5, 22, 22, 22.1], threshold: { max: 70 } },
      { id: 'flame1', name: 'Flame Sensor 1', type: 'flame', location: 'Floor 1 - Server Room', status: 'critical', value: 1, trend: [0, 0, 0, 1, 1], threshold: { max: 1 } },
      { id: 'flame2', name: 'Flame Sensor 2', type: 'flame', location: 'Floor 1 - Lobby', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
      { id: 'flame3', name: 'Flame Sensor 3', type: 'flame', location: 'Floor 2 - Kitchen', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
      { id: 'flame4', name: 'Flame Sensor 4', type: 'flame', location: 'Floor 2 - Office', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
      { id: 'flame5', name: 'Flame Sensor 5', type: 'flame', location: 'Floor 3 - Conference Room', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
      { id: 'flame6', name: 'Flame Sensor 6', type: 'flame', location: 'Floor 3 - Storage', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
      { id: 'smoke1', name: 'Smoke Detector 1', type: 'smoke', location: 'Floor 1 - Server Room', status: 'warning', value: 35, trend: [20, 25, 30, 33, 35], threshold: { max: 50 } },
      { id: 'smoke2', name: 'Smoke Detector 2', type: 'smoke', location: 'Floor 1 - Lobby', status: 'normal', value: 8, trend: [6, 7, 7, 8, 8], threshold: { max: 50 } },
      { id: 'smoke3', name: 'Smoke Detector 3', type: 'smoke', location: 'Floor 2 - Kitchen', status: 'warning', value: 40, trend: [25, 30, 35, 38, 40], threshold: { max: 50 } },
      { id: 'smoke4', name: 'Smoke Detector 4', type: 'smoke', location: 'Floor 2 - Office', status: 'normal', value: 5, trend: [4, 4, 5, 5, 5], threshold: { max: 50 } },
      { id: 'smoke5', name: 'Smoke Detector 5', type: 'smoke', location: 'Floor 3 - Conference Room', status: 'normal', value: 7, trend: [6, 6, 7, 7, 7], threshold: { max: 50 } },
      { id: 'smoke6', name: 'Smoke Detector 6', type: 'smoke', location: 'Floor 3 - Storage', status: 'normal', value: 3, trend: [2, 3, 3, 3, 3], threshold: { max: 50 } },
    ];
  })();

  const mockTemperatureData = [
    { time: '00:00', temp1: 20, temp2: 22, temp3: 19 },
    { time: '04:00', temp1: 22, temp2: 24, temp3: 20 },
    { time: '08:00', temp1: 25, temp2: 28, temp3: 22 },
    { time: '12:00', temp1: 28, temp2: 35, temp3: 24 },
    { time: '16:00', temp1: 26, temp2: 30, temp3: 23 },
    { time: '20:00', temp1: 23, temp2: 26, temp3: 21 },
  ];

  const mockSmokeData = [
    { time: '00:00', smoke1: 5, smoke3: 8 },
    { time: '04:00', smoke1: 8, smoke3: 12 },
    { time: '08:00', smoke1: 12, smoke3: 20 },
    { time: '12:00', smoke1: 18, smoke3: 35 },
    { time: '16:00', smoke1: 10, smoke3: 15 },
    { time: '20:00', smoke1: 7, smoke3: 10 },
  ];

  const handleTriggerAlarm = () => {
    addAlert({ title: 'Fire Alarm Triggered', message: 'Manual fire alarm has been activated. All occupants must evacuate immediately.', severity: 'critical' });
    createAlert({ title: 'Fire Alarm Triggered', message: 'Manual fire alarm has been activated.', severity: 'critical' }).catch(() => {});
  };

  const handleNotifyAuthorities = () => {
    addAlert({ title: 'Authorities Notified', message: 'Emergency services have been dispatched to your location.', severity: 'info' });
    createAlert({ title: 'Authorities Notified', message: 'Emergency services have been dispatched.', severity: 'info' }).catch(() => {});
  };

  const handleStartEvacuation = () => {
    addAlert({ title: 'Evacuation Started', message: 'Building evacuation protocol initiated. Follow illuminated exit signs.', severity: 'critical' });
    createAlert({ title: 'Evacuation Started', message: 'Building evacuation protocol initiated.', severity: 'critical' }).catch(() => {});
  };

  const handleResetSystem = () => {
    addAlert({ title: 'System Reset', message: 'All alerts have been cleared. System returning to monitoring mode.', severity: 'info' });
    createAlert({ title: 'System Reset', message: 'System returning to monitoring mode.', severity: 'info' }).catch(() => {});
  };

  return (
    <div className="p-4 lg:p-6 bg-bg-primary min-h-screen">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-muted mt-1">Real-time monitoring overview</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${
            isConnected ? 'bg-accent-green/10 text-accent-green border border-accent-green/20' : 'bg-accent-red/10 text-accent-red border border-accent-red/20'
          }`}>
            <div className={`status-dot ${isConnected ? 'status-dot-safe' : 'status-dot-critical'}`} />
            {isConnected ? 'Live Data' : 'Offline Mode'}
          </div>
          {serialConnected && (
            <span className="badge badge-safe">
              <span className="status-dot status-dot-safe" />
              ESP32 Connected
            </span>
          )}
          <span className="text-xs text-text-muted font-mono">
            {currentTime.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Active Alerts */}
      <AnimatePresence>
        {alerts.length > 0 && (
          <div className="mb-6 space-y-2">
            {alerts.map(alert => (
              <AlertBanner
                key={alert.id}
                alert={alert}
                onClose={() => removeAlert(alert.id)}
                autoClose={alert.severity !== 'critical'}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <StatCard icon={Thermometer} label="Temp Avg" value={((sensorReadings?.temp1 || 25) + (sensorReadings?.temp2 || 28) + (sensorReadings?.temp3 || 22)) / 3 | 0 || '25.3'} unit="°C" color="#FF4D4D" trend={5.2} />
        <StatCard icon={Flame} label="Flame Alerts" value={String([sensorReadings?.flame1, sensorReadings?.flame2, sensorReadings?.flame3, sensorReadings?.flame4, sensorReadings?.flame5, sensorReadings?.flame6].filter(v => v === 1).length)} unit="/6" color="#FF4D4D" />
        <StatCard icon={Cloud} label="Avg Smoke" value={((sensorReadings?.smoke1 || 12) + (sensorReadings?.smoke2 || 8) + (sensorReadings?.smoke3 || 15) + (sensorReadings?.smoke4 || 10) + (sensorReadings?.smoke5 || 7) + (sensorReadings?.smoke6 || 11)) / 6 | 0 || '10'} unit="%" color="#FFB020" trend={-3.1} />
        <StatCard icon={Wifi} label="Devices Online" value={serialConnected ? '1/1' : '0/1'} unit="" color={serialConnected ? '#00FF88' : '#FF4D4D'} />
        <StatCard icon={Activity} label="Sensors Active" value="15/15" unit="" color="#00FF88" />
        <StatCard icon={AlertTriangle} label="Active Alerts" value={String(alerts.length)} unit="" color={alerts.length > 0 ? '#FF4D4D' : '#00FF88'} />
      </div>

      {/* Emergency Actions Panel */}
      {hasCritical && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-6 glass-card p-5 border-accent-red/30 animate-pulse-glow"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent-red/20 flex items-center justify-center">
              <Siren size={20} className="text-accent-red animate-blink" />
            </div>
            <div>
              <h2 className="font-bold text-accent-red">EMERGENCY ACTIONS</h2>
              <p className="text-xs text-text-muted">Fire detected — immediate response required</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <EmergencyButton icon={Siren} label="Trigger Alarm" color="#FF4D4D" onClick={handleTriggerAlarm} />
            <EmergencyButton icon={Phone} label="Notify Authorities" color="#3B82F6" onClick={handleNotifyAuthorities} />
            <EmergencyButton icon={ArrowRight} label="Start Evacuation" color="#FFB020" onClick={handleStartEvacuation} />
            <EmergencyButton icon={CheckCircle} label="Reset System" color="#00FF88" onClick={handleResetSystem} />
          </div>
        </motion.div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Sensor Cards - Left 2 cols */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-text-primary">Live Sensors</h2>
            <span className="badge badge-safe">
              <span className="status-dot status-dot-safe" />
              {sensorCards.filter(s => s.status === 'normal').length}/{sensorCards.length} Safe
            </span>
          </div>

          {error && (
            <div className="mb-4 glass-card p-4 border-accent-red/30">
              <p className="font-semibold text-accent-red text-sm">Connection Error</p>
              <p className="text-xs text-text-muted mt-1">{error}. Showing demo data.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading ? (
              Array.from({ length: 15 }).map((_, i) => <SkeletonCard key={i} />)
            ) : (
              sensorCards.map((sensor, idx) => (
                <motion.div
                  key={sensor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <SensorCard sensor={sensor} />
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Right column - Emergency + Quick Info */}
        <div className="space-y-4">
          {/* Safe state / Emergency indicator */}
          {!hasCritical ? <SafeState /> : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-5 border-accent-red/30 animate-pulse-glow"
            >
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-accent-red/20 flex items-center justify-center">
                  <Flame size={32} className="text-accent-red animate-blink" />
                </div>
                <h3 className="text-lg font-bold text-accent-red mb-1">FIRE DETECTED</h3>
                <p className="text-sm text-text-secondary">Server Room - Floor 1</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-xs text-text-muted">Risk Level</p>
                    <p className="text-lg font-bold text-accent-red">HIGH</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-xs text-text-muted">Time Since</p>
                    <p className="text-lg font-bold text-accent-orange">2:34</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Occupancy Info */}
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Users size={16} className="text-accent-blue" />
              <h3 className="font-semibold text-sm text-text-primary">Building Occupancy</h3>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-text-secondary">Floor 1</span>
                  <span className="text-text-muted">24 people</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full">
                  <div className="h-full bg-accent-blue rounded-full" style={{ width: '60%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-text-secondary">Floor 2</span>
                  <span className="text-text-muted">18 people</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full">
                  <div className="h-full bg-accent-blue rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-text-secondary">Floor 3</span>
                  <span className="text-text-muted">8 people</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full">
                  <div className="h-full bg-accent-blue rounded-full" style={{ width: '20%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Device Status */}
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Radio size={16} className="text-accent-green" />
              <h3 className="font-semibold text-sm text-text-primary">Device Status</h3>
            </div>
            <div className="space-y-2">
              {['ESP32 Hub', 'GSM Module', 'Smoke Detectors (x6)', 'Flame Sensors (x6)', 'Temp Sensors (x3)'].map((device, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">{device}</span>
                  <span className={`status-dot ${idx === 1 ? 'status-dot-warning' : 'status-dot-safe'}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ChartWidget
          data={mockTemperatureData}
          title="Temperature History"
          subtitle="Last 24 hours - All 3 sensors"
          dataKey="temp1"
          color="#FF4D4D"
        />
        <ChartWidget
          data={mockSmokeData}
          title="Smoke Level Trend"
          subtitle="Last 24 hours - Key detectors"
          dataKey="smoke1"
          color="#FFB020"
        />
      </div>
    </div>
  );
}
