import React from "react";

export default function AdminLoading() {
  return (
    <div className="space-y-12 animate-pulse p-8">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row justify-between gap-6">
        <div className="space-y-4">
          <div className="h-12 w-96 bg-white/5 rounded-2xl" />
          <div className="h-4 w-64 bg-white/5 rounded-full" />
        </div>
        <div className="h-14 w-48 bg-accent/20 rounded-2xl" />
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-44 bg-bg-secondary/40 backdrop-blur-xl rounded-[2.5rem] border border-white/5 p-8 flex flex-col justify-between">
            <div className="w-12 h-12 bg-white/5 rounded-2xl" />
            <div className="space-y-2">
              <div className="h-3 w-16 bg-white/5 rounded-full" />
              <div className="h-8 w-32 bg-white/5 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      {/* Content Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 h-[500px] bg-bg-secondary/40 rounded-[2.5rem] border border-white/5" />
        <div className="lg:col-span-4 space-y-8">
          <div className="h-64 bg-accent/10 rounded-[2.5rem] border border-accent/10" />
          <div className="h-32 bg-bg-secondary/40 rounded-[2rem] border border-white/5" />
        </div>
      </div>
    </div>
  );
}
