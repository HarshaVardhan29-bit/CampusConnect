import { useState } from 'react';
import { buildings, type Building } from '../../campus/catalog';
import { Icon } from './Workspace';

export default function CampusMap({ selected, select, density = false }: {
  selected: Building; select: (b: Building) => void; density?: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  const w = 740 / zoom, h = 492 / zoom;
  const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
  const view = [clamp(selected.x - w/2, 740-w), clamp(selected.z - h/2, 492-h), w, h].join(' ');
  return <div className="map">
    <svg viewBox={view} aria-label="Illustrated campus map. Select a building." role="group">
      <defs>
        <pattern id="campusgrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#334967" strokeWidth=".8"/></pattern>
        <linearGradient id="lawn" x2=".8" y2="1"><stop stopColor="#17394a"/><stop offset="1" stopColor="#16313d"/></linearGradient>
        <linearGradient id="roof" x2="1" y2="1"><stop stopColor="#59799c"/><stop offset="1" stopColor="#2f4b71"/></linearGradient>
      </defs>
      <rect width="740" height="492" fill="url(#campusgrid)"/>
      <g transform="rotate(-3 370 246)">
        {buildings.map(b => <rect key={b.code} x={b.x-99} y={b.z-82} width="198" height="164" rx="24" stroke="#22505b" fill="url(#lawn)"/>)}
        <path d="M-10 259H765 M254 -30V545 M482 -30V545 M-50 29H790 M-50 478H770" stroke="#314662" strokeWidth="24"/>
        <path d="M-10 259H765 M254 -30V545 M482 -30V545 M-50 29H790 M-50 478H770" stroke="#7185a4" strokeWidth="1.5" strokeDasharray="10 9"/>
        <circle cx="367" cy="259" r="38" fill="#14263c" stroke="#394e69" strokeWidth="16"/>
        <circle cx="367" cy="259" r="20" fill="#1c526b" stroke="#397a96" strokeWidth="2"/>
        <circle cx="367" cy="259" r="9" fill="#5496aa"/>
        {buildings.map(b => <g key={b.code} transform={`translate(${b.x} ${b.z})`}>
          <path d={`M0 0V${259-b.z}`} stroke="#54717d" strokeWidth="8" fill="none"/>
          {Array.from({length:14},(_,i) => <g key={i} transform={`translate(${(i%2?1:-1)*(86+i%4)} ${-63+Math.floor(i/2)*21})`}>
            <circle r="8" fill="#0b2331"/><circle cy="-3" r={6+i%3} fill={i%3?'#1b605e':'#28726c'}/><circle cx="-2" cy="-6" r="3" fill="#37847c"/>
          </g>)}
        </g>)}
        {buildings.map(b => {
          const active = b.code === selected.code;
          const color = density ? (b.occupancy > 80 ? '#cf844d' : b.occupancy > 50 ? '#227da8' : '#148575') : active ? '#356df3' : 'url(#roof)';
          return <g key={b.code} role="button" aria-label={b.name} aria-pressed={active} tabIndex={0} className="cursor-pointer hover:brightness-125"
            onClick={() => select(b)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();select(b);} }}
            transform={`translate(${b.x} ${b.z})`}>
            {active && <rect x={-b.width/2-8} y={-b.depth/2-12} width={b.width+16} height={b.depth+20} fill="#356df342" stroke="#56e5ff" strokeDasharray="5 4" rx="10"/>}
            <rect x={-b.width/2} y={-b.depth/2} width={b.width} height={b.depth} rx="4" fill="#09192f" stroke="#587797"/>
            <rect x={-b.width/2} y={-b.depth/2-8} width={b.width} height={b.depth} rx="4" fill={color} stroke={active?'#7ddfff':'#809dbb'} strokeWidth="2"/>
            {[-1,1].map(sign => <rect key={sign} x={sign*(b.width/2-15)-8} y={-b.depth/2+2} width="16" height={b.depth-22} fill="#9dceff26" stroke="#d5edff44"/>)}
            <rect x="-30" y="-30" width="60" height="40" fill="#12284077" stroke="#c3d7f055" rx="3"/>
            <text textAnchor="middle" y="-4" fontSize="16" fill="white" fontWeight="700">{density ? b.occupancy+'%' : b.code}</text>
          </g>;
        })}
      </g>
      {buildings.map(b => <g key={b.code} pointerEvents="none" transform={`translate(${b.x+(b.z-246)*.052} ${b.z+51-(b.x-370)*.052})`}>
        <rect x="-87" y="-16" rx="8" width="174" height="33" fill={selected===b?'#e3f6ff':'#0b192d'} stroke="#6283a5"/>
        <text textAnchor="middle" y="6" fontSize="17" fontWeight="600" fill={selected===b?'#142a51':'#f0f6ff'}>{b.short}</text>
      </g>)}
    </svg>
    <div className="mapfooter">
      <span className="flex items-center gap-2"><Icon>north</Icon> N · {density ? 'Simulated occupancy' : 'Campus plan'} · {selected.short}</span>
      <div className="flex items-center gap-3">
        <button aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom(zoom - .5)}><Icon>remove</Icon></button>
        <button aria-label="Reset map zoom" onClick={() => setZoom(1)}>{zoom * 100}%</button>
        <button aria-label="Zoom in" disabled={zoom === 2} onClick={() => setZoom(zoom + .5)}><Icon>add</Icon></button>
      </div>
    </div>
  </div>;
}
