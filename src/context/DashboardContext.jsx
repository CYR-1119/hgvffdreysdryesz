import React, { createContext, useState, useEffect, useContext } from 'react';

const DashboardContext = createContext();

// Mock products list for order generation
const mockProducts = [
  { name: 'iPhone 15 Pro 256GB', price: 36900 },
  { name: 'Sony WH-1000XM5 無線降噪耳機', price: 9900 },
  { name: 'M3 MacBook Air 13吋', price: 32900 },
  { name: 'ROG Strix 機械式電競鍵盤', price: 4290 },
  { name: 'Dyson Supersonic 吹風機', price: 14600 },
  { name: 'Switch OLED 遊戲主機', price: 10480 },
  { name: 'AirPods Pro 2', price: 7490 },
  { name: 'iPad Pro 11吋 M2', price: 27900 },
  { name: '米家掃拖機器人 S10', price: 7995 },
  { name: '精品精品精品手寫鋼筆', price: 1500 },
  { name: '極簡精焙咖啡豆 (1kg)', price: 880 },
  { name: '智能降溫保溫杯', price: 1200 }
];

const mockNames = [
  '陳志明', '林雅婷', '張家豪', '李淑芬', '王俊傑', 
  '黃美玲', '劉冠宇', '蔡佳穎', '吳健宏', '鄭詩婷',
  '謝承翰', '郭怡君', '曾冠廷', '洪佳蓉', '邱志強',
  '廖美惠', '沈家欣', '余俊賢', '趙婉婷', '潘建宇'
];

const shippingMethods = ['黑貓宅急便', '7-11 超商取貨', '全家超商取貨', '中華郵政'];

// Helper to generate 50 mock orders
const generateMockOrders = () => {
  const list = [];
  const startTimestamp = new Date('2026-05-01T08:00:00').getTime();
  const endTimestamp = new Date('2026-05-22T10:00:00').getTime();
  const timeStep = (endTimestamp - startTimestamp) / 50;

  for (let i = 0; i < 52; i++) {
    const orderId = `ORD-${10000 + i}`;
    const name = mockNames[i % mockNames.length];
    const email = `user${1000 + i}@gmail.com`;
    const phone = `09${Math.floor(10000000 + Math.random() * 90000000)}`;
    
    // Determine random date with progressive time
    const orderTime = new Date(startTimestamp + (i * timeStep) + (Math.random() * timeStep * 0.5));
    const dateStr = orderTime.toISOString().replace('T', ' ').substring(0, 16);
    
    // Choose 1-3 random products
    const itemsCount = Math.floor(Math.random() * 3) + 1;
    const items = [];
    let amount = 0;
    
    for (let j = 0; j < itemsCount; j++) {
      const prod = mockProducts[(i + j * 3) % mockProducts.length];
      const quantity = Math.floor(Math.random() * 2) + 1;
      items.push({
        name: prod.name,
        price: prod.price,
        quantity: quantity
      });
      amount += prod.price * quantity;
    }

    // Determine states (older orders are more likely to be paid & delivered)
    let paymentStatus = 'paid';
    let shipmentStatus = 'delivered';
    
    if (i > 45) {
      paymentStatus = Math.random() > 0.4 ? 'pending' : (Math.random() > 0.5 ? 'paid' : 'failed');
      shipmentStatus = 'unshipped';
    } else if (i > 38) {
      paymentStatus = 'paid';
      shipmentStatus = Math.random() > 0.5 ? 'shipping' : 'unshipped';
    } else if (i > 34) {
      paymentStatus = Math.random() > 0.8 ? 'pending' : 'paid';
      shipmentStatus = 'delivered';
    } else if (i === 15 || i === 27) {
      paymentStatus = 'paid';
      shipmentStatus = 'returned';
    }

    const shippingMethod = shippingMethods[i % shippingMethods.length];
    const trackingNumber = shipmentStatus === 'delivered' || shipmentStatus === 'shipping' 
      ? `TW${Math.floor(100000000 + Math.random() * 900000000)}` 
      : '';

    list.push({
      id: orderId,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      date: dateStr,
      items: items,
      amount: amount,
      paymentStatus: paymentStatus,
      shipmentStatus: shipmentStatus,
      shippingMethod: shippingMethod,
      trackingNumber: trackingNumber
    });
  }

  // Reverse list to show newest orders first
  return list.reverse();
};

export const DashboardProvider = ({ children }) => {
  const [orders, setOrders] = useState(() => {
    const cached = localStorage.getItem('cybershop_orders');
    return cached ? JSON.parse(cached) : generateMockOrders();
  });
  
  const [currentTab, setCurrentTab] = useState('overview');
  const [theme, setTheme] = useState(() => {
    const cached = localStorage.getItem('cybershop_theme');
    return cached || 'dark';
  });

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [notifications, setNotifications] = useState([
    { id: 1, text: '有 3 筆待出貨訂單已接近延遲出貨期限', type: 'warning', read: false },
    { id: 2, text: '今日營收已突破 10 萬新台幣！', type: 'success', read: false },
    { id: 3, text: '顧客 陳志明 對訂單 ORD-10051 提出了退貨申請', type: 'info', read: false }
  ]);

  useEffect(() => {
    localStorage.setItem('cybershop_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('cybershop_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const triggerToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    triggerToast(`已切換至${theme === 'light' ? '深色' : '淺色'}主題`, 'info');
  };

  // Update order payment status
  const updatePaymentStatus = (orderId, newStatus) => {
    setOrders(prevOrders => 
      prevOrders.map(order => 
        order.id === orderId ? { ...order, paymentStatus: newStatus } : order
      )
    );
    const statusMap = { paid: '已付款', pending: '待付款', failed: '付款失敗' };
    triggerToast(`訂單 ${orderId} 付款狀態已變更為【${statusMap[newStatus]}】`, 'success');
  };

  // Update order shipment status
  const updateShipmentStatus = (orderId, newStatus, shippingMethod = null, trackingNumber = null) => {
    setOrders(prevOrders => 
      prevOrders.map(order => {
        if (order.id === orderId) {
          const updated = { ...order, shipmentStatus: newStatus };
          if (shippingMethod) updated.shippingMethod = shippingMethod;
          if (trackingNumber !== null) updated.trackingNumber = trackingNumber;
          return updated;
        }
        return order;
      })
    );
    const statusMap = { unshipped: '待出貨', shipping: '出貨中/運送中', delivered: '已送達', returned: '已退貨' };
    triggerToast(`訂單 ${orderId} 物流狀態已更新為【${statusMap[newStatus]}】`, 'success');
  };

  // Simulate receiving a new real-time order
  const simulateNewOrder = () => {
    const randomProduct = mockProducts[Math.floor(Math.random() * mockProducts.length)];
    const randomName = mockNames[Math.floor(Math.random() * mockNames.length)];
    const randomShipping = shippingMethods[Math.floor(Math.random() * shippingMethods.length)];
    const nextNum = 10000 + orders.length;
    const newOrderId = `ORD-${nextNum}`;
    const qty = Math.floor(Math.random() * 2) + 1;
    
    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 16);

    const newOrder = {
      id: newOrderId,
      customerName: randomName,
      customerEmail: `user${nextNum}@gmail.com`,
      customerPhone: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
      date: dateStr,
      items: [{ name: randomProduct.name, price: randomProduct.price, quantity: qty }],
      amount: randomProduct.price * qty,
      paymentStatus: 'pending',
      shipmentStatus: 'unshipped',
      shippingMethod: randomShipping,
      trackingNumber: ''
    };

    setOrders(prev => [newOrder, ...prev]);
    setNotifications(prev => [
      { id: Date.now(), text: `收到來自 ${randomName} 的新訂單 (${newOrderId})`, type: 'info', read: false },
      ...prev
    ]);
    triggerToast(`收到新訂單 ${newOrderId}！`, 'info');
  };

  // Mark all notifications as read
  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <DashboardContext.Provider value={{
      orders,
      currentTab,
      setCurrentTab,
      theme,
      toggleTheme,
      toast,
      triggerToast,
      notifications,
      markNotificationsAsRead,
      updatePaymentStatus,
      updateShipmentStatus,
      simulateNewOrder
    }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
