import React, { useState } from 'react';
import { 
  Bell, 
  Sun, 
  Moon, 
  Search, 
  Menu, 
  User, 
  CheckCircle2, 
  AlertTriangle, 
  Info,
  ChevronDown
} from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function Navbar({ setMobileOpen }) {
  const { 
    currentTab, 
    theme, 
    toggleTheme, 
    notifications, 
    markNotificationsAsRead 
  } = useDashboard();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const tabNames = {
    overview: '儀表板總覽',
    orders: '訂單狀態管理',
    shipments: '出貨與物流追蹤',
    analytics: '營收數據大剖析'
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={16} style={{ color: 'var(--color-success)' }} />;
      case 'warning':
        return <AlertTriangle size={16} style={{ color: 'var(--color-warning)' }} />;
      case 'info':
      default:
        return <Info size={16} style={{ color: 'var(--color-info)' }} />;
    }
  };

  const handleMarkAllRead = () => {
    markNotificationsAsRead();
  };

  return (
    <header 
      style={{
        height: '80px',
        backgroundColor: 'var(--bg-navbar)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}
    >
      {/* Left side: Mobile Toggle & Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen(true)}
          className="btn-icon-only mobile-menu-btn"
          style={{ display: 'none' }}
        >
          <Menu size={20} />
        </button>

        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '2px' }}>
            控制台 &gt; {tabNames[currentTab]}
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {tabNames[currentTab]}
          </h1>
        </div>
      </div>

      {/* Right side: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="btn-icon-only"
          title={theme === 'dark' ? '切換至亮色模式' : '切換至深色模式'}
          style={{ borderRadius: 'var(--border-radius-md)' }}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications Icon and Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            className="btn-icon-only"
            title="系統通知"
            style={{ position: 'relative', borderRadius: 'var(--border-radius-md)' }}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '6px',
                  backgroundColor: 'var(--color-danger)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '16px',
                  height: '16px',
                  fontSize: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.4)'
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="animate-scale-in"
              style={{
                position: 'absolute',
                top: '52px',
                right: 0,
                width: '320px',
                backgroundColor: 'var(--bg-sidebar)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-md)',
                boxShadow: 'var(--shadow-lg)',
                padding: '16px 0',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 60
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 16px 12px 16px', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>系統通知</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 500 }}
                  >
                    全部標記已讀
                  </button>
                )}
              </div>
              <div style={{ maxHeight: '240px', overflowY: 'auto', padding: '8px 0' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                    目前尚無任何通知
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      style={{
                        padding: '10px 16px',
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-start',
                        backgroundColor: notif.read ? 'transparent' : 'rgba(99, 102, 241, 0.03)',
                        borderBottom: '1px solid rgba(148, 163, 184, 0.05)',
                        fontSize: '0.8125rem'
                      }}
                    >
                      <div style={{ marginTop: '2px' }}>{getNotificationIcon(notif.type)}</div>
                      <div style={{ flex: 1, color: notif.read ? 'var(--text-secondary)' : 'var(--text-primary)', fontWeight: notif.read ? 400 : 500 }}>
                        {notif.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Panel */}
        <div style={{ position: 'relative' }}>
          <div 
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '6px 12px',
              borderRadius: 'var(--border-radius-full)',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
              userSelect: 'none',
              backgroundColor: 'var(--bg-card)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--text-muted)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
          >
            <div 
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '0.875rem'
              }}
            >
              管
            </div>
            <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }} className="navbar-username">
              管理員阿俊
            </span>
            <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
          </div>

          {showProfile && (
            <div
              className="animate-scale-in"
              style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                width: '200px',
                backgroundColor: 'var(--bg-sidebar)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-md)',
                boxShadow: 'var(--shadow-lg)',
                padding: '16px',
                zIndex: 60,
                fontSize: '0.875rem'
              }}
            >
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>後台高階權限</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px' }}>admin@cybershop.co</div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <a href="#profile" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }} onClick={(e) => {e.preventDefault(); alert('此功能正處於開發階段');}}>帳號設定</a>
                <a href="#logout" style={{ color: 'var(--color-danger)', textDecoration: 'none' }} onClick={(e) => {e.preventDefault(); alert('登出成功');}}>安全登出</a>
              </div>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: flex !important;
          }
          .navbar-username {
            display: none !important;
          }
        }
      `}} />
    </header>
  );
}
