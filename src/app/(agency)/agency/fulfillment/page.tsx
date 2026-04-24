"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, BellOff, Clock, Package, Truck, CheckCircle2, ChevronRight, AlertCircle } from "lucide-react";
import "../pos.css";

// Mock orders for Kanban
const MOCK_ORDERS = [
  { id: "ORD-9901", status: "PENDING", items: "2x Gạo ST25, 1x Nếp Nương", time: "10 phút trước", total: 425000, new: true },
  { id: "ORD-9902", status: "PROCESSING", items: "1x Gạo Lứt Đỏ", time: "30 phút trước", total: 45000, new: false },
  { id: "ORD-9889", status: "READY", items: "5x Gạo Séng Cù", time: "1 giờ trước", total: 275000, new: false },
  { id: "ORD-9850", status: "SHIPPING", items: "10x Tám Xoan", time: "2 giờ trước", total: 1200000, new: false },
];

const KANBAN_COLUMNS = [
  { id: "PENDING", title: "Đơn Mới", icon: <AlertCircle size={18} color="#f59e0b" />, color: "#fef3c7" },
  { id: "PROCESSING", title: "Đang Soạn", icon: <Package size={18} color="#3b82f6" />, color: "#dbeafe" },
  { id: "READY", title: "Chờ Lấy Hàng", icon: <CheckCircle2 size={18} color="#22c55e" />, color: "#dcfce3" },
  { id: "SHIPPING", title: "Đang Giao", icon: <Truck size={18} color="#8b5cf6" />, color: "#ede9fe" },
];

export default function AgencyFulfillment() {
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element for notifications
    audioRef.current = new Audio("/sounds/ping.mp3"); // Ensure this file exists in public/sounds/ or replace with beep
  }, []);

  // Simulate new order arriving every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
       const newOrder = {
          id: `ORD-${Math.floor(Math.random() * 10000)}`,
          status: "PENDING",
          items: "1x Gạo ST25",
          time: "Vừa xong",
          total: 180000,
          new: true
       };
       setOrders(prev => [newOrder, ...prev]);
       
       if (audioEnabled && audioRef.current) {
          audioRef.current.play().catch(e => console.log("Audio play blocked by browser"));
       }
    }, 30000);
    return () => clearInterval(interval);
  }, [audioEnabled]);

  const moveOrder = (id: string, newStatus: string) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus, new: false } : o));
  };

  const clearNewStatus = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, new: false } : o));
  };

  return (
    <div style={{ padding: '24px', background: '#f8fafc', minHeight: 'calc(100vh - 80px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
         <div>
            <h1 className="font-display-nexus" style={{ fontSize: '28px', color: '#0f172a', fontWeight: '800', letterSpacing: '-0.5px' }}>Fulfillment Board</h1>
            <p style={{ color: '#64748b', fontSize: '15px' }}>Quản lý luồng xử lý đơn hàng trực tuyến</p>
         </div>
         
         <button 
           onClick={() => setAudioEnabled(!audioEnabled)}
           className={`btn-secondary ${audioEnabled ? 'active' : ''}`}
           style={{ 
             display: 'flex', alignItems: 'center', gap: '8px', 
             background: audioEnabled ? '#f0fdf4' : 'white',
             borderColor: audioEnabled ? '#bbf7d0' : '#e2e8f0',
             color: audioEnabled ? '#166534' : '#64748b'
           }}
         >
            {audioEnabled ? <Bell size={18} /> : <BellOff size={18} />}
            {audioEnabled ? "Đã bật chuông báo" : "Bật thông báo âm thanh"}
         </button>
      </div>

      <div className="kanban-board">
         {KANBAN_COLUMNS.map(col => (
           <div key={col.id} className="kanban-column">
              <div className="kanban-column-header">
                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ padding: '6px', background: col.color, borderRadius: '8px' }}>
                       {col.icon}
                    </div>
                    <span>{col.title}</span>
                 </div>
                 <span className="kanban-badge">
                    {orders.filter(o => o.status === col.id).length}
                 </span>
              </div>
              
              <div className="kanban-column-content">
                 {orders.filter(o => o.status === col.id).map(order => (
                    <div 
                      key={order.id} 
                      className={`kanban-card ${order.new ? 'blinking' : ''}`}
                      onMouseEnter={() => order.new && clearNewStatus(order.id)}
                    >
                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                          <span style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px' }}>{order.id}</span>
                          <span style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                             <Clock size={12} /> {order.time}
                          </span>
                       </div>
                       <p style={{ fontSize: '13px', color: '#475569', marginBottom: '16px', lineHeight: '1.5' }}>
                          {order.items}
                       </p>
                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                          <span style={{ fontWeight: '800', color: '#14532d', fontSize: '14px' }}>{order.total.toLocaleString()}đ</span>
                          
                          {/* Quick action buttons based on column */}
                          {col.id === "PENDING" && (
                             <button onClick={() => moveOrder(order.id, "PROCESSING")} style={{ background: '#f1f5f9', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: '700', color: '#0f172a', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                Soạn hàng <ChevronRight size={14} />
                             </button>
                          )}
                          {col.id === "PROCESSING" && (
                             <button onClick={() => moveOrder(order.id, "READY")} style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: '700', color: '#166534', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                Hoàn tất <CheckCircle2 size={14} />
                             </button>
                          )}
                       </div>
                    </div>
                 ))}
              </div>
           </div>
         ))}
      </div>
    </div>
  );
}

export const runtime = 'edge';
