import { exportCirculars } from '../../demo/exports';
import { demoStore, usePortalRole } from '../../demo/session';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { mockCampusCirculars, mockMilestones, CampusCircular } from '../../mock/announcements';

const readBy = demoStore<string[]>('acknowledgements', []);
export const CampusAnnouncementsPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCircular, setSelectedCircular] = useState<CampusCircular | null>(null);
  const role = usePortalRole();
  const isAcknowledged = readBy.use().includes(role);
  const acknowledge = () => readBy.set(before => [...new Set([...before, role])]);

  const filteredCirculars = mockCampusCirculars.filter((c) => {
    if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.circularRef.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <PortalLayout
      activePath="/announcements"
      onNavigate={(path) => navigate(path)}
      pageTitle="University Announcements & Circulars"
      breadcrumbs={['CampusConnect', 'University Bulletins', 'Announcements']}
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface">
                University Announcements
              </h1>
              <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue font-semibold">
                Official Bulletins (42)
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Central academic notices, high-priority safety directives, research grant calls, and administrative orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon="picture_as_pdf"
              onClick={() => exportCirculars(filteredCirculars)}
            >
              Export Circulars
            </Button>
            <Button
              variant="brand"
              size="sm"
              icon="done_all"
              onClick={() => acknowledge()}
            >
              {isAcknowledged ? 'Acknowledged' : 'Acknowledge notice'}
            </Button>
          </div>
        </div>

        {/* Featured Critical Facility Notice Banner */}
        <section className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-red-950 via-[#1f1317] to-[#1e293b] p-space-lg lg:p-space-xl text-white shadow-xl border border-red-500/30">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-red-600/20 blur-3xl pointer-events-none" />
          <div className="absolute right-1/3 -bottom-24 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-lg">
            <div className="flex flex-col max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 font-label-sm text-label-sm font-bold tracking-wider uppercase border border-red-500/40">
                  <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#EF4444] animate-ping" />
                  CRITICAL FACILITY DIRECTIVE • PROTOCOL LEVEL 2
                </span>
                <span className="text-xs text-slate-300">Ref: FAC-2025-SUB4 · Published Today, 08:30 AM</span>
              </div>

              <h2 className="font-headline-md text-headline-md lg:font-headline-lg lg:text-headline-lg text-white font-bold tracking-tight">
                High-Voltage Substation Transformer Maintenance – Engineering Block B & Microgrid Lab Wing
              </h2>

              <p className="font-body-md text-body-md text-slate-300 leading-relaxed">
                Scheduled high-voltage transformer dielectric testing and busbar calibration tonight from 23:00 to 05:00 hrs. Cleanrooms will operate on isolated UPS battery power.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="px-2.5 py-1 rounded bg-white/10 text-xs text-slate-200">
                  Affects: Engineering Block B, Cleanrooms B-201 to B-218
                </span>
                <span className="px-2.5 py-1 rounded bg-white/10 text-xs text-slate-200">
                  Emergency Lighting: 100% Active
                </span>
              </div>
            </div>

            {/* Banner Actions */}
            <div className="flex flex-wrap xl:flex-col gap-2.5 w-full xl:w-auto min-w-[220px]">
              <button
                onClick={() => acknowledge()}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-label-md text-label-md font-semibold transition-all shadow-md ${
                  isAcknowledged
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white hover:bg-slate-100 text-brand-dark'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {isAcknowledged ? 'verified' : 'verified_user'}
                </span>
                <span>{isAcknowledged ? 'Notice Acknowledged' : 'Acknowledge Notice (Signed)'}</span>
              </button>

              <button
                onClick={() => navigate('/explore-campus')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-label-md text-label-md font-semibold backdrop-blur-sm transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">map</span>
                <span>Safety Corridor Map</span>
              </button>

              <button
                onClick={() => setSelectedCircular(mockCampusCirculars[0])}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-900/60 hover:bg-red-900/90 text-red-200 text-xs font-semibold border border-red-700/50 transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                <span>Read full notice</span>
              </button>
            </div>
          </div>
        </section>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl border border-outline-variant/30 shadow-xs">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {['All', 'Academic', 'Facility & Maintenance', 'Research Grants', 'Campus Life', 'Faculty Senate'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-brand-blue text-white shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="w-full md:w-80">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search circulars, grant IDs, ref..."
            />
          </div>
        </div>

        {/* Main Content Split: Official Stream (8 cols) vs Milestones (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT: Stream of Circulars (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-md min-w-0">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md font-bold text-on-surface">
                Official Notice Stream ({filteredCirculars.length})
              </span>
              <span className="text-xs text-on-surface-variant font-mono">Archive: Spring 2025</span>
            </div>

            <div className="space-y-4">
              {filteredCirculars.map((circ) => (
                <div
                  key={circ.id}
                  className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 hover:border-brand-blue/50 shadow-xs hover:shadow-sm transition-all flex flex-col gap-3 group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                        {circ.circularRef}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-surface-container-high text-on-surface">
                        {circ.category}
                      </span>
                      {circ.isUrgent && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-red-100 text-red-700 font-bold uppercase">
                          Urgent
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-on-surface-variant">{circ.publishedAt}</span>
                  </div>

                  <div>
                    <h3
                      onClick={() => setSelectedCircular(circ)}
                      className="font-headline-sm text-headline-sm font-bold text-on-surface group-hover:text-brand-blue cursor-pointer transition-colors"
                    >
                      {circ.title}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1.5 leading-relaxed">
                      {circ.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between pt-3 border-t border-outline-variant/15 text-xs text-on-surface-variant">
                    <span className="font-medium text-slate-500">Issued by: {circ.author}</span>
                    <div className="flex items-center gap-3 mt-1 sm:mt-0">
                      {circ.tags.map((t) => (
                        <span key={t} className="text-slate-400">#{t}</span>
                      ))}
                      <button
                        onClick={() => setSelectedCircular(circ)}
                        className="text-xs font-bold text-brand-blue hover:underline flex items-center gap-1"
                      >
                        <span>Read Circular</span>
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Academic Milestones & Gazettes (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
            {/* Upcoming Academic Milestones */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-4">
              <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-3">
                <span className="material-symbols-outlined text-purple-600 text-[22px]">calendar_month</span>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  Academic Milestones
                </h3>
              </div>

              <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant/30">
                {mockMilestones.map((ms, idx) => (
                  <div key={idx} className="relative flex flex-col text-xs space-y-0.5">
                    <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-purple-600 border-2 border-white ring-2 ring-purple-600/30" />
                    <span className="font-bold text-purple-700">{ms.date}</span>
                    <span className="font-semibold text-on-surface text-sm">{ms.title}</span>
                    <p className="text-on-surface-variant leading-relaxed">{ms.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Subscribed Feeds Widget */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-3">
              <span className="font-label-md text-label-md font-bold text-on-surface block">
                Official Department Streams
              </span>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low">
                  <span>Computer Science & AI Bulletin</span>
                  <span className="text-emerald-600 font-bold">Subscribed</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low">
                  <span>Electrical Engineering Research</span>
                  <span className="text-emerald-600 font-bold">Subscribed</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low">
                  <span>Campus Facilities Emergency Desk</span>
                  <span className="text-emerald-600 font-bold">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Circular Detail Modal */}
      {selectedCircular && (
        <Modal
          isOpen={!!selectedCircular}
          onClose={() => setSelectedCircular(null)}
          title={selectedCircular.title}
          subtitle={`Ref: ${selectedCircular.circularRef} · Issued by ${selectedCircular.author}`}
          footer={
            <>
              <Button
                variant="outline"
                icon="print"
                onClick={() => window.print()}
              >
                Print
              </Button>
              <Button
                variant="brand"
                icon="download"
                onClick={() => {
                  exportCirculars([selectedCircular]);
                  setSelectedCircular(null);
                }}
              >
                Download text
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
              <span className="font-semibold text-on-surface">Category: {selectedCircular.category}</span>
              <span className="text-on-surface-variant">{selectedCircular.publishedAt}</span>
            </div>

            <div>
              <span className="font-bold text-on-surface text-sm block mb-1">Executive Summary</span>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {selectedCircular.summary}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-outline-variant/30 bg-surface-container-lowest font-body-sm text-body-sm leading-relaxed whitespace-pre-line text-on-surface">
              {selectedCircular.content}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-outline-variant/20">
              <span>Demo circular</span>
              <span>Campus Digital Seal Certified</span>
            </div>
          </div>
        </Modal>
      )}
    </PortalLayout>
  );
};
export default CampusAnnouncementsPage;
