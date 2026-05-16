import { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, Bell, Search, Wifi, WifiOff, AlertTriangle,
  Siren, Clock, User, ChevronDown, X
} from 'lucide-react';

export function Navbar({ onMenuToggle }) {
  const { isConnected, alerts } = useContext(AppContext);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const hasCritical = alerts.some(a => a.severity === 'critical');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const criticalAlerts = alerts.filter(a => a.severity === 'critical');

  return (
    <nav className="sticky top-0 z-40 bg-bg-secondary/80 backdrop-blur-xl border-b border-border-glass">
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Menu toggle + Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onMenuToggle?.(true)}
            className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition text-text-secondary hover:text-text-primary"
          >
            <Menu size={20} />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold text-text-primary">Smart Fire Evacuation</h1>
            <p className="text-xs text-text-muted">Real-time monitoring system</p>
          </div>
        </div>

        {/* Center: Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search sensors, alerts, devices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-border-glass rounded-xl text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent-blue/50 focus:bg-white/8 transition"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Live Clock */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl border border-border-glass">
            <Clock size={14} className="text-text-muted" />
            <span className="text-xs font-mono text-text-secondary">{formatTime(currentTime)}</span>
            <span className="text-xs text-text-muted">{formatDate(currentTime)}</span>
          </div>

          {/* Connection Status */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
            isConnected
              ? 'bg-accent-green/10 border-accent-green/20'
              : 'bg-accent-red/10 border-accent-red/20'
          }`}>
            {isConnected ? (
              <Wifi size={14} className="text-accent-green" />
            ) : (
              <WifiOff size={14} className="text-accent-red" />
            )}
            <span className={`text-xs font-medium hidden sm:inline ${
              isConnected ? 'text-accent-green' : 'text-accent-red'
            }`}>
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>

          {/* Emergency Button */}
          {hasCritical && (
            <motion.button
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="flex items-center gap-2 px-3 py-1.5 bg-accent-red/20 border border-accent-red/40 rounded-xl text-accent-red hover:bg-accent-red/30 transition"
            >
              <Siren size={14} />
              <span className="text-xs font-bold hidden sm:inline">EMERGENCY</span>
            </motion.button>
          )}

          {/* Mobile search toggle */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="md:hidden p-2 hover:bg-white/5 rounded-lg transition text-text-secondary"
          >
            <Search size={18} />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
              className="relative p-2 hover:bg-white/5 rounded-lg transition text-text-secondary hover:text-text-primary"
            >
              <Bell size={18} />
              {alerts.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-accent-red rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                  {alerts.length > 9 ? '9+' : alerts.length}
                </span>
              )}
            </button>

            {/* Notification dropdown */}
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-80 bg-bg-card border border-border-glass rounded-2xl shadow-2xl overflow-hidden"
                >
                  <div className="p-4 border-b border-border-glass">
                    <h3 className="font-semibold text-sm text-text-primary">Notifications</h3>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {alerts.length === 0 ? (
                      <div className="p-6 text-center">
                        <p className="text-text-muted text-sm">No new notifications</p>
                      </div>
                    ) : (
                      alerts.slice(0, 5).map(alert => (
                        <div key={alert.id} className="px-4 py-3 border-b border-border-glass hover:bg-white/5 transition">
                          <div className="flex items-start gap-2">
                            <AlertTriangle size={14} className={alert.severity === 'critical' ? 'text-accent-red mt-0.5' : 'text-accent-orange mt-0.5'} />
                            <div>
                              <p className="text-sm font-medium text-text-primary">{alert.title}</p>
                              <p className="text-xs text-text-muted mt-0.5">{alert.message}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
              className="flex items-center gap-2 p-1.5 hover:bg-white/5 rounded-xl transition"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-accent-red to-accent-orange rounded-full flex items-center justify-center text-white text-sm font-bold">
                A
              </div>
              <ChevronDown size={14} className="hidden sm:block text-text-muted" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-56 bg-bg-card border border-border-glass rounded-2xl shadow-2xl overflow-hidden"
                >
                  <div className="p-4 border-b border-border-glass">
                    <p className="font-semibold text-sm text-text-primary">Admin User</p>
                    <p className="text-xs text-text-muted">admin@fireevac.io</p>
                  </div>
                  <div className="p-2">
                    <button className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:bg-white/5 rounded-lg transition">
                      Profile Settings
                    </button>
                    <button className="w-full text-left px-3 py-2 text-sm text-text-secondary hover:bg-white/5 rounded-lg transition">
                      System Preferences
                    </button>
                    <button className="w-full text-left px-3 py-2 text-sm text-accent-red hover:bg-accent-red/10 rounded-lg transition">
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-border-glass overflow-hidden"
          >
            <div className="p-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 bg-white/5 border border-border-glass rounded-xl text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent-blue/50 transition"
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Critical Alert Banner */}
      {hasCritical && (
        <div className="bg-accent-red/10 border-t border-accent-red/30 px-4 py-2 flex items-center gap-3 animate-pulse-glow">
          <Siren size={16} className="text-accent-red animate-blink" />
          <span className="text-xs font-semibold text-accent-red">
            ACTIVE FIRE ALERT — {criticalAlerts[0]?.title}
          </span>
          <span className="text-xs text-accent-red/70 ml-auto">
            {criticalAlerts.length} critical alert{criticalAlerts.length > 1 ? 's' : ''}
          </span>
        </div>
      )}
    </nav>
  );
}
