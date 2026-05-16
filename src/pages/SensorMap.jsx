import { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { useSensors } from '../hooks/useSensors.jsx';
import { SensorCard } from '../components/SensorCard.jsx';
import { motion } from 'framer-motion';
import { MapPin, Filter, Search, Grid3x3, List } from 'lucide-react';

const mockSensors = [
  // 3 Temperature Sensors
  { id: 'temp1', name: 'Temperature Sensor 1', type: 'temperature', location: 'Floor 1 - Server Room', status: 'normal', value: 25.5, trend: [23, 24, 24.5, 25, 25.5], threshold: { max: 70 } },
  { id: 'temp2', name: 'Temperature Sensor 2', type: 'temperature', location: 'Floor 2 - Kitchen', status: 'critical', value: 87.3, trend: [72, 78, 82, 85, 87.3], threshold: { max: 70 } },
  { id: 'temp3', name: 'Temperature Sensor 3', type: 'temperature', location: 'Floor 3 - Conference Room', status: 'normal', value: 22.1, trend: [21, 21.5, 22, 22, 22.1], threshold: { max: 70 } },
  // 6 Flame Sensors
  { id: 'flame1', name: 'Flame Sensor 1', type: 'flame', location: 'Floor 1 - Server Room', status: 'critical', value: 1, trend: [0, 0, 0, 1, 1], threshold: { max: 1 } },
  { id: 'flame2', name: 'Flame Sensor 2', type: 'flame', location: 'Floor 1 - Lobby', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
  { id: 'flame3', name: 'Flame Sensor 3', type: 'flame', location: 'Floor 2 - Kitchen', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
  { id: 'flame4', name: 'Flame Sensor 4', type: 'flame', location: 'Floor 2 - Office', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
  { id: 'flame5', name: 'Flame Sensor 5', type: 'flame', location: 'Floor 3 - Conference Room', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
  { id: 'flame6', name: 'Flame Sensor 6', type: 'flame', location: 'Floor 3 - Storage', status: 'normal', value: 0, trend: [0, 0, 0, 0, 0], threshold: { max: 1 } },
  // 6 Smoke Detectors
  { id: 'smoke1', name: 'Smoke Detector 1', type: 'smoke', location: 'Floor 1 - Server Room', status: 'warning', value: 35, trend: [20, 25, 30, 33, 35], threshold: { max: 50 } },
  { id: 'smoke2', name: 'Smoke Detector 2', type: 'smoke', location: 'Floor 1 - Lobby', status: 'normal', value: 8, trend: [6, 7, 7, 8, 8], threshold: { max: 50 } },
  { id: 'smoke3', name: 'Smoke Detector 3', type: 'smoke', location: 'Floor 2 - Kitchen', status: 'warning', value: 40, trend: [25, 30, 35, 38, 40], threshold: { max: 50 } },
  { id: 'smoke4', name: 'Smoke Detector 4', type: 'smoke', location: 'Floor 2 - Office', status: 'normal', value: 5, trend: [4, 4, 5, 5, 5], threshold: { max: 50 } },
  { id: 'smoke5', name: 'Smoke Detector 5', type: 'smoke', location: 'Floor 3 - Conference Room', status: 'normal', value: 7, trend: [6, 6, 7, 7, 7], threshold: { max: 50 } },
  { id: 'smoke6', name: 'Smoke Detector 6', type: 'smoke', location: 'Floor 3 - Storage', status: 'normal', value: 3, trend: [2, 3, 3, 3, 3], threshold: { max: 50 } },
];

export function SensorMap() {
  const { sensors } = useContext(AppContext);
  const { loading, error } = useSensors();
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');

  const displaySensors = sensors.length > 0 ? sensors : mockSensors;

  const filteredSensors = displaySensors.filter(sensor => {
    if (filter !== 'all' && sensor.status !== filter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return sensor.name?.toLowerCase().includes(q) || sensor.location?.toLowerCase().includes(q);
    }
    return true;
  });

  const statusCounts = {
    all: displaySensors.length,
    normal: displaySensors.filter(s => s.status === 'normal').length,
    warning: displaySensors.filter(s => s.status === 'warning').length,
    critical: displaySensors.filter(s => s.status === 'critical').length,
  };

  return (
    <div className="p-4 lg:p-6 bg-bg-primary min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Sensors</h1>
          <p className="text-sm text-text-muted mt-1">Monitor all connected IoT sensors</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition ${viewMode === 'grid' ? 'bg-white/10 text-text-primary' : 'text-text-muted hover:text-text-primary'}`}
          >
            <Grid3x3 size={18} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition ${viewMode === 'list' ? 'bg-white/10 text-text-primary' : 'text-text-muted hover:text-text-primary'}`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 glass-card p-4 border-accent-orange/30">
          <p className="font-semibold text-accent-orange text-sm">Connection Error</p>
          <p className="text-xs text-text-muted mt-1">{error}. Showing demo data.</p>
        </div>
      )}

      {/* Filters */}
      <div className="glass-card p-3 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search sensors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-border-glass rounded-xl text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent-blue/50 transition"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'normal', 'warning', 'critical'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                filter === status
                  ? status === 'critical' ? 'bg-accent-red/20 text-accent-red border border-accent-red/40'
                    : status === 'warning' ? 'bg-accent-orange/20 text-accent-orange border border-accent-orange/40'
                    : status === 'normal' ? 'bg-accent-green/20 text-accent-green border border-accent-green/40'
                    : 'bg-white/10 text-text-primary border border-border-glass'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              <span className="ml-1.5 opacity-70">{statusCounts[status]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sensor Grid/List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 15 }).map((_, i) => (
            <div key={i} className="glass-card p-4">
              <div className="skeleton h-4 w-24 mb-3" />
              <div className="skeleton h-8 w-32 mb-3" />
              <div className="skeleton h-1.5 w-full" />
            </div>
          ))}
        </div>
      ) : filteredSensors.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <MapPin size={40} className="mx-auto text-text-muted mb-3" />
          <p className="text-text-secondary">No sensors found matching your criteria</p>
        </div>
      ) : (
        <div className={`grid gap-4 ${
          viewMode === 'grid'
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1'
        }`}>
          {filteredSensors.map((sensor, idx) => (
            <motion.div
              key={sensor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <SensorCard sensor={sensor} variant={viewMode === 'list' ? 'compact' : 'default'} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
