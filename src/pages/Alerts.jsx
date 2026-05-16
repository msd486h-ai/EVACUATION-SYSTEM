import { useState, useContext } from 'react';
import { useAlerts } from '../hooks/useAlerts.jsx';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { AppContext } from '../context/AppContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, Shield, AlertTriangle, Flame, Info, CheckCircle,
  Clock, Filter, Send, Smartphone, Mail, MessageSquare
} from 'lucide-react';

const mockAlertHistory = [
  { id: 'h1', title: 'Temperature Spike', severity: 'warning', time: '2 hours ago', delivered: ['telegram', 'sms'] },
  { id: 'h2', title: 'Smoke Level Normalized', severity: 'info', time: '5 hours ago', delivered: ['push'] },
  { id: 'h3', title: 'Fire Alarm Test Complete', severity: 'info', time: '1 day ago', delivered: ['email', 'telegram'] },
  { id: 'h4', title: 'Gas Leak Detected', severity: 'critical', time: '2 days ago', delivered: ['telegram', 'sms', 'push'] },
  { id: 'h5', title: 'Sensor Offline', severity: 'warning', time: '3 days ago', delivered: ['email'] },
];

const channelIcons = {
  telegram: Smartphone,
  sms: MessageSquare,
  push: Bell,
  email: Mail,
};

export function Alerts() {
  const { alerts, removeAlert } = useAlerts();
  const [filter, setFilter] = useState('all');
  const [tab, setTab] = useState('active');

  const filteredAlerts = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);

  const hasActiveCritical = alerts.some(a => a.severity === 'critical');

  return (
    <div className="p-4 lg:p-6 bg-bg-primary min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Alerts</h1>
          <p className="text-sm text-text-muted mt-1">Emergency notifications & alert history</p>
        </div>
        {hasActiveCritical && (
          <span className="badge badge-critical">
            <span className="status-dot status-dot-critical" />
            Active Emergency
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {['active', 'history'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition ${
              tab === t
                ? 'bg-white/10 text-text-primary border border-border-glass'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {t === 'active' ? `Active (${alerts.length})` : 'History'}
          </button>
        ))}
      </div>

      {tab === 'active' ? (
        <>
          {/* Filters */}
          <div className="flex gap-2 mb-4">
            {['all', 'critical', 'warning', 'info'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                  filter === f
                    ? f === 'critical' ? 'bg-accent-red/20 text-accent-red border border-accent-red/40'
                      : f === 'warning' ? 'bg-accent-orange/20 text-accent-orange border border-accent-orange/40'
                      : f === 'info' ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/40'
                      : 'bg-white/10 text-text-primary border border-border-glass'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Active Alerts */}
          {filteredAlerts.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-green/10 flex items-center justify-center animate-pulse-green">
                <Shield size={32} className="text-accent-green" />
              </div>
              <h3 className="text-lg font-bold text-accent-green mb-2">All Clear</h3>
              <p className="text-sm text-text-secondary">No active alerts. System is operating normally.</p>
              <div className="mt-4 flex justify-center gap-4 text-xs text-text-muted">
                <span>Health Score: 98%</span>
                <span>Sensors: 15/15 Online</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {filteredAlerts.map(alert => (
                  <AlertBanner
                    key={alert.id}
                    alert={alert}
                    onClose={() => removeAlert(alert.id)}
                    autoClose={alert.severity !== 'critical'}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </>
      ) : (
        /* Alert History Timeline */
        <div className="glass-card p-5">
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-5 top-0 bottom-0 w-px bg-border-glass" />

            <div className="space-y-4">
              {mockAlertHistory.map((item, idx) => {
                const severityConfig = {
                  critical: { icon: Flame, color: '#FF4D4D', bg: 'bg-accent-red/15' },
                  warning: { icon: AlertTriangle, color: '#FFB020', bg: 'bg-accent-orange/15' },
                  info: { icon: Info, color: '#3B82F6', bg: 'bg-accent-blue/15' },
                };
                const config = severityConfig[item.severity] || severityConfig.info;
                const Icon = config.icon;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="relative flex items-start gap-4 pl-2"
                  >
                    {/* Timeline dot */}
                    <div className={`w-8 h-8 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0 z-10`}>
                      <Icon size={14} style={{ color: config.color }} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 glass-card p-4 !rounded-xl">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-text-primary">{item.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Clock size={12} className="text-text-muted" />
                            <span className="text-xs text-text-muted">{item.time}</span>
                          </div>
                        </div>
                        <span className={`badge badge-${item.severity} text-[10px]`}>
                          {item.severity.toUpperCase()}
                        </span>
                      </div>

                      {/* Delivery channels */}
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border-glass">
                        <span className="text-xs text-text-muted">Delivered via:</span>
                        {item.delivered.map((ch, idx) => {
                          const ChIcon = channelIcons[ch];
                          return (
                            <span key={idx} className="flex items-center gap-1 text-xs text-text-secondary">
                              <ChIcon size={12} /> {ch}
                            </span>
                          );
                        })}
                        <CheckCircle size={12} className="text-accent-green ml-auto" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Notification Channels */}
      <div className="glass-card p-5 mt-6">
        <h3 className="font-semibold text-text-primary mb-4">Notification Channels</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { name: 'Telegram', icon: Smartphone, active: true, color: '#3B82F6' },
            { name: 'SMS', icon: MessageSquare, active: true, color: '#00FF88' },
            { name: 'Push', icon: Bell, active: true, color: '#FFB020' },
            { name: 'Email', icon: Mail, active: false, color: '#6B7280' },
          ].map((channel, idx) => (
            <div key={idx} className="bg-white/5 rounded-xl p-4 flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${channel.active ? 'bg-white/10' : 'bg-white/5'}`}>
                <channel.icon size={20} style={{ color: channel.active ? channel.color : '#6B7280' }} />
              </div>
              <span className={`text-xs font-medium ${channel.active ? 'text-text-primary' : 'text-text-muted'}`}>{channel.name}</span>
              <span className={`badge ${channel.active ? 'badge-safe' : 'badge-offline'} text-[10px]`}>
                {channel.active ? 'Active' : 'Disabled'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
