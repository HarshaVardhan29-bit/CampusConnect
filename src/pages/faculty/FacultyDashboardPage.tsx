import { ReservationForm } from '../../components/shared/ReservationForm';
import { reservations } from '../../demo/bookings';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { SpatialMapPreview } from '../../components/shared/SpatialMapPreview';

import { createTicket, stats, useHistoryTickets } from '../../demo/tickets';
export const FacultyDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const facultyTicketsData = useHistoryTickets('faculty');
  const counts = stats(facultyTicketsData);
  const [quickError, setQuickError] = useState('');
  function quickSubmit() {
    const form = document.getElementById('quick-complaint') as HTMLFormElement;
    const data = new FormData(form);
    const description = String(data.get('description') || '').trim();
    const id = createTicket('faculty', {
      title: description.slice(0, 90), description, location: String(data.get('location') || '').trim(),
      category: String(data.get('category')), priority: data.get('priority') === 'Emergency' ? 'Critical' : data.get('priority') === 'High' ? 'High' : 'Medium',
    });
    if (!id) return setQuickError('Enter a location and description.');
    setIsRaiseModalOpen(false);
    navigate('/faculty/my-complaints?ticket=' + encodeURIComponent(id));
  }
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRaiseModalOpen, setIsRaiseModalOpen] = useState(false);
  const bookings = reservations.use();
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<typeof facultyTicketsData[number] | null>(null);

  // Filter tickets
  const [page, setPage] = useState(1);
  const filteredTickets = facultyTicketsData.filter((t) => {
    if (activeTab === 'active' && t.status === 'Resolved') return false;
    if (activeTab === 'resolved' && t.status !== 'Resolved') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.ticketId.toLowerCase().includes(q) ||
        t.issue.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pageCount = Math.max(1, Math.ceil(filteredTickets.length / 4));
  const pageNo = Math.min(page, pageCount);
  return (
    <PortalLayout
      role="faculty"
      activePath="/faculty/dashboard"
      onNavigate={(path) => navigate(path)}
      pageTitle="Faculty Portal Dashboard"
      breadcrumbs={['CampusConnect', 'Faculty Portal', 'Dashboard']}
      userName="Prof. David Vance"
      userSubtitle="Doctoral Research Dir. · ECE"
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {bookings.length > 0 && <button className="rounded-xl border bg-white p-4 text-left" onClick={() => setIsReserveModalOpen(true)}>
          <strong>Demo reservations ({bookings.length})</strong> · {bookings[0].space} · {bookings[0].date} · {bookings[0].slot} · Manage
        </button>}
        {/* Section 1: Institutional Command Banner */}
        <section className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-brand-dark via-[#162137] to-[#1e293b] p-space-lg lg:p-space-xl text-white shadow-xl">
          {/* Ambient decorative blurs */}
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-brand-blue/20 blur-3xl pointer-events-none" />
          <div className="absolute right-1/3 -bottom-24 w-80 h-80 rounded-full bg-brand-cyan/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-lg">
            {/* Left side: Faculty greeting & profile badges */}
            <div className="flex flex-col max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 mb-space-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md font-label-sm text-label-sm text-brand-cyan tracking-wider uppercase font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_#22D3EE]" />
                  FACULTY COMMAND CENTER • #FAC-8820
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-label-sm text-label-sm font-medium border border-emerald-500/30">
                  Active Term: Spring 2025
                </span>
              </div>

              <h1 className="font-headline-lg text-headline-lg lg:font-display-lg lg:text-display-lg text-white font-bold tracking-tight">
                Welcome back, Professor Vance!
              </h1>
              <p className="font-body-md text-body-md text-slate-300 mt-space-xs leading-relaxed">
                Departmental facility control, laboratory safety alerts, and prioritized research infrastructure tickets.
              </p>

              {/* Quick Info Chips */}
              <div className="flex flex-wrap items-center gap-space-sm mt-space-md">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-brand-cyan text-[18px]">account_balance</span>
                  <span className="font-label-md text-label-md text-white">
                    Dept: <span className="text-brand-cyan font-semibold">Electrical & Comp Eng.</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-purple-300 text-[18px]">meeting_room</span>
                  <span className="font-label-md text-label-md text-white">
                    Office & Lab: <span className="font-semibold text-white">Suite 402 • Lab B-12</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-amber-300 text-[18px]">schedule</span>
                  <span className="font-label-md text-label-md text-white">
                    Office Hours: <span className="font-semibold text-amber-300">14:00 – 16:30</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right side: Primary CTA Actions */}
            <div className="flex flex-wrap xl:flex-col gap-3 w-full xl:w-auto min-w-[240px]">
              <button
                onClick={() => setIsReserveModalOpen(true)}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-label-md text-label-md font-semibold backdrop-blur-sm transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">calendar_today</span>
                <span>Reserve Lab / Hall</span>
              </button>

              <button
                onClick={() => setIsRaiseModalOpen(true)}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white font-label-md text-label-md font-semibold transition-all shadow-md hover:shadow-brand-blue/30"
              >
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
                <span>Raise Ticket</span>
              </button>

              <button
                onClick={() => navigate('/faculty/dashboard/compact')}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white font-label-sm text-label-sm font-medium transition-all"
                title="Switch to streamlined high-density compact dashboard"
              >
                <span className="material-symbols-outlined text-[16px]">density_medium</span>
                <span>Switch to Compact View</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 2: 4 KPI Metric Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
          <MetricCard
            label="Total Complaints Filed"
            value={counts.total}
            badgeText="100% Logged"
            badgeType="primary"
            subtext="Lifetime departmental requests"
            icon="inventory_2"
          />
          <MetricCard
            label="Pending Complaints"
            value={counts.pending}
            badgeText="< 30 mins remaining"
            badgeType="warning"
            subtext="Awaiting dispatch triage"
            icon="hourglass_top"
            iconBgColor="bg-[#FFFBEB]"
            iconTextColor="text-amber-500"
          />
          <MetricCard
            label="In Progress Complaints"
            value={counts.active}
            badgeText="2 Techs Deployed"
            badgeType="info"
            subtext="Active on-site resolution"
            icon="engineering"
            iconBgColor="bg-[#EFF6FF]"
            iconTextColor="text-brand-blue"
          />
          <MetricCard
            label="Resolved Complaints"
            value={counts.resolved}
            badgeText="100% Satisfaction"
            badgeType="success"
            subtext="Closed with verified signoff"
            icon="task_alt"
            iconBgColor="bg-[#ECFDF5]"
            iconTextColor="text-emerald-500"
          />
        </section>

        {/* Section 3: Quick Action Cards (4-Column Grid) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
          {/* Card 1: Raise New Complaint */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => setIsRaiseModalOpen(true)}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">add_alert</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-brand-blue text-white font-semibold">
                  Express
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-brand-blue transition-colors">
                Raise New Complaint
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Report lab, classroom or infrastructure issues with geo-tags and priority.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-brand-blue mt-space-md">
              <span>Create Ticket</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

          {/* Card 2: Track My Complaints */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => navigate('/faculty/complaints')}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-cyan-50 flex items-center justify-center text-cyan-600 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">manage_search</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1E40AF] font-semibold">
                  {counts.open} Open
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-cyan-600 transition-colors">
                Track My Complaints
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Live telemetry, technician assignment & SLA tracking for filed requests.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-cyan-600 mt-space-md">
              <span>View History</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

          {/* Card 3: Explore Campus */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => navigate('/explore-campus')}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">view_in_ar</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                  3D Twin
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-emerald-700 transition-colors">
                Explore Campus
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                3D digital twin, room availability & GIS wayfinding across academic halls.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-emerald-700 mt-space-md">
              <span>Open Spatial Map</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

          {/* Card 4: Find Faculty */}
          <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
            onClick={() => navigate('/directory/faculty')}
            className="group relative rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">badge</span>
                </div>
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold">
                  Directory
                </span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-purple-700 transition-colors">
                Find Faculty
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Department directory, office locations & consultation hours exchange.
              </p>
            </div>
            <div className="flex items-center gap-2 font-label-md text-label-md font-semibold text-purple-700 mt-space-md">
              <span>Browse Colleagues</span>
              <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>
        </section>

        {/* Section 4: Main Content Split Grid (8 cols Left / 4 cols Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT COLUMN (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg min-w-0">
            {/* Table: My Service Requests & Facility Tickets */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col gap-space-md">
              {/* Header with Tabs & Search */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm border-b border-outline-variant/20 pb-space-sm">
                <div>
                  <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    My Service Requests & Facility Tickets
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Real-time status of equipment and lab infrastructure maintenance
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-3 py-1 rounded-md font-label-sm text-label-sm font-semibold transition-all ${
                      activeTab === 'all'
                        ? 'bg-brand-blue text-white shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    All ({counts.total})
                  </button>
                  <button
                    onClick={() => setActiveTab('active')}
                    className={`px-3 py-1 rounded-md font-label-sm text-label-sm font-semibold transition-all ${
                      activeTab === 'active'
                        ? 'bg-brand-blue text-white shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Active ({counts.open})
                  </button>
                  <button
                    onClick={() => setActiveTab('resolved')}
                    className={`px-3 py-1 rounded-md font-label-sm text-label-sm font-semibold transition-all ${
                      activeTab === 'resolved'
                        ? 'bg-brand-blue text-white shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Resolved ({counts.resolved})
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="flex items-center justify-between gap-3">
                <div className="max-w-md w-full">
                  <SearchInput
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClear={() => setSearchQuery('')}
                    placeholder="Search by ticket ID, issue or lab..."
                  />
                </div>
                <Button
                  variant="brand"
                  size="sm"
                  icon="add"
                  onClick={() => setIsRaiseModalOpen(true)}
                >
                  Raise Ticket
                </Button>
              </div>

              {/* Table */}
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant/30 bg-surface-container-low/50">
                      <th className="py-3 px-4 font-label-md text-label-md font-semibold text-on-surface">
                        Ticket ID & Issue
                      </th>
                      <th className="py-3 px-3 font-label-md text-label-md font-semibold text-on-surface hidden sm:table-cell">
                        Category
                      </th>
                      <th className="py-3 px-3 font-label-md text-label-md font-semibold text-on-surface hidden md:table-cell">
                        Location
                      </th>
                      <th className="py-3 px-3 font-label-md text-label-md font-semibold text-on-surface">
                        Status & Dispatch
                      </th>
                      <th className="py-3 px-4 font-label-md text-label-md font-semibold text-on-surface text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 font-body-sm text-body-sm text-on-surface">
                    {filteredTickets.length > 0 ? (
                      filteredTickets.slice((pageNo - 1) * 4, pageNo * 4).map((ticket) => (
                        <tr key={ticket.id} className="hover:bg-surface-container-low/40 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-brand-blue">
                                  {ticket.ticketId}
                                </span>
                                {ticket.priority === 'Critical' && (
                                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-red-100 text-red-700 font-bold uppercase">
                                    Critical
                                  </span>
                                )}
                              </div>
                              <span className="font-label-md text-label-md font-medium text-on-surface mt-0.5">
                                {ticket.issue}
                              </span>
                              <span className="text-[11px] text-on-surface-variant sm:hidden mt-0.5">
                                {ticket.category} · {ticket.location}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 hidden sm:table-cell">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-medium">
                              {ticket.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-on-surface-variant hidden md:table-cell">
                            {ticket.location}
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex flex-col gap-1">
                              <StatusBadge status={ticket.status} size="sm" />
                              <span className="text-[11px] text-on-surface-variant">
                                {ticket.dispatchInfo}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setSelectedTicket(ticket)}
                              className="px-3 py-1 rounded-lg text-xs font-semibold text-brand-blue bg-brand-blue/10 hover:bg-brand-blue hover:text-white transition-all"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-on-surface-variant font-body-sm">
                          No service tickets found matching your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination */}
              <div className="flex items-center justify-between border-t border-outline-variant/20 pt-space-sm font-label-sm text-label-sm text-on-surface-variant">
                <span>Showing {filteredTickets.length} of {facultyTicketsData.length} records</span>
                <div className="flex items-center gap-1">
                  <button className="p-2" disabled={pageNo === 1} onClick={() => setPage(pageNo - 1)}>Prev</button>
                  <span>{pageNo} / {pageCount}</span>
                  <button className="p-2" disabled={pageNo === pageCount} onClick={() => setPage(pageNo + 1)}>Next</button>
                </div>
              </div>
            </div>

            {/* Campus Navigation & Building Directory Preview */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col gap-space-md">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[22px]">layers</span>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                      Campus Navigation & Building Directory
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Multi-level spatial directory with live occupancy and route vectors
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
                  <span className="px-2.5 py-1 text-xs font-semibold text-brand-blue bg-white rounded shadow-xs">
                    Floorplans (L1–L5)
                  </span>
                </div>
              </div>

              <SpatialMapPreview onSearch={(q) => navigate(`/navigation/directory?q=${encodeURIComponent(q)}`)} />
            </div>
          </div>

          {/* RIGHT COLUMN (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
            {/* Next Lecture & Lab Readiness Card */}
            <div className="rounded-xl bg-gradient-to-br from-surface-container-lowest to-surface-container-low p-space-lg shadow-sm border border-brand-blue/30 flex flex-col space-y-3">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[20px]">school</span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Next Lecture Readiness
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  Ready
                </span>
              </div>

              <div>
                <p className="font-label-md text-label-md font-bold text-on-surface">
                  CS-702: Wireless Mesh Sensor Networks
                </p>
                <div className="flex items-center gap-2 text-xs text-on-surface-variant mt-1">
                  <span className="material-symbols-outlined text-[15px] text-brand-blue">schedule</span>
                  <span>Today @ 11:30 AM – 01:00 PM</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-on-surface-variant mt-1">
                  <span className="material-symbols-outlined text-[15px] text-brand-blue">pin_drop</span>
                  <span>Gates Hall · Room 301 (Auditorium 2)</span>
                </div>
              </div>

              {/* Lab Telemetry Checkpoints */}
              <div className="space-y-2 pt-2 border-t border-outline-variant/20">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Optoma Laser Projector
                  </span>
                  <span className="font-semibold text-emerald-700">Online · HDMI 1</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Smart Interactive Display
                  </span>
                  <span className="font-semibold text-emerald-700">Calibrated</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    32 Lab Workstations
                  </span>
                  <span className="font-semibold text-emerald-700">Synced (VLAN 4)</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-500" />
                    Room Microclimate (AQI 28)
                  </span>
                  <span className="font-semibold text-cyan-700">22.4°C · Optimal</span>
                </div>
              </div>
            </div>

            {/* University Announcements Card */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[20px]">campaign</span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    University Announcements
                  </h3>
                </div>
                <button
                  onClick={() => navigate('/announcements')}
                  className="text-xs text-brand-blue font-semibold hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="divide-y divide-outline-variant/15 space-y-3">
                <div className="pt-3 first:pt-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-blue-50 text-brand-blue font-semibold">
                      Academic Notice
                    </span>
                    <span className="text-[11px] text-on-surface-variant">Today, 08:30 AM</span>
                  </div>
                  <h4 className="font-label-md text-label-md font-semibold text-on-surface hover:text-brand-blue cursor-pointer leading-tight">
                    End-Semester Grade Submission Guidelines & ERP Portal Timelines
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                    Faculty members are requested to lock all internal assessment scores before March 15th at 23:59 hrs.
                  </p>
                </div>

                <div className="pt-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold">
                      Facility & Maintenance
                    </span>
                    <span className="text-[11px] text-on-surface-variant">Yesterday</span>
                  </div>
                  <h4 className="font-label-md text-label-md font-semibold text-on-surface hover:text-brand-blue cursor-pointer leading-tight">
                    Scheduled High-Voltage Substation Maintenance in North Quad Labs
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                    Secondary backup generators will maintain essential equipment; cleanrooms will operate on low-power mode.
                  </p>
                </div>

                <div className="pt-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold">
                      Research Grants
                    </span>
                    <span className="text-[11px] text-on-surface-variant">Feb 19</span>
                  </div>
                  <h4 className="font-label-md text-label-md font-semibold text-on-surface hover:text-brand-blue cursor-pointer leading-tight">
                    National Science & Technology Innovation Grant Proposals Open
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                    Submission window for multidisciplinary AI & robotics infrastructure proposals is open through April 30.
                  </p>
                </div>
              </div>
            </div>

            {/* Today's Consultation Schedule Card */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-3">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-600 text-[20px]">event_available</span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Consultations Today
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold">
                  3 Booked
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-label-md font-semibold text-on-surface">
                      Marcus Campbell (Ph.D.)
                    </p>
                    <p className="text-xs text-on-surface-variant">Sensor Fusion Thesis Review</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-1 rounded">
                    14:00
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-label-md font-semibold text-on-surface">
                      Sarah Jenkins (B.Tech '26)
                    </p>
                    <p className="text-xs text-on-surface-variant">VLSI Lab Experiment Signoff</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-1 rounded">
                    14:45
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-label-md font-semibold text-on-surface">
                      Liam Patel (M.Tech)
                    </p>
                    <p className="text-xs text-on-surface-variant">Graduate Research Review</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-1 rounded">
                    15:30
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Activity & Status Logs */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-3">
              <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-3">
                <span className="material-symbols-outlined text-slate-500 text-[20px]">history</span>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Recent Activity Logs
                </h3>
              </div>

              <div className="space-y-3 text-xs text-on-surface-variant">
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-brand-blue mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-on-surface">Work order #CMP-1028 assigned</p>
                    <p className="text-[11px]">Assigned to Marcus Campbell (HVAC & Electrical) · 42m ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-on-surface">Lab B-12 Power Socket resolved</p>
                    <p className="text-[11px]">Closed by Vikram Singh · Feb 15</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-on-surface">Gates 301 Reserved for CS-702</p>
                    <p className="text-[11px]">Classroom equipment verified online · 08:00 AM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Raise Ticket Modal */}
      <Modal
        isOpen={isRaiseModalOpen}
        onClose={() => setIsRaiseModalOpen(false)}
        title="Raise Departmental Service Ticket"
        subtitle="Priority reporting for laboratory and lecture hall infrastructure disruptions"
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
            <label className="font-label-md text-label-md font-semibold text-on-surface block mb-1">
              Issue Category
            </label>
            <select name="category" className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue">
              <option>Lab Equipment & Microelectronics</option>
              <option>HVAC & Cleanroom Climate</option>
              <option>Classroom Audiovisual / Smart Podium</option>
              <option>Electrical / Power Outlets</option>
              <option>Network & High-Speed Switch</option>
            </select>
          </div>

          <div>
            <label className="font-label-md text-label-md font-semibold text-on-surface block mb-1">
              Facility / Room Location
            </label>
            <input name="location"
              type="text"
              defaultValue="Science Complex · Suite 402 / Lab B-12"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label className="font-label-md text-label-md font-semibold text-on-surface block mb-1">
              Urgency Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center gap-2 p-2 rounded-lg border border-outline-variant/40 cursor-pointer hover:bg-surface-container-low">
                <input type="radio" name="priority" value="Standard" defaultChecked className="text-brand-blue" />
                <span className="text-xs font-semibold">Standard</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-lg border border-outline-variant/40 cursor-pointer hover:bg-surface-container-low">
                <input type="radio" name="priority" value="High" className="text-brand-blue" />
                <span className="text-xs font-semibold text-amber-600">High</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-lg border border-outline-variant/40 cursor-pointer hover:bg-surface-container-low">
                <input type="radio" name="priority" value="Emergency" className="text-brand-blue" />
                <span className="text-xs font-semibold text-red-600">Emergency</span>
              </label>
            </div>
          </div>

          <div>
            <label className="font-label-md text-label-md font-semibold text-on-surface block mb-1">
              Issue Description
            </label>
            <textarea name="description"
              rows={3}
              placeholder="Provide exact details of failure, equipment serial tag, and safety precautions..."
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
            />
          </div>
        </div>
      </form>
      </Modal>

      {/* Modal 2: Reserve Lab / Hall Modal */}
      <Modal
        isOpen={isReserveModalOpen}
        onClose={() => setIsReserveModalOpen(false)}
        title="Reserve Academic Lab or Lecture Hall"
        subtitle="Demo reservations in this tab only. No external booking will be made."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsReserveModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              icon="event"
              type="submit" form="reserve-space"
            >
              Confirm Reservation
            </Button>
          </>
        }
      >
        <ReservationForm close={() => setIsReserveModalOpen(false)} />
      </Modal>

      {/* Modal 3: Ticket Details Drawer/Modal */}
      {selectedTicket && (
        <Modal
          isOpen={!!selectedTicket}
          onClose={() => setSelectedTicket(null)}
          title={`Ticket Details: ${selectedTicket.ticketId}`}
          subtitle={`Reported on ${selectedTicket.reportedAt}`}
          footer={
            <Button variant="secondary" onClick={() => setSelectedTicket(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
              <span className="font-label-md text-label-md font-semibold text-on-surface">Status</span>
              <StatusBadge status={selectedTicket.status} />
            </div>

            <div>
              <span className="font-label-md text-label-md font-semibold text-on-surface block">Issue</span>
              <p className="font-body-md text-body-md text-on-surface mt-1">{selectedTicket.issue}</p>
            </div>

            <div>
              <span className="font-label-md text-label-md font-semibold text-on-surface block">Description</span>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                {selectedTicket.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant block">Category</span>
                <span className="font-semibold text-on-surface">{selectedTicket.category}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant block">Location</span>
                <span className="font-semibold text-on-surface">{selectedTicket.location}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant block">Technician</span>
                <span className="font-semibold text-on-surface">{selectedTicket.technician?.name || 'Pending assignment'}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant block">Dispatch Telemetry</span>
                <span className="font-semibold text-brand-blue">{selectedTicket.dispatchInfo}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </PortalLayout>
  );
};
export default FacultyDashboardPage;
