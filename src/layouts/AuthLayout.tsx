import React from 'react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';

interface AuthLayoutProps {
  children: React.ReactNode;
  onBackToGateway?: () => void;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  onBackToGateway,
}) => {
  return (
    <div className="bg-surface font-body-md text-on-surface min-h-screen flex flex-col justify-between selection:bg-secondary-fixed selection:text-on-secondary-fixed">
      {/* Top Navbar */}
      <PublicNavbar onBackClick={onBackToGateway} />

      {/* Main Split Grid */}
      <main className="w-full flex-1 mt-16 bg-surface flex items-center justify-center p-4 sm:p-space-md lg:p-space-lg">
        <div className="w-full max-w-[1560px] grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch my-auto">
          {/* Left Column (5 Cols) - Auth Form Container */}
          <section className="lg:col-span-5 flex flex-col justify-between bg-surface-container-lowest rounded-xl shadow-xl p-6 sm:p-space-lg xl:p-space-xl relative overflow-hidden border border-outline-variant/30">
            {/* Decorative Ambient Tone Glow */}
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-secondary-fixed/30 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-surface-container-high/40 blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-space-md sm:gap-space-lg">
              {children}
            </div>

            {/* Security Signatures Footer */}
            <div className="relative z-10 pt-space-lg mt-space-md flex flex-wrap items-center justify-between gap-y-2 text-on-surface-variant font-label-sm text-label-sm border-t border-outline-variant/20">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-[16px]">verified_user</span>
                <span>FERPA Compliant</span>
              </div>
              <span className="text-surface-container-high">•</span>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span>256-Bit TLS Ingestion</span>
              </div>
              <span className="text-surface-container-high">•</span>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-[16px]">domain_verification</span>
                <span>Zero-Trust Spatial Access</span>
              </div>
            </div>
          </section>

          {/* Right Column (7 Cols) - Smart Campus 3D Isometric Visual Showcase */}
          <section className="hidden lg:flex lg:col-span-7 rounded-xl bg-primary-container text-surface flex-col justify-between p-space-lg xl:p-space-xl relative overflow-hidden shadow-2xl">
            {/* Architectural Spatial Background Mesh Canvas */}
            <div className="absolute inset-0 pointer-events-none opacity-40">
              <svg className="w-full h-full object-cover" fill="none" viewBox="0 0 1000 800" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="isoGrid" width="60" height="34.641" patternUnits="userSpaceOnUse" patternTransform="scale(1.2)">
                    <path d="M 60 0 L 0 34.641 M 0 0 L 60 34.641" stroke="#253556" strokeWidth="0.8" />
                  </pattern>
                  <linearGradient id="cyanRay" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#497cff" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#b7c4fd" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <rect width="1000" height="800" fill="url(#isoGrid)" opacity="0.65" />

                {/* Central Tech Tower */}
                <g transform="translate(480, 240)">
                  <polygon points="0,90 140,170 0,250 -140,170" fill="#0c1322" opacity="0.7" />
                  <polygon points="-140,170 0,250 0,60 -140,-20" fill="#1b253b" />
                  <polygon points="0,250 140,170 140,-20 0,60" fill="#253452" />
                  <polygon points="0,60 140,-20 0,-100 -140,-20" fill="#354870" />
                  <line x1="-100" y1="20" x2="-20" y2="65" stroke="#b7c4fd" strokeWidth="2" opacity="0.7" />
                  <line x1="-100" y1="60" x2="-20" y2="105" stroke="#b7c4fd" strokeWidth="2" opacity="0.8" />
                  <line x1="20" y1="65" x2="100" y2="20" stroke="#b7c4fd" strokeWidth="2" opacity="0.7" />
                  <line x1="20" y1="105" x2="100" y2="60" stroke="#b7c4fd" strokeWidth="2" opacity="0.8" />
                  <circle cx="0" cy="-100" r="4" fill="#ffffff" />
                  <ellipse cx="0" cy="-100" rx="36" ry="18" fill="none" stroke="#b7c4fd" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.9" />
                </g>

                {/* Engineering Hall */}
                <g transform="translate(230, 390)">
                  <polygon points="0,50 90,100 0,150 -90,100" fill="#0d1424" opacity="0.6" />
                  <polygon points="-90,100 0,150 0,40 -90,-10" fill="#182338" />
                  <polygon points="0,150 90,100 90,-10 0,40" fill="#202c46" />
                  <polygon points="0,40 90,-10 0,-60 -90,-10" fill="#2d3d61" />
                  <line x1="90" y1="100" x2="250" y2="10" stroke="url(#cyanRay)" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* Library Wing */}
                <g transform="translate(740, 420)">
                  <polygon points="0,60 110,120 0,180 -110,120" fill="#0a101d" opacity="0.6" />
                  <polygon points="-110,120 0,180 0,50 -110,-10" fill="#18233a" />
                  <polygon points="0,180 110,120 110,-10 0,50" fill="#243350" />
                  <polygon points="0,50 110,-10 0,-70 -110,-10" fill="#324469" />
                </g>
              </svg>
            </div>

            {/* Glowing Atmosphere Spheres */}
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-brand-blue/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 left-1/3 w-80 h-80 bg-brand-cyan/15 rounded-full blur-3xl pointer-events-none" />

            {/* HUD Header Coordinates & Live Telemetry */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-sm bg-inverse-surface/80 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-sm border border-white/10">
                <span className="w-2 h-2 rounded-full bg-secondary-fixed-dim animate-ping" />
                <span className="font-label-sm text-label-sm text-surface font-mono tracking-wider">
                  LIVE SPATIAL ENGINE v2.4
                </span>
              </div>
              <div className="flex items-center gap-space-md text-surface-variant font-label-sm text-label-sm font-mono">
                <div className="flex items-center gap-1.5 bg-inverse-surface/60 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10">
                  <span className="material-symbols-outlined text-[15px] text-tertiary-fixed-dim">my_location</span>
                  <span>37.4275° N, 122.1697° W</span>
                </div>
                <div className="flex items-center gap-1.5 bg-inverse-surface/60 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10">
                  <span className="material-symbols-outlined text-[15px] text-secondary-fixed-dim">sensors</span>
                  <span>1,240 Node Beacons Active</span>
                </div>
              </div>
            </div>

            {/* Pinned 3D Interactive Overlay Beacons */}
            <div className="relative z-10 my-auto py-space-xl grid grid-cols-1 md:grid-cols-3 gap-space-md">
              {/* Node 1: Central Library */}
              <div className="bg-inverse-surface/85 backdrop-blur-md p-space-md rounded-lg shadow-lg flex flex-col gap-2 border border-white/10 hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-tertiary-fixed-dim">local_library</span>
                    <span>ZONE A-04</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-brand-blue/30 text-surface text-label-sm font-semibold">
                    92% Dense
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg text-surface font-semibold">Green Central Library</span>
                  <span className="font-body-sm text-body-sm text-surface-variant">Quiet Study Hub • 824 seats</span>
                </div>
                <div className="w-full bg-surface-container-highest/20 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-brand-cyan h-full rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              {/* Node 2: Gates Hall */}
              <div className="bg-inverse-surface/85 backdrop-blur-md p-space-md rounded-lg shadow-lg flex flex-col gap-2 border border-white/10 hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-secondary-fixed-dim">terminal</span>
                    <span>ZONE B-12</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-label-sm font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Live Active
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg text-surface font-semibold">Gates Computer Science</span>
                  <span className="font-body-sm text-body-sm text-surface-variant">AI Lab 301 • Autonomous Cluster</span>
                </div>
                <div className="w-full bg-surface-container-highest/20 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-brand-blue h-full rounded-full" style={{ width: '68%' }} />
                </div>
              </div>

              {/* Node 3: Innovation Pavilion */}
              <div className="bg-inverse-surface/85 backdrop-blur-md p-space-md rounded-lg shadow-lg flex flex-col gap-2 border border-white/10 hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-tertiary-fixed-dim">precision_manufacturing</span>
                    <span>ZONE C-01</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-low/20 text-surface text-label-sm">
                    Operational
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-lg text-label-lg text-surface font-semibold">Innovation Core & Labs</span>
                  <span className="font-body-sm text-body-sm text-surface-variant">Rapid Prototyping Cleanrooms</span>
                </div>
                <div className="w-full bg-surface-container-highest/20 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-surface-variant h-full rounded-full" style={{ width: '44%' }} />
                </div>
              </div>
            </div>

            {/* Bottom Panel: Live Operational KPIs */}
            <div className="relative z-10 flex flex-col gap-space-md pt-space-md border-t border-white/10">
              <div className="flex flex-col max-w-xl">
                <h2 className="font-headline-xl text-headline-xl text-surface tracking-tight font-bold">
                  Your Campus. One Smart Platform.
                </h2>
                <p className="font-body-lg text-body-lg text-surface-variant mt-1">
                  Real-time navigation, instant incident dispatch, autonomous shuttle tracking, and unified spatial services.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-space-md pt-space-xs">
                <div className="flex flex-col bg-inverse-surface/50 backdrop-blur-md p-3.5 rounded-lg border border-white/10">
                  <span className="font-headline-md text-headline-md text-surface font-bold">42,000+</span>
                  <span className="font-label-sm text-label-sm text-surface-variant uppercase tracking-wider">Active Cohort Sync</span>
                </div>
                <div className="flex flex-col bg-inverse-surface/50 backdrop-blur-md p-3.5 rounded-lg border border-white/10">
                  <span className="font-headline-md text-headline-md text-surface font-bold">180+</span>
                  <span className="font-label-sm text-label-sm text-surface-variant uppercase tracking-wider">Connected Facilities</span>
                </div>
                <div className="flex flex-col bg-inverse-surface/50 backdrop-blur-md p-3.5 rounded-lg border border-white/10">
                  <span className="font-headline-md text-headline-md text-brand-cyan font-bold">99.98%</span>
                  <span className="font-label-sm text-label-sm text-surface-variant uppercase tracking-wider">Spatial Telemetry SLA</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <PublicFooter />
    </div>
  );
};
