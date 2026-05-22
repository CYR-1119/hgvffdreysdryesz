import React, { useMemo } from 'react';
import { DollarSign, ShoppingCart, Truck, CreditCard, Clock, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import StatCard from '../components/StatCard';
import { LineChart, DonutChart } from '../components/CustomChart';

export default function Overview({ onSelectOrder }) {
  const { orders } = useDashboard();

  // 1. Calculate KPI Metrics dynamically from active orders
  const metrics = useMemo(() => {
    // Total Revenue (Only count 'paid' orders)
    const totalRev = orders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.amount, 0);

    const totalCount = orders.length;

    const pendingShip = orders.filter(o => o.shipmentStatus === 'unshipped').length;
    const pendingPay = orders.filter(o => o.paymentStatus === 'pending').length;

    return {
      totalRevenue: totalRev,
      totalOrders: totalCount,
      pendingShipments: pendingShip,
      pendingPayments: pendingPay
    };
  }, [orders]);

  // 2. Generate sales trends dynamically (last 10 days)
  const salesTrends = useMemo(() => {
    const datesMap = {};
    
    // Process all orders that are paid
    orders.forEach(o => {
      if (o.paymentStatus !== 'paid') return;
      // Get MM/DD format
      const datePart = o.date.substring(5, 10).replace('-', '/');
      datesMap[datePart] = (datesMap[datePart] || 0) + o.amount;
    });

    // Ensure we have sorted dates
    const sortedDates = Object.keys(datesMap).sort();
    
    // Map to chart data format
    const chartData = sortedDates.map(date => ({
      label: date,
      value: datesMap[date]
    }));

    // If data is too small, fallback to default mock trends
    if (chartData.length < 5) {
      return [
        { label: '05/10', value: 82000 },
        { label: '05/12', value: 125000 },
        { label: '05/14', value: 98000 },
        { label: '05/16', value: 142000 },
        { label: '05/18', value: 185000 },
        { label: '05/20', value: 210000 },
        { label: '05/22', value: 245000 }
      ];
    }

    // Return last 10 points
    return chartData.slice(-10);
  }, [orders]);

  // 3. Generate shipment state distribution for Donut Chart
  const shipmentDistribution = useMemo(() => {
    const counts = { unshipped: 0, shipping: 0, delivered: 0, returned: 0 };
    orders.forEach(o => {
      if (counts[o.shipmentStatus] !== undefined) {
        counts[o.shipmentStatus]++;
      }
    });

    return [
      { name: '待出貨 (待處理)', value: counts.unshipped, color: 'var(--color-warning)' },
      { name: '配送中 (物流運送)', value: counts.shipping, color: 'var(--color-primary)' },
      { name: '已送達 (完成收件)', value: counts.delivered, color: 'var(--color-success)' },
      { name: '已退貨 (售後處理)', value: counts.returned, color: 'var(--color-danger)' }
    ];
  }, [orders]);

  // 4. Filter top 5 recent orders to show on overview
  const recentOrders = useMemo(() => {
    return orders.slice(0, 5);
  }, [orders]);

  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 4 Cards Dashboard Grid */}
      <div className="dashboard-grid">
        <StatCard 
          title="總營業額 (已付款)" 
          value={`NT$ ${metrics.totalRevenue.toLocaleString()}`} 
          icon={<DollarSign size={20} />} 
          trend="+15.8%" 
          trendType="up" 
          description="相較上月同期"
          color="var(--color-success)"
        />
        <StatCard 
          title="累計訂單總數" 
          value={`${metrics.totalOrders.toLocaleString()} 筆`} 
          icon={<ShoppingCart size={20} />} 
          trend="+8.2%" 
          trendType="up" 
          description="相較上周同期"
          color="var(--color-primary)"
        />
        <StatCard 
          title="待出貨包裹" 
          value={`${metrics.pendingShipments} 件`} 
          icon={<Truck size={20} />} 
          trend={metrics.pendingShipments > 5 ? '急需處理' : '物流正常'} 
          trendType={metrics.pendingShipments > 5 ? 'down' : 'up'} 
          description="需在 24 小時內完成出貨"
          color="var(--color-warning)"
        />
        <StatCard 
          title="待付款訂單" 
          value={`${metrics.pendingPayments} 筆`} 
          icon={<CreditCard size={20} />} 
          trend="待金流確認" 
          trendType="up" 
          description="自動發送催繳信件"
          color="var(--color-info)"
        />
      </div>

      {/* Main Charts area */}
      <div className="chart-grid">
        {/* Sales Curve Line Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>營業趨勢分析</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>即時更新已付款金額之每日營收走勢圖</p>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              每日統計 <ArrowUpRight size={14} />
            </span>
          </div>
          <div style={{ marginTop: '10px' }}>
            <LineChart data={salesTrends} />
          </div>
        </div>

        {/* Shipment state Donut Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>物流狀態佔比</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>所有累計包裹之配送狀態分析比率</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '220px' }}>
            <DonutChart data={shipmentDistribution} />
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>最近交易訂單</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>當前最新成立的 5 筆客戶訂單紀錄</p>
          </div>
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              fontSize: '0.75rem', 
              color: 'var(--text-muted)', 
              backgroundColor: 'rgba(148, 163, 184, 0.08)',
              padding: '6px 12px',
              borderRadius: 'var(--border-radius-sm)'
            }}
          >
            <Clock size={12} />
            實時更新中
          </div>
        </div>

        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
          <table className="custom-table" style={{ fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'rgba(148, 163, 184, 0.02)' }}>
                <th>訂單編號</th>
                <th>訂購時間</th>
                <th>客戶名稱</th>
                <th style={{ textAlign: 'right' }}>訂單金額</th>
                <th>付款狀態</th>
                <th>配送狀態</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr 
                  key={o.id} 
                  onClick={() => onSelectOrder(o)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{o.id}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{o.date}</td>
                  <td style={{ fontWeight: 500 }}>{o.customerName}</td>
                  <td style={{ fontWeight: 700, textAlign: 'right', color: 'var(--text-primary)' }}>
                    NT$ {o.amount.toLocaleString()}
                  </td>
                  <td>
                    {o.paymentStatus === 'paid' && <span className="badge badge-success">已付款</span>}
                    {o.paymentStatus === 'pending' && <span className="badge badge-warning">待付款</span>}
                    {o.paymentStatus === 'failed' && <span className="badge badge-danger">付款失敗</span>}
                  </td>
                  <td>
                    {o.shipmentStatus === 'unshipped' && <span className="badge badge-warning">待出貨</span>}
                    {o.shipmentStatus === 'shipping' && <span className="badge badge-primary">配送中</span>}
                    {o.shipmentStatus === 'delivered' && <span className="badge badge-success">已送達</span>}
                    {o.shipmentStatus === 'returned' && <span className="badge badge-danger">已退貨</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
