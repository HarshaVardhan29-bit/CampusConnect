import React, { useState } from 'react';

interface SpatialMapPreviewProps {
  onSearch?: (query: string) => void;
  className?: string;
}

export const SpatialMapPreview: React.FC<SpatialMapPreviewProps> = ({
  onSearch,
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLayer, setActiveLayer] = useState<'indoor' | 'density' | 'routes'>('indoor');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery);
  };

  return (
    <div className={`rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-sm border-b border-outline-variant/20">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
            Interactive Campus Spatial Preview
          </h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Locate lectures, study pods, and active maintenance zones
          </p>
        </div>
        <span className="font-label-sm text-label-sm px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] font-semibold self-start sm:self-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Simulated map
        </span>
      </div>

      {/* Spatial Search Bar */}
      <form onSubmit={handleSubmit} className="relative w-full my-space-sm">
        <span className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-[20px] pointer-events-none">
          search
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search building, room number or facility (e.g., 'Gates Hall', 'Room B-204')..."
          className="w-full pl-10 pr-24 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 border border-transparent focus:border-outline-variant/40"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1.5 px-3 py-1 bg-brand-blue hover:bg-[#2557D6] text-white rounded-md font-label-sm text-label-sm font-semibold transition-colors"
        >
          Find
        </button>
      </form>

      {/* Styled Vector GIS Canvas */}
      <div className="relative w-full h-80 rounded-xl bg-[#0c1424] overflow-hidden p-space-md flex flex-col justify-between shadow-inner">
        {/* Background Grid & Spatial Graphic */}
        <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="preview-campus-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#22D3EE" strokeWidth="0.5" strokeOpacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#preview-campus-grid)" />
          {/* Spatial paths */}
          <path d="M 50 200 L 220 180 L 380 220 L 580 140 L 750 240" fill="none" stroke="#356DF3" strokeWidth="3" strokeDasharray="6,4" opacity="0.8" />
          <path d="M 220 180 L 260 60 L 440 80 L 380 220" fill="none" stroke="#22D3EE" strokeWidth="2" opacity="0.6" />
          {/* Waypoint beacons */}
          <circle cx="220" cy="180" r="6" fill="#22D3EE" />
          <circle cx="380" cy="220" r="6" fill="#356DF3" />
          <circle cx="580" cy="140" r="6" fill="#10B981" />
        </svg>

        {/* Top Status Bar inside canvas */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-black/60 backdrop-blur-md text-white font-label-sm text-label-sm border border-white/10">
            <span className="material-symbols-outlined text-brand-cyan text-[16px]">layers</span>
            <span>
              {activeLayer === 'indoor' && 'Layer: Indoor Sensor Overlay (Level 2)'}
              {activeLayer === 'density' && 'Layer: Occupancy Density Heatmap'}
              {activeLayer === 'routes' && 'Layer: Accessible Shuttle & Waypoints'}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md p-1 rounded-md border border-white/10 text-white">
            <button
              onClick={() => setActiveLayer('indoor')}
              className={`px-2 py-0.5 rounded text-xs font-label-sm transition-colors ${
                activeLayer === 'indoor' ? 'bg-brand-blue text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Sensors
            </button>
            <button
              onClick={() => setActiveLayer('density')}
              className={`px-2 py-0.5 rounded text-xs font-label-sm transition-colors ${
                activeLayer === 'density' ? 'bg-brand-blue text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Density
            </button>
            <button
              onClick={() => setActiveLayer('routes')}
              className={`px-2 py-0.5 rounded text-xs font-label-sm transition-colors ${
                activeLayer === 'routes' ? 'bg-brand-blue text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Routes
            </button>
          </div>
        </div>

        {/* Floating Building Waypoints inside Canvas */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2 pointer-events-auto">
          <div className="p-2 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-white flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm font-semibold text-brand-cyan">Gates Hall (AI Lab)</span>
              <span className="text-xs text-slate-300">Zone B-12 • Level 3</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          </div>

          <div className="p-2 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-white flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm font-semibold text-brand-blue">Central Library</span>
              <span className="text-xs text-slate-300">Zone A-04 • 92% Dense</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          </div>

          <div className="p-2 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-white flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm font-semibold text-emerald-400">Innovation Pavilion</span>
              <span className="text-xs text-slate-300">Zone C-01 • Cleanroom</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
        </div>
      </div>
    </div>
  );
};
