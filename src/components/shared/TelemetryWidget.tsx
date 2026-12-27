import React from 'react';

interface TelemetryWidgetProps {
  temperature?: string;
  weatherCondition?: string;
  aqi?: number;
  aqiStatus?: string;
  activeNodes?: number;
  className?: string;
}

export const TelemetryWidget: React.FC<TelemetryWidgetProps> = ({
  temperature = '24°C',
  weatherCondition = 'Sunny • Low Humidity',
  aqi = 38,
  aqiStatus = 'Optimal Ambient',
  activeNodes = 3200,
  className = '',
}) => {
  return (
    <div className={`w-full rounded-xl bg-white/5 backdrop-blur-md p-space-md flex flex-col gap-space-sm border border-white/10 text-white shadow-inner ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-space-xs border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-brand-cyan text-[20px]">sensors</span>
          <span className="font-label-md text-label-md text-white font-semibold">Campus Node Telemetry</span>
        </div>
        <span className="font-label-sm text-label-sm text-emerald-400 flex items-center gap-1 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          Simulated
        </span>
      </div>

      {/* 2-Column Metrics */}
      <div className="grid grid-cols-2 gap-space-sm pt-space-xs">
        <div className="flex flex-col bg-white/5 p-2.5 rounded-lg border border-white/5">
          <span className="font-body-sm text-body-sm text-slate-400">Microclimate</span>
          <span className="font-headline-sm text-headline-sm text-white font-bold flex items-center gap-1 mt-0.5">
            {temperature}
            <span className="material-symbols-outlined text-amber-300 text-[18px]">wb_sunny</span>
          </span>
          <span className="font-label-sm text-label-sm text-slate-300 mt-1">{weatherCondition}</span>
        </div>

        <div className="flex flex-col bg-white/5 p-2.5 rounded-lg border border-white/5">
          <span className="font-body-sm text-body-sm text-slate-400">Air Quality Index</span>
          <span className="font-headline-sm text-headline-sm text-emerald-400 font-bold mt-0.5">
            {aqi} AQI
          </span>
          <span className="font-label-sm text-label-sm text-emerald-400 mt-1">{aqiStatus}</span>
        </div>
      </div>

      {/* Active Mesh Bar */}
      <div className="flex items-center justify-between p-2 rounded-lg bg-brand-blue/20 border border-brand-blue/30 mt-space-xs">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-brand-cyan text-[18px]">hub</span>
          <span className="font-label-sm text-label-sm text-slate-200">Active Spatial Mesh</span>
        </div>
        <span className="font-label-sm text-label-sm font-semibold text-white">
          {activeNodes.toLocaleString()} Nodes Online
        </span>
      </div>
    </div>
  );
};
