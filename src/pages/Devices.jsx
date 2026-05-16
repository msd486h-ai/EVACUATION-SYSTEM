import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Radio, Cpu, Wifi, WifiOff, Battery, Signal, RefreshCw,
  Search, MoreVertical, Power, Download, Zap
} from 'lucide-react';

const mockDevices = [
  {
    id: 1, name: 'ESP32 Hub #1', type: 'ESP32', location: 'Floor 1 - MDF',
    online: true, battery: 92, signal: 95, lastSync: '2 min ago',
    firmware: 'v2.4.1', ip: '192.168.1.101',
  },
  {
    id: 2, name: 'ESP32 Hub #2', type: 'ESP32', location: 'Floor 2 - IDF',
    online: true, battery: 78, signal: 88, lastSync: '5 min ago',
    firmware: 'v2.4.1', ip: '192.168.1.102',
  },
  {
    id: 3, name: 'GSM Module', type: 'GSM', location: 'Floor 1 - Server Room',
    online: false, battery: 45, signal: 12, lastSync: '2 hrs ago',
    firmware: 'v1.8.3', ip: 'N/A',
  },
  {
    id: 4, name: 'Temperature Sensor 1', type: 'Temperature', location: 'Floor 1 - Server Room',
    online: true, battery: 95, signal: 94, lastSync: '1 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.110',
  },
  {
    id: 5, name: 'Temperature Sensor 2', type: 'Temperature', location: 'Floor 2 - Kitchen',
    online: true, battery: 90, signal: 89, lastSync: '1 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.111',
  },
  {
    id: 6, name: 'Temperature Sensor 3', type: 'Temperature', location: 'Floor 3 - Conf Room',
    online: true, battery: 88, signal: 91, lastSync: '1 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.112',
  },
  {
    id: 7, name: 'Flame Sensor 1', type: 'Flame', location: 'Floor 1 - Server Room',
    online: true, battery: 85, signal: 92, lastSync: '1 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.120',
  },
  {
    id: 8, name: 'Flame Sensor 2', type: 'Flame', location: 'Floor 1 - Lobby',
    online: true, battery: 82, signal: 90, lastSync: '2 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.121',
  },
  {
    id: 9, name: 'Flame Sensor 3', type: 'Flame', location: 'Floor 2 - Kitchen',
    online: true, battery: 79, signal: 88, lastSync: '2 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.122',
  },
  {
    id: 10, name: 'Flame Sensor 4', type: 'Flame', location: 'Floor 2 - Office',
    online: true, battery: 81, signal: 87, lastSync: '2 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.123',
  },
  {
    id: 11, name: 'Flame Sensor 5', type: 'Flame', location: 'Floor 3 - Conf Room',
    online: true, battery: 84, signal: 91, lastSync: '3 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.124',
  },
  {
    id: 12, name: 'Flame Sensor 6', type: 'Flame', location: 'Floor 3 - Storage',
    online: true, battery: 77, signal: 85, lastSync: '3 min ago',
    firmware: 'v3.1.0', ip: '192.168.1.125',
  },
  {
    id: 13, name: 'Smoke Detector 1', type: 'Smoke', location: 'Floor 1 - Server Room',
    online: true, battery: 93, signal: 94, lastSync: '1 min ago',
    firmware: 'v3.2.0', ip: '192.168.1.130',
  },
  {
    id: 14, name: 'Smoke Detector 2', type: 'Smoke', location: 'Floor 1 - Lobby',
    online: true, battery: 91, signal: 93, lastSync: '1 min ago',
    firmware: 'v3.2.0', ip: '192.168.1.131',
  },
  {
    id: 15, name: 'Smoke Detector 3', type: 'Smoke', location: 'Floor 2 - Kitchen',
    online: true, battery: 89, signal: 90, lastSync: '2 min ago',
    firmware: 'v3.2.0', ip: '192.168.1.132',
  },
  {
    id: 16, name: 'Smoke Detector 4', type: 'Smoke', location: 'Floor 2 - Office',
    online: true, battery: 87, signal: 89, lastSync: '2 min ago',
    firmware: 'v3.2.0', ip: '192.168.1.133',
  },
  {
    id: 17, name: 'Smoke Detector 5', type: 'Smoke', location: 'Floor 3 - Conf Room',
    online: true, battery: 92, signal: 92, lastSync: '1 min ago',
    firmware: 'v3.2.0', ip: '192.168.1.134',
  },
  {
    id: 18, name: 'Smoke Detector 6', type: 'Smoke', location: 'Floor 3 - Storage',
    online: true, battery: 86, signal: 88, lastSync: '3 min ago',
    firmware: 'v3.2.0', ip: '192.168.1.135',
  },
];

function DeviceCard({ device }) {
  const [expanded, setExpanded] = useState(false);

  const signalColor = device.signal > 70 ? '#00FF88' : device.signal > 40 ? '#FFB020' : '#FF4D4D';
  const batteryColor = device.battery > 50 ? '#00FF88' : device.battery > 20 ? '#FFB020' : '#FF4D4D';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card glass-card-hover p-5 transition-all ${!device.online ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
            device.online ? 'bg-accent-green/15' : 'bg-accent-red/15'
          }`}>
            <Cpu size={20} className={device.online ? 'text-accent-green' : 'text-accent-red'} />
          </div>
          <div>
            <h3 className="font-semibold text-text-primary text-sm">{device.name}</h3>
            <p className="text-xs text-text-muted">{device.location}</p>
          </div>
        </div>
        <span className={`badge ${device.online ? 'badge-safe' : 'badge-critical'}`}>
          <span className={`status-dot ${device.online ? 'status-dot-safe' : 'status-dot-critical'}`} />
          {device.online ? 'Online' : 'Offline'}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-white/5 rounded-xl p-3 text-center">
          <Battery size={14} className="mx-auto mb-1" style={{ color: batteryColor }} />
          <p className="text-sm font-bold text-text-primary">{device.battery}%</p>
          <p className="text-[10px] text-text-muted">Battery</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3 text-center">
          <Signal size={14} className="mx-auto mb-1" style={{ color: signalColor }} />
          <p className="text-sm font-bold text-text-primary">{device.signal}%</p>
          <p className="text-[10px] text-text-muted">Signal</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3 text-center">
          <RefreshCw size={14} className="mx-auto mb-1 text-accent-blue" />
          <p className="text-xs font-bold text-text-primary">{device.lastSync}</p>
          <p className="text-[10px] text-text-muted">Sync</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-accent-blue/10 border border-accent-blue/30 rounded-xl text-xs font-medium text-accent-blue hover:bg-accent-blue/20 transition">
          <RefreshCw size={12} /> Restart
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-accent-green/10 border border-accent-green/30 rounded-xl text-xs font-medium text-accent-green hover:bg-accent-green/20 transition">
          <Download size={12} /> Update
        </button>
        <button className="px-3 py-2 bg-white/5 border border-border-glass rounded-xl text-xs text-text-secondary hover:bg-white/10 transition">
          <Zap size={12} /> Ping
        </button>
      </div>

      {/* Expanded info */}
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="mt-4 pt-4 border-t border-border-glass space-y-2"
        >
          <div className="flex justify-between text-xs">
            <span className="text-text-muted">Firmware</span>
            <span className="text-text-secondary">{device.firmware}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-text-muted">IP Address</span>
            <span className="text-text-secondary">{device.ip}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-text-muted">Type</span>
            <span className="text-text-secondary">{device.type}</span>
          </div>
        </motion.div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full mt-3 text-xs text-text-muted hover:text-text-primary transition text-center"
      >
        {expanded ? 'Show Less' : 'Show Details'}
      </button>
    </motion.div>
  );
}

export function Devices() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredDevices = mockDevices.filter(d => {
    if (filter === 'online' && !d.online) return false;
    if (filter === 'offline' && d.online) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return d.name.toLowerCase().includes(q) || d.location.toLowerCase().includes(q);
    }
    return true;
  });

  const onlineCount = mockDevices.filter(d => d.online).length;

  return (
    <div className="p-4 lg:p-6 bg-bg-primary min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary\">Devices</h1>
          <p className="text-sm text-text-muted mt-1">Manage connected IoT hardware</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge badge-safe">
            <span className="status-dot status-dot-safe" />
            {onlineCount}/{mockDevices.length} Online
          </span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="glass-card p-3 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search devices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-border-glass rounded-xl text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent-blue/50 transition"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'online', 'offline'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                filter === f
                  ? 'bg-white/10 text-text-primary border border-border-glass'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredDevices.map((device, idx) => (
          <motion.div
            key={device.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <DeviceCard device={device} />
          </motion.div>
        ))}
      </div>

      {filteredDevices.length === 0 && (
        <div className="glass-card p-12 text-center">
          <Radio size={40} className="mx-auto text-text-muted mb-3" />
          <p className="text-text-secondary">No devices found</p>
        </div>
      )}
    </div>
  );
}
