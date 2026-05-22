import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Truck, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  Menu
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const { currentTab, setCurrentTab, simulateNewOrder } = useDashboard();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { id: 'overview', name: '總覽首頁', icon: <LayoutDashboard size={20} /> },
    { id: 'orders', name: '訂單管理', icon: <ShoppingBag size={20} /> },
    { id: 'shipments', name: '出貨物流', icon: <Truck size={20} /> },
    { id: 'analytics', name: '營收分析', icon: <BarChart3 size={20} /> }
  ];

  const sidebarWidth = collapsed ? '70px' : '260px';

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const handleTabClick = (tabId) => {
    setCurrentTab(tabId);
    if (mobileOpen) setMobileOpen(false); // Close drawer on mobile
  };

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 40,
            transition: 'opacity 0.2s'
          }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        style={{
          width: sidebarWidth,
          backgroundColor: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          transition: 'width var(--transition-normal)',
          overflowX: 'hidden'
        }}
        // Apply responsive mobile styles dynamically
        className={`sidebar-container ${mobileOpen ? 'mobile-open' : ''}`}
      >
        {/* Sidebar Header / Logo */}
        <div 
          style={{
            padding: '24px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            borderBottom: '1px solid var(--border-color)',
            minHeight: '80px'
          }}
        >
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div 
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--border-radius-md)',
                  background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)'
                }}
              >
                <Sparkles size={18} />
              </div>
              <span 
                style={{
                  fontWeight: 800,
                  fontSize: '1.25rem',
                  letterSpacing: '-0.025em',
                  background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--color-primary) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                CyberShop
              </span>
            </div>
          )}
          
          {collapsed && (
            <div 
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--border-radius-md)',
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}
            >
              <Sparkles size={18} />
            </div>
          )}

          {/* Collapse Toggle Button (Desktop only) */}
          <button 
            onClick={toggleCollapse}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: 'var(--border-radius-sm)',
              transition: 'background-color 0.2s',
              marginLeft: collapsed ? '0' : '10px'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--border-color)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            className="collapse-btn-desktop"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav style={{ padding: '24px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: collapsed ? '0' : '12px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: '12px 16px',
                  borderRadius: 'var(--border-radius-md)',
                  border: 'none',
                  backgroundColor: isActive ? 'var(--color-primary-light)' : 'transparent',
                  color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.925rem',
                  position: 'relative',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'var(--bg-card-hover)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                {/* Active Indicator Line */}
                {isActive && !collapsed && (
                  <div 
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: '25%',
                      bottom: '25%',
                      width: '4px',
                      backgroundColor: 'var(--color-primary)',
                      borderRadius: '0 4px 4px 0'
                    }}
                  />
                )}
                
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  {item.icon}
                </span>
                
                {!collapsed && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom Panel - Simulation Trigger & Info */}
        <div 
          style={{
            padding: '20px 16px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            alignItems: collapsed ? 'center' : 'stretch'
          }}
        >
          {!collapsed && (
            <div 
              style={{
                backgroundColor: 'rgba(99, 102, 241, 0.05)',
                border: '1px dashed var(--border-color)',
                borderRadius: 'var(--border-radius-md)',
                padding: '12px',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                lineHeight: '1.4'
              }}
            >
              <strong>測試沙盒模擬器</strong>
              <p style={{ marginTop: '4px' }}>點擊下方按鈕以模擬即時接收全新顧客訂單。</p>
            </div>
          )}

          <button
            onClick={simulateNewOrder}
            className="btn btn-primary"
            style={{
              padding: collapsed ? '10px' : '10px 18px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: collapsed ? '0' : '8px',
              borderRadius: 'var(--border-radius-md)'
            }}
            title="模擬新訂單"
          >
            <Sparkles size={16} />
            {!collapsed && <span>模擬收單</span>}
          </button>
        </div>
      </aside>

      {/* Embedded style tag for mobile responsive class names */}
      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 768px) {
          .sidebar-container {
            position: fixed !important;
            left: -260px;
            top: 0;
            bottom: 0;
            width: 260px !important;
            transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
            box-shadow: 10px 0 30px rgba(0,0,0,0.15) !important;
          }
          .sidebar-container.mobile-open {
            left: 0 !important;
          }
          .collapse-btn-desktop {
            display: none !important;
          }
        }
      `}} />
    </>
  );
}
