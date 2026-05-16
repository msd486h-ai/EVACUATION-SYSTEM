import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, MapPin, Navigation, Settings, Bell, X,
  Wifi, BarChart3, ChevronLeft, ChevronRight, Shield,
  Radio, Users, Flame
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, section: 'main' },
  { path: '/sensors', label: 'Sensors', icon: MapPin, section: 'main' },
  { path: '/alerts', label: 'Alerts', icon: Bell, section: 'main' },
  { path: '/evacuation', label: 'Evacuation Map', icon: Navigation, section: 'main' },
  { path: '/devices', label: 'Devices', icon: Radio, section: 'main' },
  { path: '/analytics', label: 'Analytics', icon: BarChart3, section: 'secondary' },
  { path: '/control', label: 'Control Panel', icon: Shield, section: 'secondary' },
];

export function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [tooltip, setTooltip] = useState({ show: false, text: '', x: 0, y: 0 });

  const handleMouseEnter = (label, e) => {
    if (collapsed) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltip({ show: true, text: label, x: rect.right + 8, y: rect.top + rect.height / 2 });
    }
  };

  const handleMouseLeave = () => {
    setTooltip({ show: false, text: '', x: 0, y: 0 });
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm md:hidden z-30"
          onClick={onClose}
        />
      )}

      {/* Tooltip */}
      <AnimatePresence>
        {tooltip.show && (
          <motion.div
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -5 }}
            className="fixed z-50 px-3 py-1.5 bg-bg-card text-text-primary text-sm font-medium rounded-lg border border-border-glass shadow-lg"
            style={{ left: tooltip.x, top: tooltip.y - 12 }}
          >
            {tooltip.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className={`fixed md:static top-0 left-0 h-screen bg-bg-secondary border-r border-border-glass z-40 flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-border-glass">
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <div className="w-8 h-8 rounded-lg bg-accent-red/20 flex items-center justify-center">
                  <Flame size={18} className="text-accent-red" />
                </div>
                <span className="font-bold text-text-primary text-sm">FireEvac</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Close button mobile */}
          <button
            onClick={onClose}
            className="md:hidden p-2 hover:bg-white/5 rounded-lg transition text-text-secondary"
          >
            <X size={20} />
          </button>

          {/* Collapse button desktop */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex p-1.5 hover:bg-white/5 rounded-lg transition text-text-secondary hover:text-text-primary"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon, section }, idx) => {
            const isActive = location.pathname === path;
            const showDivider = section === 'secondary' && idx > 0 && navItems[idx - 1].section !== 'secondary';

            return (
              <div key={path}>
                {showDivider && (
                  <div className="my-3 mx-2 border-t border-border-glass" />
                )}
                <Link
                  to={path}
                  onClick={() => { if (window.innerWidth < 768) onClose(); }}
                  onMouseEnter={(e) => handleMouseEnter(label, e)}
                  onMouseLeave={handleMouseLeave}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-accent-red/15 text-accent-red'
                      : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                  }`}
                >
                  {/* Active glow indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-accent-red"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <Icon size={20} className={isActive ? 'text-accent-red' : ''} />
                  <AnimatePresence mode="wait">
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="font-medium text-sm whitespace-nowrap overflow-hidden"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </div>
            );
          })}
        </nav>

        {/* System Status Footer */}
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-4 py-3 border-t border-border-glass"
            >
              <div className="flex items-center gap-2">
                <div className="status-dot status-dot-safe" />
                <span className="text-xs text-text-secondary">System Operational</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>
    </>
  );
}
