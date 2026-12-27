import React from 'react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Button } from '../../components/common/Button';

interface ComprehensivePortalPageProps {
  onNavigateToHome?: () => void;
  onNavigateToLogin?: () => void;
  onNavigateToRegister?: () => void;
  onNavigateToStudentDashboard?: () => void;
}

export const ComprehensivePortalPage: React.FC<ComprehensivePortalPageProps> = ({
  onNavigateToHome,
  onNavigateToLogin,
  onNavigateToRegister,
  onNavigateToStudentDashboard,
}) => {
  return (
    <PublicLayout
      onSignInClick={onNavigateToLogin}
      onBackClick={onNavigateToHome}
    >
      {/* 1. Header Banner */}
      <section className="bg-gradient-to-r from-brand-dark via-[#162137] to-brand-dark text-white py-14 px-4 sm:px-6 lg:px-12 border-b border-sidebar-card">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-cyan font-label-sm text-label-sm font-semibold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
                <span>Architecture & System Telemetry • Spatial OS v2.4</span>
              </div>
              <h1 className="font-display-lg text-display-lg font-bold tracking-tight text-white">
                CampusConnect Comprehensive Platform Overview
              </h1>
              <p className="font-body-lg text-body-lg text-slate-300 max-w-3xl leading-relaxed">
                Full-stack spatial operating system connecting institutional IoT telemetry, indoor navigation vectors, intelligent service ticket dispatch, and identity federation.
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="brand" onClick={onNavigateToStudentDashboard}>
                Launch Live Portal
              </Button>
              <Button variant="outline" className="bg-white/10 text-white border-white/20" onClick={onNavigateToHome}>
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Topology & System Architecture */}
      <section className="py-14 px-4 sm:px-6 lg:px-12 bg-surface">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="border-b border-outline-variant/30 pb-4">
            <span className="font-label-sm text-label-sm text-brand-blue uppercase tracking-wider font-semibold">
              Platform Architecture
            </span>
            <h2 className="font-headline-xl text-headline-xl font-bold text-on-surface mt-1">
              Three-Tier Spatial Infrastructure
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Designed for sub-second telemetry sync, edge data privacy, and zero single points of failure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Tier 1 */}
            <div className="rounded-2xl bg-surface-container-lowest p-6 border border-outline-variant/30 shadow-xs space-y-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-brand-blue flex items-center justify-center font-bold">
                01
              </div>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Spatial Node Mesh (IoT Layer)
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                3,200 deployed hardware beacons across 180 buildings measuring ambient temperatures, air quality index, classroom density, and RFID access gates.
              </p>
              <ul className="space-y-2 text-xs font-label-md text-on-surface-variant border-t border-outline-variant/20 pt-3">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>BLE 5.3 Beacon trilateration</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>Environmental microclimate sensors</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>RFID / NFC attendance terminals</span>
                </li>
              </ul>
            </div>

            {/* Tier 2 */}
            <div className="rounded-2xl bg-surface-container-lowest p-6 border border-outline-variant/30 shadow-xs space-y-4">
              <div className="w-10 h-10 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold">
                02
              </div>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Intelligent Dispatch Core
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Automated triage pipelines routing equipment disruptions, HVAC faults, and lecture hall issues to certified technicians based on room location.
              </p>
              <ul className="space-y-2 text-xs font-label-md text-on-surface-variant border-t border-outline-variant/20 pt-3">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>Sub-20m automated triage SLA</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>Spatial floor plan ticket pin tags</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>Technician workload load-balancer</span>
                </li>
              </ul>
            </div>

            {/* Tier 3 */}
            <div className="rounded-2xl bg-surface-container-lowest p-6 border border-outline-variant/30 shadow-xs space-y-4">
              <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                03
              </div>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Unified Client Gateways
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Role-specific portal experiences for students, faculty, and field technicians with persistent dark sidebar shell, live telemetry, and search.
              </p>
              <ul className="space-y-2 text-xs font-label-md text-on-surface-variant border-t border-outline-variant/20 pt-3">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>SAML 2.0 & EduID Zero-Trust Auth</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>Responsive Desktop & Mobile Layouts</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-500 text-[16px]">check_circle</span>
                  <span>Three.js WebGL Campus Digital Twin</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Deep Dive Modules Summary */}
      <section className="py-14 px-4 sm:px-6 lg:px-12 bg-surface-container-low/60 border-t border-outline-variant/20">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="space-y-2">
            <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
              Core Institutional Modules
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Every system built to preserve original Google Stitch specifications.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-brand-blue">
                <span className="material-symbols-outlined text-[24px]">map</span>
                <span className="font-headline-sm text-headline-sm font-semibold">Indoor Wayfinding</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Live guided routing vectors across multi-floor complexes with elevator vs. stairs accessible toggles and estimated arrival times.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-brand-blue">
                <span className="material-symbols-outlined text-[24px]">build</span>
                <span className="font-headline-sm text-headline-sm font-semibold">Ticket Lifecycles</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                From room reporting to triage dispatch, technician on-site verification, and student/faculty resolution sign-off.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-brand-blue">
                <span className="material-symbols-outlined text-[24px]">shield</span>
                <span className="font-headline-sm text-headline-sm font-semibold">Security & FERPA</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Full compliance with federal higher education student privacy laws, 256-Bit TLS transit encryption, and SAML 2.0 institutional auth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Action CTA */}
      <section className="py-12 px-4 sm:px-6 lg:px-12 bg-brand-dark text-white text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <h2 className="font-headline-lg text-headline-lg font-bold text-white">
            Experience the CampusConnect Platform
          </h2>
          <p className="font-body-md text-body-md text-slate-300">
            Switch directly between student, faculty, and authentication flows right in your browser.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="brand" onClick={onNavigateToLogin}>
              Sign In to Your Account
            </Button>
            <Button variant="outline" className="bg-white/10 text-white border-white/20" onClick={onNavigateToRegister}>
              Activate New ID
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
