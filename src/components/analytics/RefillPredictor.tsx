"use client";

import React from "react";
import { Calendar, Droplets } from "lucide-react";

interface RefillData {
  isEstimated: boolean;
  dailyUsageKg?: string;
  daysRemaining?: number;
  refillDate?: Date;
  prediction?: string;
}

export function RefillPredictor({ data }: { data: RefillData }) {
  if (data.isEstimated) {
    return (
      <div className="refill-predictor" style={{ borderStyle: 'dashed', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic', lineHeight: '1.5' }}>{data.prediction}</p>
      </div>
    );
  }

  const isCritical = (data.daysRemaining || 0) < 5;

  return (
    <div className={`refill-predictor ${isCritical ? 'critical' : 'safe'}`}>
      <div className="justify-between" style={{ marginBottom: '24px', alignItems: 'flex-start' }}>
        <div className={`refill-icon-box ${isCritical ? 'critical' : 'safe'}`}>
          <Droplets size={20} />
        </div>
        <div className="flex-col" style={{ alignItems: 'flex-end', gap: '2px' }}>
          <span className="section-label" style={{ marginBottom: 0, fontSize: '9px', opacity: 0.6 }}>Dự báo Refill AI</span>
          <div className={`refill-days font-display-nexus ${isCritical ? 'critical' : 'safe'}`}>
            {data.daysRemaining} Ngày
          </div>
        </div>
      </div>

      <div className="flex-col" style={{ gap: '10px' }}>
        <div className="refill-info-row">
          <Calendar size={14} style={{ opacity: 0.5 }} />
          <span>
            Hết dự kiến: <strong style={{ color: '#0f172a' }}>
              {data.refillDate ? new Date(data.refillDate).toLocaleDateString("vi-VN") : "N/A"}
            </strong>
          </span>
        </div>
        <div className="refill-info-row" style={{ marginTop: 0 }}>
          <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#cbd5e1', marginLeft: '5px' }} />
          <span>
            Mức tiêu thụ: <strong style={{ color: '#0f172a' }}>{data.dailyUsageKg}kg / ngày</strong>
          </span>
        </div>
      </div>

      {isCritical && (
        <button className="btn-primary" style={{ width: '100%', marginTop: '24px', background: '#e11d48', borderRadius: '14px', fontSize: '12px' }}>
          MUA GẠO NGAY
        </button>
      )}
    </div>
  );
}
