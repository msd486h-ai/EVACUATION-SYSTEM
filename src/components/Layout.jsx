import { useState, useContext } from 'react';
import { Navbar } from './Navbar.jsx';
import { Sidebar } from './Sidebar.jsx';
import { AppContext } from '../context/AppContext.jsx';

export function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { alerts } = useContext(AppContext);

  const hasCritical = alerts.some(a => a.severity === 'critical');

  const handleMenuToggle = (isOpen) => {
    setSidebarOpen(isOpen);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Emergency overlay when fire detected */}
      {hasCritical && <div className="emergency-overlay" />}

      <Navbar onMenuToggle={handleMenuToggle} />
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />
        <main className="flex-1 overflow-auto min-h-[calc(100vh-4rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
