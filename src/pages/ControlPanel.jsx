import { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { motion } from 'framer-motion';
import {
  Shield, Siren, Phone, ArrowRight, CheckCircle, Droplets,
  Volume2, Lock, Wrench, RotateCcw, Power, AlertTriangle,
  Zap, Thermometer
} from 'lucide-react';

export function ControlPanel() {
  const { addAlert, alerts } = useContext(AppContext);
  const [systemStatus, setSystemStatus] = useState('normal');

  const hasCritical = alerts.some(a => a.severity === 'critical');

  const handleTriggerEvacuation = () => {
    setSystemStatus('evacuation');
    addAlert({ title: 'Evacuation Triggered', message: 'Emergency evacuation has been initiated. All occupants must proceed to assembly points.', severity: 'critical' });
  };

  const handleReset = () => {
    setSystemStatus('normal');
    addAlert({ title: 'System Reset', message: 'System has been reset to normal status.', severity: 'info' });
  };

  const handleActivateSprinklers = () => {
    addAlert({ title: 'Sprinklers Activated', message: 'Sprinkler system has been activated in the affected zone.', severity: 'warning' });
  };

  const handleSoundAlarm = () => {
    addAlert({ title: 'Alarm Sounded', message: 'Fire alarm has been activated throughout the building.', severity: 'critical' });
  };

  const handleLockDoors = () => {
    addAlert({ title: 'Doors Locked', message: 'Security doors have been locked to contain the fire spread.', severity: 'warning' });
  };

  const handleCallEmergency = () => {
    addAlert({ title: 'Emergency Services Notified', message: 'Emergency services have been contacted and are on the way.', severity: 'info' });
  };

  const handlePowerOff = () => {
    addAlert({ title: 'Power Cut', message: 'Electrical supply to affected zones has been cut.', severity: 'warning' });
  };

  const handleVentilation = () => {
    addAlert({ title: 'Ventilation Activated', message: 'Emergency ventilation system engaged to clear smoke.', severity: 'info' });
  };

  // Action button component
  function ActionButton({ icon: Icon, label, color, onClick, variant = 'default' }) {
    const isLarge = variant === 'large';
    return (
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={`flex items-center gap-3 ${isLarge ? 'px-6 py-4' : 'px-4 py-3'} rounded-xl font-semibold text-sm transition-all ${
          isLarge ? 'justify-center' : ''
        }`}
        style={{
          background: `${color}15`,
          border: `1px solid ${color}40`,
          color,
        }}
      >
        <Icon size={isLarge ? 22 : 18} />
        {label}
      </motion.button>
    );
  }

  return (
    <div className="p-4 lg:p-6 bg-bg-primary min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Control Panel</h1>
          <p className="text-sm text-text-muted mt-1">Emergency system controls & actions</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
          systemStatus === 'normal'
            ? 'bg-accent-green/10 border border-accent-green/30'
            : 'bg-accent-red/10 border border-accent-red/30 animate-pulse-glow'
        }`}>
          <Shield size={18} className={systemStatus === 'normal' ? 'text-accent-green' : 'text-accent-red'} />
          <span className={`text-sm font-bold ${systemStatus === 'normal' ? 'text-accent-green' : 'text-accent-red'}`}>
            {systemStatus === 'normal' ? 'SYSTEM NORMAL' : 'EMERGENCY MODE'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Status Card */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              systemStatus === 'normal' ? 'bg-accent-green/15' : 'bg-accent-red/15'
            }`}>
              <Shield size={24} className={systemStatus === 'normal' ? 'text-accent-green' : 'text-accent-red'} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">System Status</h2>
              <p className="text-sm text-text-muted">Current mode: <span className={systemStatus === 'normal' ? 'text-accent-green' : 'text-accent-red'}>{systemStatus === 'normal' ? 'Normal Operations' : 'Emergency'}</span></p>
            </div>
          </div>

          {/* Status indicators */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-text-muted mb-1">Alert Level</p>
              <p className={`text-lg font-bold ${hasCritical ? 'text-accent-red' : 'text-accent-green'}`}>{hasCritical ? 'HIGH' : 'LOW'}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-text-muted mb-1">Sensors Active</p>
              <p className="text-lg font-bold text-accent-blue">15/15</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-text-muted mb-1">Sprinklers</p>
              <p className="text-lg font-bold text-accent-green">Standby</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-text-muted mb-1">Alarm</p>
              <p className="text-lg font-bold text-accent-green">Silent</p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-3">
            <ActionButton icon={Siren} label="Trigger Evacuation" color="#FF4D4D" onClick={handleTriggerEvacuation} variant="large" />
            <ActionButton icon={RotateCcw} label="Reset System" color="#3B82F6" onClick={handleReset} variant="large" />
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-accent-orange/15 flex items-center justify-center">
              <Zap size={24} className="text-accent-orange" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">Quick Actions</h2>
              <p className="text-sm text-text-muted">Individual system controls</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ActionButton icon={Droplets} label="Activate Sprinklers" color="#FFB020" onClick={handleActivateSprinklers} />
            <ActionButton icon={Volume2} label="Sound Alarm" color="#FF4D4D" onClick={handleSoundAlarm} />
            <ActionButton icon={Lock} label="Lock Doors" color="#3B82F6" onClick={handleLockDoors} />
            <ActionButton icon={Phone} label="Call Emergency" color="#00FF88" onClick={handleCallEmergency} />
            <ActionButton icon={Power} label="Cut Power" color="#FF4D4D" onClick={handlePowerOff} />
            <ActionButton icon={Wrench} label="Ventilation" color="#3B82F6" onClick={handleVentilation} />
          </div>
        </div>
      </div>

      {/* System Diagnostics */}
      <div className="glass-card p-6 mt-6">
        <h2 className="text-lg font-bold text-text-primary mb-4">System Diagnostics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Fire Suppression', status: 'Ready', color: '#00FF88' },
            { label: 'Smoke Extraction', status: 'Standby', color: '#3B82F6' },
            { label: 'Emergency Lighting', status: 'Active', color: '#00FF88' },
            { label: 'Communication', status: 'Online', color: '#00FF88' },
          ].map((sys, idx) => (
            <div key={idx} className="bg-white/5 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ background: sys.color, boxShadow: `0 0 6px ${sys.color}50` }} />
                <span className="text-xs font-medium" style={{ color: sys.color }}>{sys.status}</span>
              </div>
              <p className="text-sm text-text-primary font-medium">{sys.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
