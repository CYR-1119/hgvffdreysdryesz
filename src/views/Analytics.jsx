import React, { useMemo } from 'react';
import { BarChart3, TrendingUp, DollarSign, ShoppingBag, Target } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import { BarChart, DonutChart, LineChart } from '../components/CustomChart';

export default function Analytics() {
  const { orders } = useDashboard();

  // 1. Calculate advanced statistics
  const stats = useMemo(() => {
    const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
    
    // Total Revenue
    const totalRev = paidOrders.reduce((sum, o) => sum + o.amount, 0);
    
    // Average Order Value (AOV - 客單價)
    const aov = paidOrders.length > 0 ? Math.round(totalRev / paidOrders.length) : 0;
    
    // Total items sold
    let itemsCount = 0;
    paidOrders.forEach(o => {
      o.items.forEach(item => {
        itemsCount += item.quantity;
      });
    });

    return {
      aov,
      totalItemsSold: itemsCount,
      conversionRate: '3.42%', // Simulating standard conversion
      growthRate: '+15.4%'
    };
  }, [orders]);

  // 2. Calculate Top Products (熱銷商品) dynamically by Scanning all orders
  const topProductsData = useMemo(() => {
    const productSales = {};

    orders.forEach(o => {
      // Only compile for paid/completed orders
      if (o.paymentStatus !== 'paid') return;
      
      o.items.forEach(item => {
        const subtotal = item.price * item.quantity;
        productSales[item.name] = (productSales[item.name] || 0) + subtotal;
      });
    });

    // Convert to array and sort by value desc
    const sorted = Object.entries(productSales)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Take top 5
    return sorted.slice(0, 5);
  }, [orders]);

  // 3. Calculate Shipping Channel popularity dynamically
  const shippingPopularity = useMemo(() => {
    const carrierCounts = {};
    orders.forEach(o => {
      carrierCounts[o.shippingMethod] = (carrierCounts[o.shippingMethod] || 0) + 1;
    });

    const colors = ['#6366f1', '#0ea5e9', '#8b5cf6', '#10b981'];

    return Object.entries(carrierCounts).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length]
    }));
  }, [orders]);

  // 4. Generate daily order count trends
  const dailyOrdersTrend = useMemo(() => {
    const datesMap = {};
    orders.forEach(o => {
      const datePart = o.date.substring(5, 10).replace('-', '/');
      datesMap[datePart] = (datesMap[datePart] || 0) + 1;
    });

    const sortedDates = Object.keys(datesMap).sort();
    return sortedDates.map(date => ({
      label: date,
      value: datesMap[date]
    })).slice(-10);
  }, [orders]);

  return (
    <div className="animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 4 Stats Cards */}
      <div className="dashboard-grid">
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', minHeight: '100px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>平均訂單金額 (客單價)</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>NT$ {stats.aov.toLocaleString()}</h4>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', minHeight: '100px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--border-radius-md)', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
            <ShoppingBag size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>累計已售商品數量</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{stats.totalItemsSold} 件</h4>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', minHeight: '100px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--border-radius-md)', backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--color-info)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
            <Target size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>電商平均轉換率</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{stats.conversionRate}</h4>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', minHeight: '100px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--border-radius-md)', backgroundColor: 'rgba(139, 92, 246, 0.1)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>季度營收成長率</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{stats.growthRate}</h4>
          </div>
        </div>
      </div>

      {/* Analytics Charts Area */}
      <div className="chart-grid">
        {/* Top Product Bar Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>銷售額排行前五名商品</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>熱銷商品的銷售累積總金額排行</p>
          </div>
          <div style={{ marginTop: '10px' }}>
            <BarChart data={topProductsData} />
          </div>
        </div>

        {/* Shipping popular channels donut */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>物流渠道喜好分析</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>顧客選擇各物流管道的訂單量佔比</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '220px' }}>
            <DonutChart data={shippingPopularity} />
          </div>
        </div>
      </div>

      {/* Daily orders frequency line chart */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>每日成交訂單量走勢</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>統計每日成立的訂單件數起伏，掌握熱門購買波段</p>
        </div>
        <div style={{ marginTop: '10px' }}>
          <LineChart data={dailyOrdersTrend} />
        </div>
      </div>

    </div>
  );
}
