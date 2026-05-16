import { useState, useContext } from 'react';
import { EvacMap } from '../components/EvacMap.jsx';
import { AppContext } from '../context/AppContext.jsx';
import { motion } from 'framer-motion';
import {
  Navigation, ArrowRight, Shield, Clock, Users, DoorOpen,
  CheckCircle, AlertTriangle, Siren, Phone, MapPin
} from 'lucide-react';

export function EvacuationPaths() {
  const { alerts, addAlert } = useContext(AppContext);
  const hasCritical = alerts.some(a => a.severity === 'critical');

  const routes = [
    { name: 'Primary Exit - North Stairwell', status: 'safe', distance: '45m', time: '1 min', color: '#00FF88' },
    { name: 'Secondary Exit - South Corridor', status: 'safe', distance: '62m', time: '1.5 min', color: '#00FF88' },
    { name: 'East Emergency Exit', status: 'safe', distance: '55m', time: '1.2 min', color: '#3B82F6' },
    { name: 'West Exit (BLOCKED)', status: 'blocked', distance: '-', time: '-', color: '#FF4D4D' },
  ];

  return (
    <div className="p-4 lg:p-6 bg-bg-primary min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Evacuation Map</h1>
          <p className="text-sm text-text-muted mt-1">Live floor plan with evacuation routes</p>
        </div>
        <div className="flex items-center gap-2">
          {hasCritical && (
            <span className="badge badge-critical">
              <span className="status-dot status-dot-critical" />
              Fire Detected
            </span>
          )}
          {!hasCritical && (
            <span className="badge badge-safe">
              <span className="status-dot status-dot-safe" />
              All Clear
            </span>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map - 2 cols */}
        <div className="lg:col-span-2">
          <EvacMap />
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Evacuation Routes */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Navigation size={18} className="text-accent-blue" />
              <h2 className="font-semibold text-text-primary">Evacuation Routes</h2>
            </div>
            <div className="space-y-3">
              {routes.map((route, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition"
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: route.color, boxShadow: `0 0 6px ${route.color}50` }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{route.name}</p>
                    <p className="text-xs text-text-muted">{route.distance} · {route.time}</p>
                  </div>
                  <span className={`badge ${route.status === 'safe' ? 'badge-safe' : route.status === 'blocked' ? 'badge-critical' : 'badge-info'} text-[10px]`}>
                    {route.status === 'safe' ? 'Open' : 'Blocked'}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Evacuation Stats */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-text-primary mb-3">Evacuation Info</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <Clock size={18} className="mx-auto text-accent-blue mb-1" />
                <p className="text-lg font-bold text-text-primary">4 min</p>
                <p className="text-xs text-text-muted">Est. Time</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <Users size={18} className="mx-auto text-accent-green mb-1" />
                <p className="text-lg font-bold text-text-primary">50</p>
                <p className="text-xs text-text-muted">Occupants</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <DoorOpen size={18} className="mx-auto text-accent-green mb-1" />
                <p className="text-lg font-bold text-text-primary">3/4</p>
                <p className="text-xs text-text-muted">Exits Open</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <MapPin size={18} className="mx-auto text-accent-orange mb-1" />
                <p className="text-lg font-bold text-text-primary">2</p>
                <p className="text-xs text-text-muted">Assembly Pts</p>
              </div>
            </div>
          </div>

          {/* Emergency Quick Actions */}
          {hasCritical && (
            <div className="glass-card p-5 border-accent-red/30 animate-pulse-glow">
              <h3 className="font-semibold text-accent-red mb-3">Emergency Actions</h3>
              <div className="space-y-2">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => addAlert({ title: 'Evacuation Started', message: 'Building evacuation initiated.', severity: 'critical' })}
                  className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-red/20 border border-accent-red/40 text-accent-red text-sm font-semibold transition hover:bg-accent-red/30"
                >
                  <Siren size={16} /> Start Evacuation
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => addAlert({ title: 'Emergency Services Dispatched', message: 'Fire department notified.', severity: 'info' })}
                  className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent-blue/20 border border-accent-blue/40 text-accent-blue text-sm font-semibold transition hover:bg-accent-blue/30"
                >
                  <Phone size={16} /> Call Emergency
                </motion.button>
              </div>
            </div>
          )}

          {/* Assembly Points */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-text-primary mb-3">Assembly Points</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2 rounded-lg bg-accent-green/5">
                <div className="w-6 h-6 rounded-full bg-accent-green/20 flex items-center justify-center text-xs font-bold text-accent-green">A</div>
                <div>
                  <p className="text-sm text-text-primary">Parking Lot - North</p>
                  <p className="text-xs text-text-muted">Capacity: 200</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-accent-green/5">
                <div className="w-6 h-6 rounded-full bg-accent-orange/20 flex items-center justify-center text-xs font-bold text-accent-orange">B</div>
                <div>
                  <p className="text-sm text-text-primary">Garden Area - East</p>
                  <p className="text-xs text-text-muted">Capacity: 100</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
