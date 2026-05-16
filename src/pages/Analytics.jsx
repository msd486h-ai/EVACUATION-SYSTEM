import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChartWidget } from '../components/ChartWidget.jsx';
import {
  BarChart3, Calendar, TrendingUp, Activity, Thermometer,
  Cloud, Shield, Clock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const alertFreqData = [
  { time: 'Mon', alerts: 3 }, { time: 'Tue', alerts: 1 }, { time: 'Wed', alerts: 5 },
  { time: 'Thu', alerts: 2 }, { time: 'Fri', alerts: 4 }, { time: 'Sat', alerts: 0 },
  { time: 'Sun', alerts: 1 },
];

const uptimeData = [
  { name: 'ESP32 #1', uptime: 99.8 }, { name: 'ESP32 #2', uptime: 98.5 },
  { name: 'GSM', uptime: 87.2 },
  { name: 'Temp (x3)', uptime: 99.9 }, { name: 'Flame (x6)', uptime: 99.1 },
  { name: 'Smoke (x6)', uptime: 99.5 },
];

const pieData = [
  { name: 'Safe', value: 11, color: '#00FF88' },
  { name: 'Warning', value: 2, color: '#FFB020' },
  { name: 'Critical', value: 2, color: '#FF4D4D' },
];

const sensorHealthData = [
  { time: '00:00', health: 98 }, { time: '04:00', health: 97 },
  { time: '08:00', health: 96 }, { time: '12:00', health: 95 },
  { time: '16:00', health: 97 }, { time: '20:00', health: 98 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-3 py-2 !rounded-xl">
        <p className="text-xs text-text-muted mb-1">{label}</p>
        {payload.map((entry, idx) => (
          <p key={idx} className="text-sm font-semibold" style={{ color: entry.color || entry.fill }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function StatBox({ icon: Icon, label, value, trend, color }) {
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
          <span className="text-xs text-accent-green flex items-center gap-1">
            <TrendingUp size={12} /> {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-text-primary">{value}</p>
      <p className="text-xs text-text-muted mt-1">{label}</p>
    </motion.div>
  );
}

export function Analytics() {
  const [timeRange, setTimeRange] = useState('week');

  return (
    <div className="p-4 lg:p-6 bg-bg-primary min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Analytics</h1>
          <p className="text-sm text-text-muted mt-1">System performance & trends</p>
        </div>
        <div className="flex gap-2">
          {['day', 'week', 'month'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                timeRange === range
                  ? 'bg-white/10 text-text-primary border border-border-glass'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatBox icon={Activity} label="Total Alerts" value="16" trend="-12%" color="#FF4D4D" />
        <StatBox icon={Thermometer} label="Avg Temperature" value="32.5°C" trend="+3%" color="#FFB020" />
        <StatBox icon={Shield} label="System Uptime" value="99.2%" trend="+0.1%" color="#00FF88" />
        <StatBox icon={Clock} label="Response Time" value="1.2s" trend="-8%" color="#3B82F6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Alert Frequency */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <h3 className="font-semibold text-text-primary text-sm mb-4">Alert Frequency</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={alertFreqData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fill: '#B0B7C3', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} tickLine={false} />
              <YAxis tick={{ fill: '#B0B7C3', fontSize: 11 }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="alerts" fill="#FF4D4D" radius={[4, 4, 0, 0]} name="Alerts" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Sensor Health Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <h3 className="font-semibold text-text-primary text-sm mb-4">Sensor Status Distribution</h3>
          <div className="flex items-center justify-center gap-8">
            <ResponsiveContainer width={200} height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {pieData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                  <span className="text-sm text-text-secondary">{item.name}</span>
                  <span className="text-sm font-bold text-text-primary">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Device Uptime */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <h3 className="font-semibold text-text-primary text-sm mb-4">Device Uptime</h3>
          <div className="space-y-3">
            {uptimeData.map((device, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-text-secondary">{device.name}</span>
                  <span className={device.uptime > 95 ? 'text-accent-green' : 'text-accent-orange'}>{device.uptime}%</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${device.uptime}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className="h-full rounded-full"
                    style={{
                      background: device.uptime > 95
                        ? 'linear-gradient(90deg, #00FF88, #00CC6A)'
                        : device.uptime > 90
                          ? 'linear-gradient(90deg, #FFB020, #FF9500)'
                          : 'linear-gradient(90deg, #FF4D4D, #CC3D3D)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Sensor Health Trend */}
        <ChartWidget
          data={sensorHealthData}
          title="Sensor Health Score"
          subtitle="Over the last 24 hours"
          dataKey="health"
          color="#00FF88"
        />
      </div>
    </div>
  );
}
