import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { MetricCard } from '../../components/common/MetricCard';
import { ComplaintsTable } from '../../components/shared/ComplaintsTable';
import { SpatialMapPreview } from '../../components/shared/SpatialMapPreview';
import { TelemetryWidget } from '../../components/shared/TelemetryWidget';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { createTicket, stats, useHistoryTickets } from '../../demo/tickets';
import { mockAnnouncements } from '../../mock/faculty';

export const StudentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const mockComplaints = useHistoryTickets('student');
  const counts = stats(mockComplaints);
  const [quickError, setQuickError] = useState('');
  function quickSubmit() {
    const form = document.getElementById('quick-complaint') as HTMLFormElement;
    const data = new FormData(form);
    const description = String(data.get('description') || '').trim();
    const id = createTicket('student', {
      title: description.slice(0, 90), description, location: String(data.get('location') || '').trim(),
      category: String(data.get('category')), priority: data.get('priority') === 'Emergency' ? 'Critical' : data.get('priority') === 'High' ? 'High' : 'Medium',
    });
    if (!id) return setQuickError('Enter a location and description.');
    setIsRaiseModalOpen(false);
    navigate('/student/my-complaints?ticket=' + encodeURIComponent(id));
  }
  const [isRaiseModalOpen, setIsRaiseModalOpen] = useState(false);

  return (
    <PortalLayout
      role="student"
      activePath="/student/dashboard"
      onNavigate={(path) => navigate(path)}
      pageTitle="Student Dashboard"
      breadcrumbs={['CampusConnect', 'Student Portal', 'Dashboard']}
      userName="Harsha Vardhan"
      userSubtitle="B.Tech CS & AI · Cohort '26"
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {/* Section 1: Institutional Command Banner */}
        <section className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-brand-dark via-[#162137] to-[#1e293b] p-space-lg lg:p-space-xl text-white shadow-xl">
          {/* Atmospheric glows */}
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-brand-blue/20 blur-3xl pointer-events-none" />
          <div className="absolute right-1/3 -bottom-24 w-80 h-80 rounded-full bg-brand-cyan/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-lg">
            {/* Left side: Student greeting & metrics */}
            <div className="flex flex-col max-w-2xl">
              <div className="flex items-center gap-space-xs mb-space-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md font-label-sm text-label-sm text-brand-cyan tracking-wider uppercase font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_#22D3EE]" />
                  STUDENT CONSOLE • SEMESTER 6 (SPRING 2025)
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg lg:font-display-lg lg:text-display-lg text-white font-bold tracking-tight">
                Welcome back, Harsha!
              </h1>
              <p className="font-body-md text-body-md text-slate-300 mt-space-xs leading-relaxed">
                Everything happening around your campus, all in one place. 2 smart facilities in your department were serviced today.
              </p>

              {/* Metric chips */}
              <div className="flex flex-wrap items-center gap-space-sm mt-space-md">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-emerald-400 text-[18px]">verified</span>
                  <span className="font-label-md text-label-md text-white">
                    Attendance: <span className="text-emerald-400 font-semibold">94.2%</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-brand-cyan text-[18px]">nfc</span>
                  <span className="font-label-md text-label-md text-white">
                    Demo RFID: <span className="text-brand-cyan font-semibold">Synced</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-blue/25 backdrop-blur-sm text-white">
                  <span className="material-symbols-outlined text-white text-[18px]">calendar_today</span>
                  <span className="font-label-md text-label-md">
                    Next Class: <span className="font-semibold text-white">Advanced AI Lab @ 02:00 PM</span>{' '}
                    <span className="text-slate-300">(Block B, Room 302)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right side: Mini telemetry card */}
            <div className="w-full xl:w-auto min-w-0 xl:min-w-[320px]">
              <TelemetryWidget />
            </div>
          </div>
        </section>

        {/* Section 2: Quick Action Cards (4-Column Grid) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
          {/* Action 1: Raise a Complaint */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => setIsRaiseModalOpen(true)}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">handyman</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-brand-blue text-white font-semibold">
                  Priority
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-brand-blue transition-colors">
                Raise Complaint
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Report facility or equipment disruption with geo-tagged room pins.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-brand-blue mt-space-md">
              <span>New Ticket</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

          {/* Action 2: Track My Complaints */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => navigate('/student/my-complaints')}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-cyan-50 flex items-center justify-center text-cyan-600 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">update</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1E40AF] font-semibold">
                  {counts.active} In Progress
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-cyan-600 transition-colors">
                Track Complaints
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Review assigned technicians and resolution progress.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-cyan-600 mt-space-md">
              <span>View Timeline</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

          {/* Action 3: Explore Campus */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => navigate('/explore-campus')}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">explore</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                  180+ Complexes
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-emerald-700 transition-colors">
                Explore Campus
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Compare spaces, simulated occupancy and building maps.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-emerald-700 mt-space-md">
              <span>Explore facilities</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

          {/* Action 4: Find Faculty */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => navigate('/directory/faculty')}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">school</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold">
                  Faculty directory
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-purple-700 transition-colors">
                Find Faculty
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Find research interests, consultation hours and office directions.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-purple-700 mt-space-md">
              <span>Search Directory</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>
        </section>

        {/* Section 3: Complaint Statistics Overview (4 Metric Cards) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
          <MetricCard
            label="Total Complaints"
            value={counts.total}
            badgeText="+2 this term"
            badgeType="primary"
            subtext="Lifetime reported issues"
            icon="inventory_2"
          />
          <MetricCard
            label="Pending Triage"
            value={counts.pending}
            badgeText="Triage < 20m"
            badgeType="warning"
            subtext="Awaiting dispatch unit"
            icon="hourglass_top"
            iconBgColor="bg-[#FFFBEB]"
            iconTextColor="text-amber-500"
          />
          <MetricCard
            label="In Progress"
            value={counts.active}
            badgeText="On-site"
            badgeType="info"
            subtext="Assigned to engineers"
            icon="engineering"
            iconBgColor="bg-[#EFF6FF]"
            iconTextColor="text-brand-blue"
          />
          <MetricCard
            label="Resolved"
            value={counts.resolved}
            badgeText="98.2% SLA"
            badgeType="success"
            subtext="Closed successfully"
            icon="task_alt"
            iconBgColor="bg-[#ECFDF5]"
            iconTextColor="text-emerald-500"
          />
        </section>

        {/* Section 4: Main Content Split Layout (65% Left / 35% Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT COLUMN (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg min-w-0">
            {/* Recent Complaints Table */}
            <ComplaintsTable
              tickets={mockComplaints}
              onRaiseTicketClick={() => setIsRaiseModalOpen(true)}
            />

            {/* Interactive Campus Spatial Wayfinding Preview */}
            <SpatialMapPreview onSearch={(q) => navigate(`/navigation/directory?q=${encodeURIComponent(q)}`)} />
          </div>

          {/* RIGHT COLUMN (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
            {/* Campus Announcements Card */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[20px]">campaign</span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Campus Announcements</h3>
                </div>
                <button
                  onClick={() => navigate('/announcements')}
                  className="text-xs text-brand-blue font-semibold hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="divide-y divide-outline-variant/15 space-y-3">
                {mockAnnouncements.map((ann) => (
                  <div key={ann.id} className="pt-3 first:pt-0 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-semibold">
                        {ann.category}
                      </span>
                      <span className="text-[11px] text-on-surface-variant">{ann.publishedAt}</span>
                    </div>
                    <h4 className="font-label-md text-label-md font-semibold text-on-surface line-clamp-1 hover:text-brand-blue cursor-pointer">
                      {ann.title}
                    </h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 leading-relaxed">
                      {ann.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Consultation Hours Widget */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-600 text-[20px]">event_available</span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Office Hours Today</h3>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-semibold text-on-surface">Prof. David Miller</span>
                    <span className="text-xs text-on-surface-variant">Gates CS · Room 304</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                    2:00 PM Open
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-semibold text-on-surface">Dr. Aris Thorne</span>
                    <span className="text-xs text-on-surface-variant">Gates CS · Room 220</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-semibold">
                    1:00 PM Open
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                icon="badge"
                onClick={() => navigate('/directory/faculty')}
                className="w-full mt-2"
              >
                Search All Advisors
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Raise Ticket Modal */}
      <Modal
        isOpen={isRaiseModalOpen}
        onClose={() => setIsRaiseModalOpen(false)}
        title="Raise Campus Complaint"
        subtitle="Report facility or equipment disruption with geo-tagged room pins"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsRaiseModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              icon="send"
              onClick={quickSubmit}
            >
              Submit Ticket
            </Button>
          </>
        }
      >
        <form id="quick-complaint" onSubmit={e => { e.preventDefault(); quickSubmit(); }}>
        {quickError && <p className="text-red-700" role="alert">{quickError}</p>}
        <div className="space-y-4">
          <div>
            <label className="font-label-md text-label-md font-medium text-on-surface block mb-1">
              Category
            </label>
            <select name="category" className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface">
              <option>HVAC & Climate</option>
              <option>Network & IT</option>
              <option>Audiovisual</option>
              <option>Lab Equipment</option>
              <option>Electrical</option>
            </select>
          </div>
          <div>
            <label className="font-label-md text-label-md font-medium text-on-surface block mb-1">
              Location
            </label>
            <input name="location"
              type="text"
              defaultValue="Block B · Floor 2 · Room B-204"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface"
            />
          </div>
          <div>
            <label className="font-label-md text-label-md font-medium text-on-surface block mb-1">
              Issue Description
            </label>
            <textarea name="description"
              rows={3}
              placeholder="Describe the disruption..."
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface"
            />
          </div>
        </div>
      </form>
      </Modal>
    </PortalLayout>
  );
};
