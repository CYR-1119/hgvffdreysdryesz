import React, { useState } from 'react';
import OrderTable from '../components/OrderTable';
import OrderModal from '../components/OrderModal';
import { ShoppingBag, HelpCircle } from 'lucide-react';

export default function Orders({ selectedOrder, setSelectedOrder }) {
  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Title section with summary card */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div 
            style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: 'var(--border-radius-md)', 
              backgroundColor: 'var(--color-primary-light)', 
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <ShoppingBag size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>訂單資料庫清單</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              在此處進行訂單搜尋、篩選狀態、變更付款紀錄或調配物流商。
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <HelpCircle size={14} />
          雙擊或點擊「查看」圖示以編輯訂單詳細資訊。
        </div>
      </div>

      {/* Main Order Table Card */}
      <div className="glass-card">
        <OrderTable onSelectOrder={setSelectedOrder} viewMode="all" />
      </div>

      {/* Detailed Modal popup */}
      {selectedOrder && (
        <OrderModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
      
    </div>
  );
}
