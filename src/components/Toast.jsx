import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function Toast() {
  const { toast } = useDashboard();
  
  if (!toast.show) return null;

  const icons = {
    success: <CheckCircle2 className="toast-icon text-emerald-400" size={20} style={{ color: 'var(--color-success)' }} />,
    error: <AlertCircle className="toast-icon text-rose-400" size={20} style={{ color: 'var(--color-danger)' }} />,
    info: <Info className="toast-icon text-indigo-400" size={20} style={{ color: 'var(--color-info)' }} />
  };

  const borderStyles = {
    success: '1px solid var(--color-success)',
    error: '1px solid var(--color-danger)',
    info: '1px solid var(--color-info)'
  };

  return (
    <div 
      className="toast-container animate-slide-up"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '16px 20px',
        backgroundColor: 'var(--bg-sidebar)',
        border: borderStyles[toast.type] || '1px solid var(--border-color)',
        borderRadius: 'var(--border-radius-md)',
        boxShadow: 'var(--shadow-lg)',
        color: 'var(--text-primary)',
        backdropFilter: 'blur(10px)',
        minWidth: '320px',
        maxWidth: '450px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
        {icons[toast.type]}
        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{toast.message}</span>
      </div>
    </div>
  );
}
