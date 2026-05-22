import React, { useState, useRef } from 'react';

// ==========================================
// 1. LineChart Component
// ==========================================
export const LineChart = ({ data = [], height = 240 }) => {
  const [hoverIndex, setHoverIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  if (data.length === 0) return null;

  // Chart SVG dimensions
  const svgWidth = 600;
  const svgHeight = 240;
  const paddingLeft = 50;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const values = data.map(d => d.value);
  const maxValue = Math.max(...values) * 1.15 || 1000;
  const minValue = 0;

  // Get coordinates for each data point
  const points = data.map((d, index) => {
    const x = paddingLeft + (index / (data.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - ((d.value - minValue) / (maxValue - minValue)) * chartHeight;
    return { x, y, label: d.label, value: d.value };
  });

  // Generate SVG path using bezier curves for smooth lines
  let pathD = '';
  if (points.length > 0) {
    pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cpX1 = p0.x + (p1.x - p0.x) / 2;
      const cpY1 = p0.y;
      const cpX2 = p0.x + (p1.x - p0.x) / 2;
      const cpY2 = p1.y;
      pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
  }

  // Generate Area Path for gradient under the line
  const areaD = pathD ? `${pathD} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z` : '';

  // Handle Mouse Hover tracking
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * svgWidth;
    
    // Find closest point by X coordinate
    let closestIdx = 0;
    let minDiff = Infinity;
    points.forEach((p, idx) => {
      const diff = Math.abs(p.x - mouseX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });

    setHoverIndex(closestIdx);

    // Calculate absolute tooltip positions relative to the screen
    const hoverPoint = points[closestIdx];
    const tooltipX = rect.left + (hoverPoint.x / svgWidth) * rect.width;
    const tooltipY = rect.top + (hoverPoint.y / svgHeight) * rect.height - 45;
    setTooltipPos({ x: tooltipX, y: tooltipY });
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
  };

  // Generate grid values for Y-axis
  const gridLines = 4;
  const gridValues = Array.from({ length: gridLines + 1 }, (_, i) => {
    const val = maxValue - (i * (maxValue - minValue)) / gridLines;
    const y = paddingTop + (i * chartHeight) / gridLines;
    return { val, y };
  });

  return (
    <div 
      ref={containerRef}
      style={{ position: 'relative', width: '100%' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <svg 
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ width: '100%', height: 'auto', overflow: 'visible' }}
      >
        <defs>
          {/* Gradient for Line Fill */}
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.00" />
          </linearGradient>
          {/* Glowing Stroke Filter */}
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Grid Lines */}
        {gridValues.map((g, i) => (
          <g key={i}>
            <line 
              x1={paddingLeft} 
              y1={g.y} 
              x2={svgWidth - paddingRight} 
              y2={g.y} 
              stroke="var(--border-color)" 
              strokeWidth="1"
              strokeDasharray={i === gridLines ? '0' : '4, 4'}
            />
            {/* Y Axis Labels */}
            <text 
              x={paddingLeft - 10} 
              y={g.y + 4} 
              fill="var(--text-muted)" 
              fontSize="10" 
              textAnchor="end"
              fontWeight="500"
            >
              {g.val >= 1000 ? `${(g.val / 1000).toFixed(0)}k` : g.val.toFixed(0)}
            </text>
          </g>
        ))}

        {/* X Axis Labels */}
        {points.map((p, i) => {
          // Show every 2nd label on line chart to prevent congestion
          if (points.length > 12 && i % 2 !== 0 && i !== points.length - 1) return null;
          return (
            <text 
              key={i} 
              x={p.x} 
              y={svgHeight - 10} 
              fill="var(--text-muted)" 
              fontSize="10" 
              textAnchor="middle"
              fontWeight="500"
            >
              {p.label}
            </text>
          );
        })}

        {/* Fill Area */}
        <path d={areaD} fill="url(#areaGrad)" />

        {/* Main Line Stroke */}
        <path 
          d={pathD} 
          fill="none" 
          stroke="var(--color-primary)" 
          strokeWidth="3.5" 
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
        />

        {/* Hover Highlight Vertical Line */}
        {hoverIndex !== null && (
          <line 
            x1={points[hoverIndex].x}
            y1={paddingTop}
            x2={points[hoverIndex].x}
            y2={paddingTop + chartHeight}
            stroke="var(--color-primary)"
            strokeWidth="1"
            strokeDasharray="3, 3"
            opacity="0.7"
          />
        )}

        {/* Data Circles */}
        {points.map((p, i) => (
          <circle 
            key={i} 
            cx={p.x} 
            cy={p.y} 
            r={hoverIndex === i ? 6 : 0.5} 
            fill="var(--bg-app)" 
            stroke="var(--color-primary)" 
            strokeWidth="3" 
            style={{ transition: 'r 0.1s ease' }}
          />
        ))}
      </svg>

      {/* Floating HTML Tooltip */}
      {hoverIndex !== null && (
        <div 
          className="glass-card animate-scale-in"
          style={{
            position: 'fixed',
            left: `${tooltipPos.x}px`,
            top: `${tooltipPos.y}px`,
            transform: 'translateX(-50%)',
            padding: '8px 12px',
            pointerEvents: 'none',
            zIndex: 1000,
            borderRadius: 'var(--border-radius-sm)',
            border: '1px solid var(--color-primary)',
            boxShadow: 'var(--shadow-md)',
            backgroundColor: 'var(--bg-sidebar)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            whiteSpace: 'nowrap'
          }}
        >
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {points[hoverIndex].label}
          </span>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 700 }}>
            NT$ {points[hoverIndex].value.toLocaleString()} 元
          </span>
        </div>
      )}
    </div>
  );
};


// ==========================================
// 2. DonutChart Component
// ==========================================
export const DonutChart = ({ data = [] }) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  // SVG parameters
  const size = 200;
  const radius = 65;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let accumulatedAngle = 0;

  const segments = data.map((item, index) => {
    const percentage = total > 0 ? item.value / total : 0;
    const strokeDasharray = `${percentage * circumference} ${circumference}`;
    const strokeDashoffset = -accumulatedAngle * circumference;
    accumulatedAngle += percentage;
    
    return {
      ...item,
      strokeDasharray,
      strokeDashoffset,
      percentage
    };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
      <div style={{ position: 'relative', width: `${size}px`, height: `${size}px` }}>
        <svg viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
          {segments.map((seg, idx) => {
            const isHovered = hoverIndex === idx;
            return (
              <circle
                key={idx}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                strokeLinecap="round"
                onMouseEnter={() => setHoverIndex(idx)}
                onMouseLeave={() => setHoverIndex(null)}
                style={{
                  cursor: 'pointer',
                  transition: 'stroke-width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
            );
          })}
        </svg>

        {/* Center overlay for statistics */}
        <div 
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            textAlign: 'center'
          }}
        >
          {hoverIndex !== null ? (
            <>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                {segments[hoverIndex].name}
              </span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
                {Math.round(segments[hoverIndex].percentage * 100)}%
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {segments[hoverIndex].value} 筆訂單
              </span>
            </>
          ) : (
            <>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                總數
              </span>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
                {total}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                訂單筆數
              </span>
            </>
          )}
        </div>
      </div>

      {/* Legends below */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px 20px',
          width: '100%',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)'
        }}
      >
        {segments.map((item, idx) => (
          <div 
            key={idx} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              cursor: 'pointer',
              fontWeight: hoverIndex === idx ? 700 : 500
            }}
            onMouseEnter={() => setHoverIndex(idx)}
            onMouseLeave={() => setHoverIndex(null)}
          >
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }} />
            <div style={{ flex: 1, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{item.name}</div>
            <span style={{ color: 'var(--text-muted)', fontWeight: 'bold' }}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};


// ==========================================
// 3. BarChart Component
// ==========================================
export const BarChart = ({ data = [] }) => {
  const [hoverIndex, setHoverIndex] = useState(null);
  
  if (data.length === 0) return null;

  const values = data.map(d => d.value);
  const maxValue = Math.max(...values) || 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', padding: '4px 0' }}>
      {data.map((item, index) => {
        const percentage = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
        const isHovered = hoverIndex === index;

        return (
          <div 
            key={index}
            onMouseEnter={() => setHoverIndex(index)}
            onMouseLeave={() => setHoverIndex(null)}
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '6px',
              cursor: 'pointer' 
            }}
          >
            {/* Bar Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', fontWeight: 500 }}>
              <span style={{ color: isHovered ? 'var(--color-primary)' : 'var(--text-primary)', transition: 'color 0.2s' }}>
                {item.name}
              </span>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                NT$ {item.value.toLocaleString()}
              </span>
            </div>
            
            {/* Bar Track & Progress */}
            <div 
              style={{
                height: '10px',
                width: '100%',
                backgroundColor: 'rgba(148, 163, 184, 0.1)',
                borderRadius: 'var(--border-radius-full)',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              <div 
                style={{
                  height: '100%',
                  width: `${percentage}%`,
                  borderRadius: 'var(--border-radius-full)',
                  background: isHovered 
                    ? 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-accent) 100%)'
                    : 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
                  boxShadow: isHovered ? '0 0 10px rgba(99, 102, 241, 0.4)' : 'none',
                  transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1), background 0.3s',
                  transformOrigin: 'left'
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
