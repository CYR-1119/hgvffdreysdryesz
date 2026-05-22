import React, { useState } from 'react';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Overview from './views/Overview';
import Orders from './views/Orders';
import Shipments from './views/Shipments';
import Analytics from './views/Analytics';
import Toast from './components/Toast';

function DashboardApp() {
  const { currentTab } = useDashboard();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Render view based on active tab
  const renderContent = () => {
    switch (currentTab) {
      case 'overview':
        return <Overview onSelectOrder={setSelectedOrder} />;
      case 'orders':
        return <Orders selectedOrder={selectedOrder} setSelectedOrder={setSelectedOrder} />;
      case 'shipments':
        return <Shipments selectedOrder={selectedOrder} setSelectedOrder={setSelectedOrder} />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Overview onSelectOrder={setSelectedOrder} />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar drawer on left */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      
      {/* Right main panel */}
      <div className="main-wrapper">
        <Navbar setMobileOpen={setMobileOpen} />
        
        {/* Scrollable Main Content view */}
        <main style={{ flex: 1, overflowY: 'auto' }}>
          {renderContent()}
        </main>
      </div>

      {/* Floating System Notifications */}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <DashboardApp />
    </DashboardProvider>
  );
}
