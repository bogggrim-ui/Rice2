"use client";

import type { ReactNode } from "react";
import { useEffect, useState, useRef } from "react";
import { Bell, BellOff, Clock, Package, Truck, CheckCircle2, ChevronRight, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { advanceFulfillmentOrderAction } from "@/app/actions/orders";
import "../pos.css";

export type FulfillmentBoardOrder = {
  orderDbId: string;
  id: string;
  status: "PAID" | "PROCESSING" | "SHIPPING" | "DELIVERED";
  items: string;
  time: string;
  total: number;
};

const KANBAN_COLUMNS: {
  id: FulfillmentBoardOrder["status"];
  title: string;
  icon: ReactNode;
  color: string;
}[] = [
  { id: "PAID", title: "Đã thanh toán", icon: <AlertCircle size={18} color="#f59e0b" />, color: "#fef3c7" },
  { id: "PROCESSING", title: "Đang soạn", icon: <Package size={18} color="#3b82f6" />, color: "#dbeafe" },
  { id: "SHIPPING", title: "Đang giao", icon: <Truck size={18} color="#8b5cf6" />, color: "#ede9fe" },
  { id: "DELIVERED", title: "Đã giao", icon: <CheckCircle2 size={18} color="#22c55e" />, color: "#dcfce3" },
];

export default function FulfillmentBoardClient({
  initialOrders,
}: {
  initialOrders: FulfillmentBoardOrder[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  useEffect(() => {
    audioRef.current = new Audio("/sounds/ping.mp3");
  }, []);

  const advance = async (orderDbId: string) => {
    setPendingId(orderDbId);
    try {
      const res = await advanceFulfillmentOrderAction(orderDbId);
      if (res && "error" in res && res.error) {
        alert(String(res.error));
        return;
      }
      router.refresh();
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div style={{ padding: "24px", background: "#f8fafc", minHeight: "calc(100vh - 80px)" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <div>
          <h1
            className="font-display-nexus"
            style={{
              fontSize: "28px",
              color: "#0f172a",
              fontWeight: "800",
              letterSpacing: "-0.5px",
            }}
          >
            Fulfillment Board
          </h1>
          <p style={{ color: "#64748b", fontSize: "15px" }}>
            Luồng đơn theo trạng thái trong cơ sở dữ liệu
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAudioEnabled(!audioEnabled)}
          className={`btn-secondary ${audioEnabled ? "active" : ""}`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: audioEnabled ? "#f0fdf4" : "white",
            borderColor: audioEnabled ? "#bbf7d0" : "#e2e8f0",
            color: audioEnabled ? "#166534" : "#64748b",
          }}
        >
          {audioEnabled ? <Bell size={18} /> : <BellOff size={18} />}
          {audioEnabled ? "Đã bật chuông báo" : "Bật thông báo âm thanh"}
        </button>
      </div>

      <div className="kanban-board">
        {KANBAN_COLUMNS.map((col) => (
          <div key={col.id} className="kanban-column">
            <div className="kanban-column-header">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ padding: "6px", background: col.color, borderRadius: "8px" }}>
                  {col.icon}
                </div>
                <span>{col.title}</span>
              </div>
              <span className="kanban-badge">{orders.filter((o) => o.status === col.id).length}</span>
            </div>

            <div className="kanban-column-content">
              {orders
                .filter((o) => o.status === col.id)
                .map((order) => (
                  <div key={order.orderDbId} className="kanban-card">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "12px",
                      }}
                    >
                      <span style={{ fontWeight: "800", color: "#0f172a", fontSize: "15px" }}>
                        {order.id}
                      </span>
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#64748b",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Clock size={12} /> {order.time}
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: "13px",
                        color: "#475569",
                        marginBottom: "16px",
                        lineHeight: "1.5",
                      }}
                    >
                      {order.items}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderTop: "1px solid #f1f5f9",
                        paddingTop: "12px",
                      }}
                    >
                      <span style={{ fontWeight: "800", color: "#14532d", fontSize: "14px" }}>
                        {order.total.toLocaleString()}đ
                      </span>

                      {col.id === "PAID" && (
                        <button
                          type="button"
                          disabled={pendingId === order.orderDbId}
                          onClick={() => void advance(order.orderDbId)}
                          style={{
                            background: "#f1f5f9",
                            border: "none",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#0f172a",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          Soạn hàng <ChevronRight size={14} />
                        </button>
                      )}
                      {col.id === "PROCESSING" && (
                        <button
                          type="button"
                          disabled={pendingId === order.orderDbId}
                          onClick={() => void advance(order.orderDbId)}
                          style={{
                            background: "#f0fdf4",
                            border: "1px solid #bbf7d0",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#166534",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          Giao hàng <Truck size={14} />
                        </button>
                      )}
                      {col.id === "SHIPPING" && (
                        <button
                          type="button"
                          disabled={pendingId === order.orderDbId}
                          onClick={() => void advance(order.orderDbId)}
                          style={{
                            background: "#ede9fe",
                            border: "1px solid #ddd6fe",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#5b21b6",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          Đã giao <CheckCircle2 size={14} />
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
