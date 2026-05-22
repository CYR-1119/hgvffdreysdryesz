import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, icon, trend, trendType, description, color = 'var(--color-primary)' }) {
  const isPositive = trendType === 'up';

  return (
    <div className="glass-card animate-slide-up" style={{ minHeight: '130px' }}>
      {/* Dynamic Glow effect in the background */}
      <div 
        style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          width: '80px',
          height: '80px',
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          opacity: 0.15,
          pointerEvents: 'none'
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        {/* Metric Value & Title */}
        <div>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
            {title}
          </span>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: '1.2' }}>
            {value}
          </h3>
        </div>

        {/* Icon Container */}
        <div 
          style={{
            width: '42px',
            height: '42px',
            borderRadius: 'var(--border-radius-md)',
            backgroundColor: 'var(--bg-card-hover)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: color
          }}
        >
          {icon}
        </div>
      </div>

      {/* Trend indicators */}
      {trend && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px', fontSize: '0.75rem' }}>
          <span 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '2px',
              fontWeight: 700,
              color: isPositive ? 'var(--color-success)' : 'var(--color-danger)',
              backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              padding: '2px 6px',
              borderRadius: 'var(--border-radius-sm)'
            }}
          >
            {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {trend}
          </span>
          <span style={{ color: 'var(--text-muted)' }}>
            {description}
          </span>
        </div>
      )}
    </div>
  );
}
