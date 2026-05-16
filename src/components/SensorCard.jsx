import { motion } from 'framer-motion';
import {
  Thermometer, Cloud, Droplets, Wind, Wifi, WifiOff,
  Activity, Gauge, Flame
} from 'lucide-react';

const sensorIcons = {
  temperature: Thermometer,
  flame: Flame,
  smoke: Cloud,
  gas: Wind,
  humidity: Droplets,
  co2: Gauge,
  network: Wifi,
  default: Activity,
};

const sensorUnits = {
  temperature: '°C',
  flame: '',
  smoke: '%',
  gas: 'ppm',
  humidity: '%',
  co2: 'ppm',
  network: '',
  default: '',
};

// Mini sparkline component using SVG
function Sparkline({ data, color, width = 80, height = 28 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1);

  const points = data.map((val, i) => `${i * step},${height - ((val - min) / range) * (height - 4) - 2}`).join(' ');
  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#grad-${color.replace('#', '')})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function getGlowClass(status) {
  switch (status) {
    case 'critical': return 'glow-red';
    case 'warning': return 'glow-orange';
    case 'normal': return 'glow-green';
    default: return '';
  }
}

export function SensorCard({ sensor, variant = 'default' }) {
  const status = sensor.status || 'normal';
  const sensorType = sensor.type || 'default';
  const Icon = sensorIcons[sensorType] || sensorIcons.default;
  const unit = sensorUnits[sensorType] || sensorUnits.default;
  const value = sensor.value ?? sensor.temperature ?? sensor.smokeLevel ?? 0;

  const accentColor =
    status === 'critical' ? '#FF4D4D' :
    status === 'warning' ? '#FFB020' :
    '#00FF88';

  const statusLabel =
    status === 'critical' ? 'Critical' :
    status === 'warning' ? 'Warning' :
    'Safe';

  // Generate mock trend data for sparkline
  const trendData = sensor.trend || [value * 0.8, value * 0.9, value * 0.85, value * 0.95, value];

  const isCompact = variant === 'compact';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className={`glass-card glass-card-hover p-4 ${getGlowClass(status)} ${
        status === 'critical' ? 'border-accent-red/30 animate-pulse-glow' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${accentColor}15` }}
          >
            <Icon
              size={20}
              style={{ color: accentColor }}
              className={status === 'critical' ? 'animate-blink' : ''}
            />
          </div>
          <div>
            <h3 className="font-semibold text-text-primary text-sm">{sensor.name}</h3>
            <p className="text-xs text-text-muted">{sensor.location || sensor.type}</p>
          </div>
        </div>
        <span className={`badge badge-${status === 'normal' ? 'safe' : status}`}>
          <span className={`status-dot status-dot-${status === 'normal' ? 'safe' : status}`} />
          {statusLabel}
        </span>
      </div>

      {/* Value Display */}
      <div className="flex items-end justify-between mt-2">
        <div>
          <span className="text-3xl font-bold" style={{ color: accentColor }}>
            {typeof value === 'number' ? value.toFixed(1) : value}
          </span>
          <span className="text-sm text-text-muted ml-1">{unit}</span>
        </div>
        {!isCompact && (
          <Sparkline data={trendData} color={accentColor} />
        )}
      </div>

      {/* Threshold Indicator */}
      {!isCompact && sensor.threshold && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-text-muted mb-1">
            <span>Threshold</span>
            <span>{sensor.threshold.max}{unit}</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, (value / sensor.threshold.max) * 100)}%`,
                background: `linear-gradient(90deg, #00FF88, ${accentColor})`,
              }}
            />
          </div>
        </div>
      )}

      {/* Extra info for non-compact */}
      {!isCompact && (sensor.temperature !== undefined || sensor.smokeLevel !== undefined) && (
        <div className="mt-3 pt-3 border-t border-border-glass flex gap-4">
          {sensor.temperature !== undefined && (
            <div className="flex items-center gap-1.5">
              <Thermometer size={12} className="text-text-muted" />
              <span className="text-xs text-text-secondary">{sensor.temperature}°C</span>
            </div>
          )}
          {sensor.smokeLevel !== undefined && (
            <div className="flex items-center gap-1.5">
              <Cloud size={12} className="text-text-muted" />
              <span className="text-xs text-text-secondary">{sensor.smokeLevel}%</span>
            </div>
          )}
          {sensor.battery !== undefined && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-text-muted">Battery: {sensor.battery}%</span>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
