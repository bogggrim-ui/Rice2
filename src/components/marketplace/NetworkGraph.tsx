"use client";

import { useMemo } from "react";
import { User, Users, ChevronRight } from "lucide-react";

interface NetworkNode {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  createdAt: Date;
  downlines?: NetworkNode[];
}

export function NetworkGraph({ data, rootName }: { data: NetworkNode[], rootName: string }) {
  return (
    <div className="network-graph-viewport overflow-x-auto p-4 lg:p-12 bg-slate-50 dark:bg-slate-950 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 min-h-[600px]">
      <div className="flex flex-col items-center">
        {/* Root Node */}
        <div className="root-node mb-20 relative">
          <div className="bg-blue-600 text-white p-6 rounded-3xl shadow-xl shadow-blue-500/20 flex items-center gap-4 border-4 border-white dark:border-slate-900">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <User size={24} />
            </div>
            <div>
              <h4 className="font-black text-lg leading-none mb-1">{rootName}</h4>
              <span className="text-[10px] uppercase font-bold opacity-60">Bạn (Tuyến trên)</span>
            </div>
          </div>
          {data.length > 0 && <div className="connection-line-main"></div>}
        </div>

        {/* F1 Level */}
        <div className="flex gap-12 items-start justify-center relative">
          {data.map((f1, i) => (
            <div key={f1.id} className="f1-branch flex flex-col items-center relative">
              {/* Node Card */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm w-56 group hover:border-blue-500 transition-all cursor-default">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg flex items-center justify-center font-bold text-xs">F1</div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-sm truncate">{f1.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{f1.email}</p>
                  </div>
                </div>
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight text-slate-400">
                  <span>{f1.downlines?.length || 0} Nhánh dưới</span>
                  <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* F2 Connections */}
              {f1.downlines && f1.downlines.length > 0 && (
                <>
                  <div className="v-line h-12 w-0.5 bg-slate-200 dark:bg-slate-800"></div>
                  <div className="flex gap-4 mt-2">
                    {f1.downlines.map(f2 => (
                      <div key={f2.id} className="f2-node bg-slate-100 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 w-32">
                        <div className="flex justify-between items-start mb-1">
                           <span className="text-[9px] bg-purple-500 text-white px-1.5 py-0.5 rounded-md font-bold">F2</span>
                           <Users size={10} className="text-slate-400" />
                        </div>
                        <p className="text-[11px] font-bold truncate">{f2.name}</p>
                        <p className="text-[9px] text-slate-500">{f2.role}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .network-graph-viewport {
          position: relative;
          background-image: radial-gradient(circle, var(--color-border) 1px, transparent 1px);
          background-size: 30px 30px;
        }
        .connection-line-main {
          position: absolute;
          bottom: -80px;
          left: 50%;
          width: 2px;
          height: 80px;
          background: linear-gradient(to bottom, var(--color-accent), var(--color-border));
        }
        .f1-branch:not(:first-child):not(:last-child)::before {
          content: '';
          position: absolute;
          top: -40px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--color-border);
        }
        .f1-branch {
          padding-top: 40px;
        }
        /* Connectors for F1 level */
        .f1-branch::after {
          content: "";
          position: absolute;
          top: 0;
          left: 50%;
          width: 2px;
          height: 40px;
          background: var(--color-border);
          transform: translateX(-50%);
        }
      `}</style>
    </div>
  );
}
