import React, { useState } from 'react';
import { X, User, Phone, Mail, Calendar, CreditCard, Ship, Check, ArrowRight } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function OrderModal({ order, onClose }) {
  const { updatePaymentStatus, updateShipmentStatus } = useDashboard();
  
  if (!order) return null;

  // Local shipping info input states
  const [carrier, setCarrier] = useState(order.shippingMethod || '黑貓宅急便');
  const [tracking, setTracking] = useState(order.trackingNumber || '');

  // Calculate order progress steps
  const steps = [
    { title: '訂單已成立', desc: '客戶已下單完成', active: true },
    { title: '付款狀態', desc: order.paymentStatus === 'paid' ? '付款成功' : (order.paymentStatus === 'failed' ? '付款失敗' : '等待買家付款'), active: order.paymentStatus === 'paid' },
    { title: '出貨物流', desc: order.shipmentStatus === 'shipping' ? '包裹已寄出，運送中' : (order.shipmentStatus === 'delivered' ? '包裹已寄出' : '待賣家處理出貨'), active: order.shipmentStatus === 'shipping' || order.shipmentStatus === 'delivered' },
    { title: '配送完成', desc: order.shipmentStatus === 'delivered' ? '買家已取件/簽收' : '待包裹送達', active: order.shipmentStatus === 'delivered' }
  ];

  const handleSaveShipping = (e) => {
    e.preventDefault();
    const isNowShipping = order.shipmentStatus === 'unshipped' ? 'shipping' : order.shipmentStatus;
    updateShipmentStatus(order.id, isNowShipping, carrier, tracking);
  };

  const handleForceStatus = (type, newStatus) => {
    if (type === 'payment') {
      updatePaymentStatus(order.id, newStatus);
    } else {
      updateShipmentStatus(order.id, newStatus, null, newStatus === 'unshipped' ? '' : order.trackingNumber);
    }
  };

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px'
      }}
      onClick={onClose}
      className="animate-fade-in"
    >
      <div 
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--border-radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          width: '100%',
          maxWidth: '960px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-in"
      >
        {/* Modal Header */}
        <div 
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                訂單詳情
              </h2>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                {order.id}
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              下單日期：{order.date}
            </p>
          </div>
          
          <button 
            onClick={onClose}
            className="btn-icon-only"
            style={{ width: '36px', height: '36px', borderRadius: '50%' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px' }} className="modal-grid-layout">
            
            {/* Left Column: Products and details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Product Table */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                  購買商品清單
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                        <th style={{ padding: '10px 0', textAlign: 'left' }}>項目名稱</th>
                        <th style={{ padding: '10px 0', textAlign: 'right', width: '90px' }}>單價</th>
                        <th style={{ padding: '10px 0', textAlign: 'center', width: '60px' }}>數量</th>
                        <th style={{ padding: '10px 0', textAlign: 'right', width: '90px' }}>小計</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.05)', color: 'var(--text-primary)' }}>
                          <td style={{ padding: '12px 0', fontWeight: 500 }}>{item.name}</td>
                          <td style={{ padding: '12px 0', textAlign: 'right' }}>NT$ {item.price.toLocaleString()}</td>
                          <td style={{ padding: '12px 0', textAlign: 'center' }}>{item.quantity}</td>
                          <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 600 }}>
                            NT$ {(item.price * item.quantity).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pricing Summary */}
                <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px', alignSelf: 'flex-end', marginLeft: 'auto', maxWidth: '280px', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>商品小計：</span>
                    <span>NT$ {order.amount.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>運費：</span>
                    <span>NT$ 0 (免運)</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '10px', fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                    <span>應付總額：</span>
                    <span style={{ color: 'var(--color-primary)' }}>NT$ {order.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Progress Stepper */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)' }}>
                  訂單配送進度
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {steps.map((step, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                      {/* Step Circle & Connector */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
                        <div 
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: step.active ? 'var(--color-primary)' : 'var(--bg-card-hover)',
                            border: step.active ? 'none' : '2px solid var(--border-color)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            zIndex: 2
                          }}
                        >
                          {step.active ? <Check size={12} strokeWidth={3} /> : null}
                        </div>
                        {idx < steps.length - 1 && (
                          <div 
                            style={{
                              width: '2px',
                              height: '32px',
                              backgroundColor: step.active && steps[idx+1].active ? 'var(--color-primary)' : 'var(--border-color)',
                              margin: '4px 0'
                            }}
                          />
                        )}
                      </div>
                      {/* Step Text */}
                      <div style={{ marginTop: '2px' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: step.active ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                          {step.title}
                        </span>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {step.desc}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Customer Details, Logistics Updates, Action buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Customer Card */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                  收件人資訊
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.8125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <User size={14} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ fontWeight: 600 }}>{order.customerName}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>{order.customerPhone}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>{order.customerEmail}</span>
                  </div>
                </div>
              </div>

              {/* Logistics Updates Forms */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                  物流處理
                </h3>
                <form onSubmit={handleSaveShipping} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                      物流管道
                    </label>
                    <select 
                      value={carrier} 
                      onChange={(e) => setCarrier(e.target.value)}
                      className="form-select"
                    >
                      <option value="黑貓宅急便">黑貓宅急便</option>
                      <option value="7-11 超商取貨">7-11 超商取貨</option>
                      <option value="全家超商取貨">全家超商取貨</option>
                      <option value="中華郵政">中華郵政</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                      物流追蹤單號
                    </label>
                    <input 
                      type="text" 
                      placeholder="請輸入包裹配送單號" 
                      value={tracking} 
                      onChange={(e) => setTracking(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '4px', height: '40px', padding: '0' }}
                  >
                    儲存並變更為配送中
                  </button>
                </form>
              </div>

              {/* Fast Status Change Actions */}
              <div className="glass-card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                  後台快速狀態切換
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Payment */}
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>付款狀態控制</div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button 
                        onClick={() => handleForceStatus('payment', 'paid')}
                        style={{
                          flex: 1,
                          fontSize: '0.75rem',
                          padding: '6px 0',
                          borderRadius: 'var(--border-radius-sm)',
                          border: '1px solid var(--border-color)',
                          backgroundColor: order.paymentStatus === 'paid' ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-card)',
                          color: order.paymentStatus === 'paid' ? 'var(--color-success)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: 600
                        }}
                      >
                        已付款
                      </button>
                      <button 
                        onClick={() => handleForceStatus('payment', 'pending')}
                        style={{
                          flex: 1,
                          fontSize: '0.75rem',
                          padding: '6px 0',
                          borderRadius: 'var(--border-radius-sm)',
                          border: '1px solid var(--border-color)',
                          backgroundColor: order.paymentStatus === 'pending' ? 'rgba(245, 158, 11, 0.15)' : 'var(--bg-card)',
                          color: order.paymentStatus === 'pending' ? 'var(--color-warning)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: 600
                        }}
                      >
                        待付款
                      </button>
                      <button 
                        onClick={() => handleForceStatus('payment', 'failed')}
                        style={{
                          flex: 1,
                          fontSize: '0.75rem',
                          padding: '6px 0',
                          borderRadius: 'var(--border-radius-sm)',
                          border: '1px solid var(--border-color)',
                          backgroundColor: order.paymentStatus === 'failed' ? 'rgba(239, 68, 68, 0.15)' : 'var(--bg-card)',
                          color: order.paymentStatus === 'failed' ? 'var(--color-danger)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontWeight: 600
                        }}
                      >
                        失敗
                      </button>
                    </div>
                  </div>

                  {/* Shipment */}
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>配送狀態控制</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                      {['unshipped', 'shipping', 'delivered', 'returned'].map((status) => {
                        const statusText = { unshipped: '待出貨', shipping: '配送中', delivered: '已送達', returned: '退貨' };
                        const isActive = order.shipmentStatus === status;
                        return (
                          <button 
                            key={status}
                            onClick={() => handleForceStatus('shipment', status)}
                            style={{
                              fontSize: '0.75rem',
                              padding: '6px 0',
                              borderRadius: 'var(--border-radius-sm)',
                              border: '1px solid var(--border-color)',
                              backgroundColor: isActive ? 'var(--color-primary-light)' : 'var(--bg-card)',
                              color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                              cursor: 'pointer',
                              fontWeight: 600
                            }}
                          >
                            {statusText[status]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 820px) {
          .modal-grid-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}
