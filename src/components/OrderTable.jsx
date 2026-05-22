import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, Eye, Truck, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function OrderTable({ onSelectOrder, viewMode = 'all' }) {
  const { orders, updateShipmentStatus } = useDashboard();
  
  // Table search & filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [payFilter, setPayFilter] = useState('all');
  const [shipFilter, setShipFilter] = useState(viewMode === 'all' ? 'all' : viewMode);
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'amount'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' | 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Set the filters depending on screen requirements
  React.useEffect(() => {
    if (viewMode !== 'all') {
      setShipFilter(viewMode);
    }
  }, [viewMode]);

  // Compute filtered & sorted orders
  const processedOrders = useMemo(() => {
    let result = [...orders];

    // 1. Text Search Filter (Order ID, Customer Name, Email)
    if (searchTerm.trim()) {
      const kw = searchTerm.toLowerCase();
      result = result.filter(o => 
        o.id.toLowerCase().includes(kw) || 
        o.customerName.toLowerCase().includes(kw) ||
        o.customerEmail.toLowerCase().includes(kw)
      );
    }

    // 2. Payment Filter
    if (payFilter !== 'all') {
      result = result.filter(o => o.paymentStatus === payFilter);
    }

    // 3. Shipment Filter
    if (shipFilter !== 'all') {
      result = result.filter(o => o.shipmentStatus === shipFilter);
    }

    // 4. Sorting
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'amount') {
        comparison = a.amount - b.amount;
      } else {
        // Date sorting
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [orders, searchTerm, payFilter, shipFilter, sortBy, sortOrder]);

  // Pagination bounds
  const totalPages = Math.ceil(processedOrders.length / itemsPerPage) || 1;
  const paginatedOrders = useMemo(() => {
    // Reset page if bounds exceed
    const page = currentPage > totalPages ? 1 : currentPage;
    const start = (page - 1) * itemsPerPage;
    return processedOrders.slice(start, start + itemsPerPage);
  }, [processedOrders, currentPage, totalPages]);

  // Toggle sort order or change sort key
  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  // Render Status Badges
  const renderPaymentBadge = (status) => {
    const maps = {
      paid: <span className="badge badge-success">已付款</span>,
      pending: <span className="badge badge-warning">待付款</span>,
      failed: <span className="badge badge-danger">付款失敗</span>
    };
    return maps[status] || <span className="badge">{status}</span>;
  };

  const renderShipmentBadge = (status) => {
    const maps = {
      unshipped: <span className="badge badge-warning">待出貨</span>,
      shipping: <span className="badge badge-primary">配送中</span>,
      delivered: <span className="badge badge-success">已送達</span>,
      returned: <span className="badge badge-danger">已退貨</span>
    };
    return maps[status] || <span className="badge">{status}</span>;
  };

  const handleQuickShip = (e, orderId, method) => {
    e.stopPropagation();
    // Prompt-less mock shipping logic
    const mockTracking = `TW${Math.floor(100000000 + Math.random() * 900000000)}`;
    updateShipmentStatus(orderId, 'shipping', method || '黑貓宅急便', mockTracking);
  };

  return (
    <div>
      {/* Filters Toolbar */}
      <div 
        style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '16px', 
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '360px' }}>
          <Search 
            size={16} 
            style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)', 
              color: 'var(--text-muted)' 
            }} 
          />
          <input
            type="text"
            placeholder="搜尋訂單編號、顧客姓名..."
            className="form-input"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            style={{ paddingLeft: '36px' }}
          />
        </div>

        {/* Dropdown Filters */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>付款狀態:</span>
            <select
              value={payFilter}
              onChange={(e) => { setPayFilter(e.target.value); setCurrentPage(1); }}
              className="form-select"
              style={{ width: '120px', padding: '8px 12px' }}
            >
              <option value="all">全部</option>
              <option value="paid">已付款</option>
              <option value="pending">待付款</option>
              <option value="failed">付款失敗</option>
            </select>
          </div>

          {viewMode === 'all' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>配送狀態:</span>
              <select
                value={shipFilter}
                onChange={(e) => { setShipFilter(e.target.value); setCurrentPage(1); }}
                className="form-select"
                style={{ width: '120px', padding: '8px 12px' }}
              >
                <option value="all">全部</option>
                <option value="unshipped">待出貨</option>
                <option value="shipping">配送中</option>
                <option value="delivered">已送達</option>
                <option value="returned">已退貨</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="table-container animate-fade-in" style={{ backgroundColor: 'var(--bg-sidebar)' }}>
        <table className="custom-table">
          <thead>
            <tr>
              <th>訂單編號</th>
              <th 
                onClick={() => handleSort('date')} 
                style={{ cursor: 'pointer', userSelect: 'none' }}
              >
                訂購日期 {sortBy === 'date' && (sortOrder === 'asc' ? '▲' : '▼')}
              </th>
              <th>顧客資訊</th>
              <th 
                onClick={() => handleSort('amount')} 
                style={{ cursor: 'pointer', userSelect: 'none', textAlign: 'right' }}
              >
                金額 {sortBy === 'amount' && (sortOrder === 'asc' ? '▲' : '▼')}
              </th>
              <th>付款狀態</th>
              <th>配送狀態</th>
              <th style={{ textAlign: 'center' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  找不到符合條件的訂單數據。
                </td>
              </tr>
            ) : (
              paginatedOrders.map((order) => (
                <tr 
                  key={order.id} 
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectOrder(order)}
                >
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                    {order.id}
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                    {order.date}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.customerPhone}</div>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)', textAlign: 'right' }}>
                    NT$ {order.amount.toLocaleString()}
                  </td>
                  <td>
                    {renderPaymentBadge(order.paymentStatus)}
                  </td>
                  <td>
                    {renderShipmentBadge(order.shipmentStatus)}
                  </td>
                  <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button 
                        onClick={() => onSelectOrder(order)}
                        className="btn-icon-only"
                        style={{ width: '32px', height: '32px' }}
                        title="查看詳情"
                      >
                        <Eye size={14} />
                      </button>
                      
                      {order.shipmentStatus === 'unshipped' && order.paymentStatus === 'paid' && (
                        <button 
                          onClick={(e) => handleQuickShip(e, order.id, order.shippingMethod)}
                          className="btn-icon-only"
                          style={{ width: '32px', height: '32px', color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.2)' }}
                          title="一鍵快速出貨"
                        >
                          <Truck size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginTop: '20px',
            fontSize: '0.8125rem',
            color: 'var(--text-secondary)'
          }}
        >
          <span>
            顯示第 {Math.min(processedOrders.length, (currentPage - 1) * itemsPerPage + 1)} 至 {Math.min(processedOrders.length, currentPage * itemsPerPage)} 筆，共 {processedOrders.length} 筆
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--border-radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: currentPage === 1 ? 'var(--text-muted)' : 'var(--text-primary)',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              上一頁
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              // Only render nearby page buttons for cleaner layout
              if (totalPages > 5 && Math.abs(currentPage - p) > 1 && p !== 1 && p !== totalPages) {
                if (p === 2 || p === totalPages - 1) {
                  return <span key={p} style={{ padding: '4px 6px', color: 'var(--text-muted)' }}>...</span>;
                }
                return null;
              }
              return (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  style={{
                    width: '32px',
                    height: '30px',
                    borderRadius: 'var(--border-radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: currentPage === p ? 'var(--color-primary)' : 'var(--bg-card)',
                    color: currentPage === p ? 'white' : 'var(--text-primary)',
                    fontWeight: currentPage === p ? 700 : 400,
                    cursor: 'pointer'
                  }}
                >
                  {p}
                </button>
              );
            })}

            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--border-radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: currentPage === totalPages ? 'var(--text-muted)' : 'var(--text-primary)',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
              }}
            >
              下一頁
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
