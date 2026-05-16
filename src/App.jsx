import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AppProvider } from './context/AppContext.jsx';
import { useSocket } from './hooks/useSocket.jsx';
import { Layout } from './components/Layout.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx').then(m => ({ default: m.Dashboard })));
const SensorMap = lazy(() => import('./pages/SensorMap.jsx').then(m => ({ default: m.SensorMap })));
const EvacuationPaths = lazy(() => import('./pages/EvacuationPaths.jsx').then(m => ({ default: m.EvacuationPaths })));
const ControlPanel = lazy(() => import('./pages/ControlPanel.jsx').then(m => ({ default: m.ControlPanel })));
const Alerts = lazy(() => import('./pages/Alerts.jsx').then(m => ({ default: m.Alerts })));
const Devices = lazy(() => import('./pages/Devices.jsx').then(m => ({ default: m.Devices })));
const Analytics = lazy(() => import('./pages/Analytics.jsx').then(m => ({ default: m.Analytics })));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
        <p className="text-text-muted text-sm">Loading...</p>
      </div>
    </div>
  );
}

function AppContent() {
  useSocket();

  return (
    <Layout>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sensors" element={<SensorMap />} />
          <Route path="/evacuation" element={<EvacuationPaths />} />
          <Route path="/control" element={<ControlPanel />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}
