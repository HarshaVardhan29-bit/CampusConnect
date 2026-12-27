import React from 'react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Button } from '../../components/common/Button';

interface HomePageProps {
  onNavigateToLogin?: () => void;
  onNavigateToRegister?: () => void;
  onNavigateToStudentDashboard?: () => void;
  onNavigateToFacultyDashboard?: () => void;
  onNavigateToMaintenanceDashboard?: () => void;
  onNavigateToOverview?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigateToLogin,
  onNavigateToRegister,
  onNavigateToStudentDashboard,
  onNavigateToFacultyDashboard,
  onNavigateToMaintenanceDashboard,
  onNavigateToOverview,
}) => {
  return (
    <PublicLayout
      onSignInClick={onNavigateToLogin}
      onBackClick={onNavigateToOverview}
    >
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-dark via-[#131d31] to-brand-dark text-white py-16 lg:py-24 px-4 sm:px-6 lg:px-12">
        {/* Ambient atmospheric glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-brand-blue/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-brand-cyan/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Text Column (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-brand-cyan font-label-sm text-label-sm tracking-wider uppercase font-semibold">
              <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
              <span>Spatial OS v2.4 • Stanford Tier-1 Network</span>
            </div>

            <h1 className="font-display-lg text-display-lg sm:text-[54px] lg:text-[62px] font-extrabold tracking-tight leading-[1.1] text-white">
              Your Campus.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-cyan via-blue-400 to-brand-blue">
                One Smart Platform.
              </span>
            </h1>

            <p className="font-body-lg text-body-lg text-slate-300 max-w-xl leading-relaxed">
              Real-time indoor 3D wayfinding, instant incident dispatch, autonomous shuttle tracking, and unified digital campus services designed for university life.
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                variant="brand"
                size="lg"
                icon="arrow_forward"
                iconPosition="right"
                onClick={onNavigateToStudentDashboard}
                className="shadow-lg shadow-brand-blue/25"
              >
                Launch Student Portal
              </Button>
              <Button
                variant="outline"
                size="lg"
                icon="explore"
                onClick={onNavigateToOverview}
                className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              >
                Platform Overview
              </Button>
              <button
                type="button"
                onClick={onNavigateToRegister}
                className="font-label-md text-label-md text-slate-300 hover:text-white underline underline-offset-4 py-2 px-1 transition-colors"
              >
                Activate Student/Faculty ID
              </button>
            </div>

            {/* Quick Live Indicators */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-label-sm text-slate-300 border-t border-white/10 w-full">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400 text-[18px]">verified</span>
                <span>FERPA Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-brand-cyan text-[18px]">lock</span>
                <span>256-Bit TLS Ingestion</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-300 text-[18px]">wifi</span>
                <span>3,200 Beacons Active</span>
              </div>
            </div>
          </div>

          {/* Right Hero Graphic Showcase (5 Cols) */}
          <div className="lg:col-span-5 relative">
            <div className="w-full rounded-2xl bg-gradient-to-br from-[#1a263f] to-[#0c1424] border border-white/15 p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between">
              {/* Top HUD */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-cyan animate-ping" />
                  <span className="font-mono text-xs text-brand-cyan font-semibold">CAMPUS TELEMETRY HUD</span>
                </div>
                <span className="font-mono text-xs text-slate-300">37.4275° N, 122.1697° W</span>
              </div>

              {/* Vector SVG Campus Map Projection */}
              <div className="py-8 relative h-64 flex items-center justify-center">
                <svg className="w-full h-full object-contain" viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Isometric base */}
                  <polygon points="200,30 360,110 200,190 40,110" fill="#142035" stroke="#253556" strokeWidth="1.5" />
                  {/* Central Tech Tower */}
                  <polygon points="170,120 230,120 230,40 170,40" fill="#1e2c47" stroke="#356DF3" strokeWidth="1.5" />
                  <polygon points="200,20 230,40 170,40" fill="#22D3EE" opacity="0.6" />
                  {/* Engineering Block */}
                  <polygon points="80,120 130,120 130,80 80,80" fill="#18253d" stroke="#22D3EE" strokeWidth="1.2" />
                  {/* Library Dome */}
                  <polygon points="270,130 320,130 320,90 270,90" fill="#18253d" stroke="#10B981" strokeWidth="1.2" />
                  {/* Laser Interconnectivity Paths */}
                  <line x1="105" y1="80" x2="170" y2="40" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 4" />
                  <line x1="230" y1="40" x2="295" y2="90" stroke="#356DF3" strokeWidth="2" strokeDasharray="4 4" />
                  {/* Pulsing Pin Overlays */}
                  <circle cx="200" cy="40" r="5" fill="#22D3EE" />
                  <circle cx="105" cy="80" r="4" fill="#10B981" />
                  <circle cx="295" cy="90" r="4" fill="#F59E0B" />
                </svg>

                {/* Floating telemetry pills */}
                <div className="absolute top-2 left-2 p-2 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-xs">
                  <span className="text-slate-400 block text-[10px]">ZONE B-12</span>
                  <span className="font-semibold text-brand-cyan">Gates Hall · AI Lab</span>
                </div>
                <div className="absolute bottom-2 right-2 p-2 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-xs">
                  <span className="text-slate-400 block text-[10px]">ZONE A-04</span>
                  <span className="font-semibold text-emerald-400">Green Library · 92%</span>
                </div>
              </div>

              {/* Bottom stats row */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                <div className="flex flex-col bg-white/5 p-2 rounded-lg">
                  <span className="text-xs text-slate-400">Microclimate</span>
                  <span className="font-semibold text-white text-sm">24°C Sunny · 38 AQI</span>
                </div>
                <div className="flex flex-col bg-white/5 p-2 rounded-lg">
                  <span className="text-xs text-slate-400">Active Mesh</span>
                  <span className="font-semibold text-brand-cyan text-sm">3,200 Nodes Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key Live Platform Metrics Banner */}
      <section className="bg-surface-container-lowest border-y border-outline-variant/30 py-8 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center">
            <span className="font-display-lg text-display-lg font-bold text-on-surface">42,000+</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold mt-1">
              Active Cohort Sync
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-display-lg text-display-lg font-bold text-on-surface">180+</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold mt-1">
              Connected Facilities
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-display-lg text-display-lg font-bold text-brand-blue">3,200</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold mt-1">
              IoT Spatial Beacons
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-display-lg text-display-lg font-bold text-emerald-600">99.98%</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold mt-1">
              Spatial Telemetry SLA
            </span>
          </div>
        </div>
      </section>

      {/* 3. Feature Highlights Section */}
      <section className="py-16 lg:py-24 px-4 sm:px-6 lg:px-12 bg-surface">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-brand-blue font-semibold bg-brand-blue/10 px-3 py-1 rounded-full">
              Intelligent Campus Infrastructure
            </span>
            <h2 className="font-headline-xl text-headline-xl font-bold text-on-surface">
              Engineered for Modern University Life
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Every facility, sensor node, classroom, and maintenance ticket unified in one synchronized platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="rounded-2xl bg-surface-container-lowest p-6 border border-outline-variant/30 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">explore</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Smart Navigation
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Turn-by-turn indoor routing across multi-level complexes, elevator vs. stairs accessible pathways, and real-time room finding.
                </p>
              </div>
              <span className="font-label-sm text-label-sm font-semibold text-brand-blue pt-4 flex items-center gap-1">
                <span>View GIS Engine</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </span>
            </div>

            {/* Feature 2 */}
            <div className="rounded-2xl bg-surface-container-lowest p-6 border border-outline-variant/30 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">handyman</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Complaint Management
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Instant geo-tagged disruption tickets for HVAC, projectors, power, and lab equipment with SLA progress dispatch.
                </p>
              </div>
              <span className="font-label-sm text-label-sm font-semibold text-cyan-600 pt-4 flex items-center gap-1">
                <span>Explore Workflow</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </span>
            </div>

            {/* Feature 3 */}
            <div className="rounded-2xl bg-surface-container-lowest p-6 border border-outline-variant/30 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">badge</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Faculty Directory
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Departmental academic profiles, office locations, dynamic consultation hour status, and 1-click meeting appointments.
                </p>
              </div>
              <span className="font-label-sm text-label-sm font-semibold text-emerald-600 pt-4 flex items-center gap-1">
                <span>Search Directory</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </span>
            </div>

            {/* Feature 4 */}
            <div className="rounded-2xl bg-surface-container-lowest p-6 border border-outline-variant/30 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">sensors</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Campus Intelligence
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Live occupancy heatmaps, air quality telemetry, environmental microclimates, and connected IoT facility monitoring.
                </p>
              </div>
              <span className="font-label-sm text-label-sm font-semibold text-purple-600 pt-4 flex items-center gap-1">
                <span>View Telemetry</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Role-Based Portals Gateway Section */}
      <section className="py-16 bg-surface-container-low/70 px-4 sm:px-6 lg:px-12 border-t border-outline-variant/20">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
              Multi-Tier Role Gateways
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Tailored workspaces engineered specifically for your institutional responsibilities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Gateway 1: Student */}
            <div className="rounded-2xl bg-surface-container-lowest p-8 border border-outline-variant/30 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-brand-blue text-white flex items-center justify-center shadow-md">
                  <span className="material-symbols-outlined text-[28px]">school</span>
                </div>
                <div className="space-y-1">
                  <span className="font-label-sm text-label-sm text-brand-blue font-bold uppercase tracking-wider">
                    Student Spatial Portal
                  </span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Academic Life & Campus Ops
                  </h3>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Track course lectures, view real-time study hall density, report facility disruptions, and navigate directly to your next class.
                </p>
              </div>
              <Button
                variant="brand"
                size="md"
                onClick={onNavigateToStudentDashboard}
                icon="arrow_forward"
                iconPosition="right"
                className="w-full"
              >
                Enter Student Portal
              </Button>
            </div>

            {/* Gateway 2: Faculty */}
            <div className="rounded-2xl bg-surface-container-lowest p-8 border border-outline-variant/30 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-primary-container text-white flex items-center justify-center shadow-md">
                  <span className="material-symbols-outlined text-[28px]">badge</span>
                </div>
                <div className="space-y-1">
                  <span className="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider">
                    Faculty Enterprise Portal
                  </span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Teaching & Lab Infrastructure
                  </h3>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Manage classroom readiness, schedule student consultation hours, dispatch emergency lab tickets, and verify maintenance work.
                </p>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={onNavigateToFacultyDashboard}
                icon="arrow_forward"
                iconPosition="right"
                className="w-full"
              >
                Enter Faculty Portal
              </Button>
            </div>

            {/* Gateway 3: Maintenance */}
            <div className="rounded-2xl bg-surface-container-lowest p-8 border border-outline-variant/30 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                  <span className="material-symbols-outlined text-[28px]">engineering</span>
                </div>
                <div className="space-y-1">
                  <span className="font-label-sm text-label-sm text-emerald-600 font-bold uppercase tracking-wider">
                    Maintenance Command Hub
                  </span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Work Orders & Spatial Triage
                  </h3>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Real-time technician work order queues, floor map routing, spare parts inventory, and SLA resolution compliance analytics.
                </p>
              </div>
              <Button
                variant="outline"
                size="md"
                onClick={onNavigateToMaintenanceDashboard}
                icon="arrow_forward"
                iconPosition="right"
                className="w-full"
              >
                Enter Maintenance Hub
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Bottom Ready CTA */}
      <section className="bg-gradient-to-r from-brand-dark via-[#162137] to-brand-dark text-white py-16 px-4 sm:px-6 lg:px-12 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-brand-cyan font-bold bg-white/10 px-3 py-1 rounded-full">
            Ready to Begin?
          </span>
          <h2 className="font-display-lg text-display-lg font-bold tracking-tight text-white">
            Ready to Modernize Your Campus Experience?
          </h2>
          <p className="font-body-lg text-body-lg text-slate-300">
            Sign in with your institutional credentials or register your University ID in under 60 seconds.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Button
              variant="brand"
              size="lg"
              icon="arrow_forward"
              iconPosition="right"
              onClick={onNavigateToLogin}
            >
              Sign In to CampusConnect
            </Button>
            <Button
              variant="outline"
              size="lg"
              icon="badge"
              onClick={onNavigateToRegister}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              Activate University ID
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
