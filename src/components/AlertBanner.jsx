import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, AlertCircle, Info, X, Flame } from 'lucide-react';

const severityConfig = {
  critical: {
    icon: Flame,
    bg: 'bg-accent-red/10',
    border: 'border-accent-red/40',
    text: 'text-accent-red',
    glow: 'glow-red',
    badge: 'badge-critical',
    shake: true,
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-accent-orange/10',
    border: 'border-accent-orange/40',
    text: 'text-accent-orange',
    glow: 'glow-orange',
    badge: 'badge-warning',
    shake: false,
  },
  info: {
    icon: Info,
    bg: 'bg-accent-blue/10',
    border: 'border-accent-blue/40',
    text: 'text-accent-blue',
    glow: 'glow-blue',
    badge: 'badge-info',
    shake: false,
  },
};

export function AlertBanner({ alert, onClose, autoClose = true }) {
  useEffect(() => {
    if (!autoClose) return;
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [onClose, autoClose]);

  const config = severityConfig[alert.severity] || severityConfig.info;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: 50, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.95 }}
      className={`glass-card p-4 ${config.bg} border ${config.border} ${config.glow} ${
        config.shake ? 'animate-shake' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.bg}`}>
          <Icon size={20} className={config.text} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className={`font-semibold text-sm ${config.text}`}>{alert.title}</h4>
            <span className={`badge ${config.badge} text-[10px]`}>
              {alert.severity.toUpperCase()}
            </span>
          </div>
          <p className="text-sm text-text-secondary">{alert.message}</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-white/5 rounded-lg transition text-text-muted hover:text-text-primary flex-shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    </motion.div>
  );
}
