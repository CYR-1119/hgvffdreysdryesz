import React, { useState, useMemo } from 'react';
import { Truck, Clock, CheckCircle2, AlertOctagon, HelpCircle } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import OrderTable from '../components/OrderTable';
import OrderModal from '../components/OrderModal';

export default function Shipments({ selectedOrder, setSelectedOrder }) {
  const { orders } = useDashboard();
  
  // Tab states for shipment statuses
  const [activeShipTab, setActiveShipTab] = useState('unshipped'); // 'unshipped' | 'shipping' | 'delivered' | 'all'

  // Calculate quick stats for shipments
  const shipStats = useMemo(() => {
    const counts = { unshipped: 0, shipping: 0, delivered: 0, returned: 0 };
    orders.forEach(o => {
      if (counts[o.shipmentStatus] !== undefined) {
        counts[o.shipmentStatus]++;
      }
    });

    return [
      { id: 'unshipped', name: '待出貨包裹', count: counts.unshipped, icon: <Clock size={16} />, color: 'var(--color-warning)' },
      { id: 'shipping', name: '運送中包裹', count: counts.shipping, icon: <Truck size={16} />, color: 'var(--color-primary)' },
      { id: 'delivered', name: '已妥投簽收', count: counts.delivered, icon: <CheckCircle2 size={16} />, color: 'var(--color-success)' },
      { id: 'all', name: '全部物流件', count: orders.length, icon: <HelpCircle size={16} />, color: 'var(--text-secondary)' }
    ];
  }, [orders]);

  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Metrics Row */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '16px' 
        }}
      >
        {shipStats.map((stat) => {
          const isActive = activeShipTab === stat.id;
          return (
            <div 
              key={stat.id}
              className="glass-card animate-slide-up"
              style={{
                cursor: 'pointer',
                border: isActive ? `1.5px solid ${stat.color}` : '1px solid var(--border-color)',
                backgroundColor: isActive ? 'var(--bg-card-hover)' : 'var(--bg-card)',
                padding: '16px 20px',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
              onClick={() => setActiveShipTab(stat.id)}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{stat.name}</span>
                <h4 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{stat.count}</h4>
              </div>
              <div 
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(148, 163, 184, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: stat.color
                }}
              >
                {stat.icon}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Order Table Filtered by Shipment Tab */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              物流渠道派發與追蹤
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              篩選展示狀態為【{shipStats.find(s => s.id === activeShipTab).name}】的相關訂單
            </p>
          </div>

          {/* Quick tab pills */}
          <div 
            style={{ 
              display: 'flex', 
              backgroundColor: 'rgba(148, 163, 184, 0.08)', 
              padding: '4px', 
              borderRadius: 'var(--border-radius-md)' 
            }}
          >
            {shipStats.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveShipTab(s.id)}
                style={{
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  borderRadius: 'var(--border-radius-sm)',
                  border: 'none',
                  backgroundColor: activeShipTab === s.id ? 'var(--bg-sidebar)' : 'transparent',
                  color: activeShipTab === s.id ? 'var(--color-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  boxShadow: activeShipTab === s.id ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.2s'
                }}
              >
                {s.name.substring(0, 3)}
              </button>
            ))}
          </div>
        </div>

        {/* Embedded order table */}
        <OrderTable onSelectOrder={setSelectedOrder} viewMode={activeShipTab} />
      </div>

      {/* Detail modal */}
      {selectedOrder && (
        <OrderModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}

    </div>
  );
}
