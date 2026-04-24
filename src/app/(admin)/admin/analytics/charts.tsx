"use client";

import React from "react";

interface ChartProps {
  data: any[];
  title: string;
  type: "line" | "bar" | "donut";
  color?: string;
}

export function AnalyticsChart({ data, title, type, color = "#10b981" }: ChartProps) {
  if (!data || data.length === 0) return <div className="h-[300px] flex items-center justify-center text-slate-400">Không có dữ liệu</div>;

  return (
    <div className="analytics-card">
      <h3 className="card-title">{title}</h3>
      <div className="chart-container">
        {type === "line" && <LineChart data={data} color={color} />}
        {type === "bar" && <BarChart data={data} color={color} />}
        {type === "donut" && <DonutChart data={data} />}
      </div>
    </div>
  );
}

function LineChart({ data, color }: { data: any[]; color: string }) {
  const max = Math.max(...data.map(d => d.value)) * 1.2;
  const padding = 40;
  const width = 500;
  const height = 250;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
    const y = height - (d.value / max) * (height - padding * 2) - padding;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
      <polyline
        points={points}
        className="line-path"
        style={{ stroke: color }}
      />
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
        const y = height - (d.value / max) * (height - padding * 2) - padding;
        return (
          <g key={i} className="group">
            <circle cx={x} cy={y} r="4" fill="white" stroke={color} strokeWidth="2" />
            <title>{`${d.date}: ${d.value.toLocaleString()}đ`}</title>
          </g>
        );
      })}
    </svg>
  );
}

function BarChart({ data, color }: { data: any[]; color: string }) {
  const max = Math.max(...data.map(d => d.revenue || d.value)) * 1.1;
  const height = 250;
  const barWidth = 40;
  const gap = 20;

  return (
    <div className="flex items-end gap-2 h-full overflow-x-auto pb-4">
      {data.slice(0, 10).map((d, i) => {
        const val = d.revenue || d.value;
        const h = (val / max) * (height - 50);
        return (
          <div key={i} className="flex flex-col items-center gap-2 group min-w-[60px]">
            <div 
              className="w-full rounded-t-lg transition-all hover:opacity-80"
              style={{ height: `${h}px`, backgroundColor: color, width: '30px' }}
            >
              <div className="invisible group-hover:visible absolute -top-8 bg-slate-800 text-white text-[10px] p-1 rounded">
                {val.toLocaleString()}
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-500 rotate-45 origin-left truncate max-w-[50px]">
              {d.name || d.categoryName || d.date}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function DonutChart({ data }: { data: any[] }) {
  const total = data.reduce((s, d) => s + d.revenue, 0);
  let cumulativePercent = 0;
  const colors = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  return (
    <div className="flex items-center gap-8 h-full">
      <svg viewBox="0 0 100 100" className="w-48 h-48">
        {data.map((d, i) => {
          const percent = d.revenue / total;
          const startX = Math.cos(2 * Math.PI * cumulativePercent);
          const startY = Math.sin(2 * Math.PI * cumulativePercent);
          cumulativePercent += percent;
          const endX = Math.cos(2 * Math.PI * cumulativePercent);
          const endY = Math.sin(2 * Math.PI * cumulativePercent);
          
          const largeArcFlag = percent > 0.5 ? 1 : 0;
          const pathData = [
            `M 50 50`,
            `L ${50 + 40 * startX} ${50 + 40 * startY}`,
            `A 40 40 0 ${largeArcFlag} 1 ${50 + 40 * endX} ${50 + 40 * endY}`,
            `Z`
          ].join(" ");

          return <path key={i} d={pathData} fill={colors[i % colors.length]} stroke="white" strokeWidth="1" />;
        })}
        <circle cx="50" cy="50" r="25" fill="white" />
      </svg>
      <div className="flex flex-col gap-2">
        {data.slice(0, 5).map((d, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
            <span className="text-xs font-bold text-slate-600">{d.categoryName}: {d.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
