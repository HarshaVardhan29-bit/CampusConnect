import { notify } from '../../demo/messages';
import { assignOrder, createTicket, orders } from '../../demo/tickets';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { MetricCard } from '../../components/common/MetricCard';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { mockTechnicians, mockDepartmentHealth } from '../../mock/maintenance';
import { Technician, TechnicianStatus } from '../../types/maintenance';

export const SupervisorDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [rosterTab, setRosterTab] = useState<'All' | 'Available' | 'On Duty' | 'Busy'>('All');
  const [technicians, setTechnicians] = useState<Technician[]>(mockTechnicians);

  // Modals
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [isSlaReportModalOpen, setIsSlaReportModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [assigningTicket, setAssigningTicket] = useState<{ id: string; name: string } | null>(null);

  // Filter technicians
  const filteredTechs = technicians.filter((t) => {
    if (rosterTab === 'Available') return t.status === 'Available';
    if (rosterTab === 'On Duty') return t.status === 'On Duty';
    if (rosterTab === 'Busy') return t.status === 'Busy';
    return true;
  });

  const workOrders = orders.use();
  const urgent = workOrders.filter(o => o.status !== 'Resolved' && (o.priority === 'Critical' || o.status === 'Rejected'));
  const [notice, setNotice] = useState('');
  const handleAssignTech = (techId: string) => {
    const technician = technicians.find(t => t.id === techId);
    if (!technician || !assigningTicket) return;
    assignOrder(assigningTicket.id, technician.name);
    setNotice(assigningTicket.id + ' assigned to ' + technician.name + ' in the demo queue.');
    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === techId
          ? { ...t, activeTickets: t.activeTickets + 1, status: 'Busy' as TechnicianStatus }
          : t
      )
    );
    setAssigningTicket(null);
  };

  return (
    <PortalLayout
      role="supervisor"
      activePath="/maintenance/supervisor"
      onNavigate={(path) => navigate(path)}
      pageTitle="Maintenance Operations Command"
      breadcrumbs={['CampusConnect', 'Maintenance Operations', 'Supervisor Console']}
      userName="Marcus Campbell"
      userSubtitle="Operations Supervisor · #SUP-104"
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {notice && <p role="status" className="p-3 rounded-xl bg-blue-50 text-blue-900">{notice}</p>}
        {/* Section 1: Institutional Command Header */}
        <section className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-brand-dark via-[#162137] to-[#1e293b] p-space-lg lg:p-space-xl text-white shadow-xl">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-brand-blue/20 blur-3xl pointer-events-none" />
          <div className="absolute right-1/3 -bottom-24 w-80 h-80 rounded-full bg-red-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-lg">
            {/* Left side: Supervisor identity & metrics */}
            <div className="flex flex-col max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 mb-space-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md font-label-sm text-label-sm text-brand-cyan tracking-wider uppercase font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_#22D3EE]" />
                  SUPERVISOR OPERATIONS • #SUP-104
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-label-sm text-label-sm font-medium border border-emerald-500/30">
                  Supervisor Active (Day Shift 07:00 – 19:00)
                </span>
              </div>

              <h1 className="font-headline-lg text-headline-lg lg:font-display-lg lg:text-display-lg text-white font-bold tracking-tight">
                Operations Command & Escalations
              </h1>
              <p className="font-body-md text-body-md text-slate-300 mt-space-xs leading-relaxed">
                Central Campus Facilities & Infrastructure monitoring 142 facilities across 4 quadrants. Real-time SLA breach prevention active.
              </p>

              {/* Status Chips */}
              <div className="flex flex-wrap items-center gap-space-sm mt-space-md">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-brand-cyan text-[18px]">domain</span>
                  <span className="font-label-md text-label-md text-white">
                    Monitored: <span className="text-brand-cyan font-semibold">142 Facilities</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-emerald-300 text-[18px]">timer</span>
                  <span className="font-label-md text-label-md text-white">
                    Avg Dispatch: <span className="font-semibold text-emerald-300">14.2 min</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-white">
                  <span className="material-symbols-outlined text-red-400 text-[18px]">crisis_alert</span>
                  <span className="font-label-md text-label-md">
                    Escalations: <span className="font-bold text-red-300">{urgent.length} for review</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right side: Top Supervisor Actions */}
            <div className="flex flex-wrap xl:flex-col gap-3 w-full xl:w-auto min-w-[220px]">
              <button
                onClick={() => setIsBroadcastModalOpen(true)}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-label-md text-label-md font-semibold backdrop-blur-sm transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">campaign</span>
                <span>Broadcast Notice</span>
              </button>

              <button
                onClick={() => setIsSlaReportModalOpen(true)}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-label-md text-label-md font-semibold backdrop-blur-sm transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">download</span>
                <span>Daily SLA Report</span>
              </button>

              <button
                onClick={() => setIsEmergencyModalOpen(true)}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-label-md text-label-md font-bold transition-all shadow-lg shadow-red-600/30"
              >
                <span className="material-symbols-outlined text-[20px]">bolt</span>
                <span>Dispatch Emergency Order</span>
              </button>

              <button
                onClick={() => navigate('/maintenance/staff')}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white font-label-sm text-label-sm font-medium transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">engineering</span>
                <span>Switch to Field Staff View</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 2: 4 Primary Operations KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
          <MetricCard
            label="Total Active Inflow"
            value={workOrders.filter(o => o.status !== 'Resolved').length}
            badgeText="Today: +5"
            badgeType="primary"
            subtext="Tickets logged campus-wide"
            icon="inbox"
          />
          <MetricCard
            label="Critical Escalations"
            value={urgent.length}
            badgeText="Immediate Action"
            badgeType="danger"
            subtext="Breaching SLA thresholds"
            icon="warning"
            iconBgColor="bg-red-50"
            iconTextColor="text-red-600"
          />
          <MetricCard
            label="Mean Time to Dispatch"
            value="14.2m"
            badgeText="< 20m target"
            badgeType="info"
            subtext="Triage to field tech handshake"
            icon="schedule"
            iconBgColor="bg-[#EFF6FF]"
            iconTextColor="text-brand-blue"
          />
          <MetricCard
            label="Campus SLA Adherence"
            value="98.4%"
            badgeText="Optimal"
            badgeType="success"
            subtext="Within committed response SLAs"
            icon="verified"
            iconBgColor="bg-[#ECFDF5]"
            iconTextColor="text-emerald-500"
          />
        </section>

        {/* Section 3: Critical Escalations & SLA Breaches (3 Urgent Cards) */}
        <section className="p-space-lg rounded-xl bg-surface-container-lowest border border-red-200/80 shadow-sm flex flex-col gap-space-md">
          <div className="flex items-center justify-between border-b border-red-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-red-600 text-[24px]">crisis_alert</span>
              <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Critical orders & escalations ({urgent.length})
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold animate-pulse">
              Requires Direct Intervention
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-md">
            {urgent.length === 0 && <p>No urgent orders.</p>}
              {urgent.map(o => <article key={o.ticketId} className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 flex flex-col gap-2">
                <div className="flex gap-2 justify-between flex-wrap text-xs text-rose-700 font-bold">
                  <span>{o.ticketId}</span><span>{o.status === 'Rejected' ? 'Needs review' : o.status}</span>
                </div>
                <h3 className="font-bold">{o.title}</h3>
                <p className="text-sm">{o.location}</p>
                <p className="text-xs text-slate-600">{o.note || o.description}</p>
                <p className="text-xs mt-auto">{o.assignedTo || 'Unassigned'} · {o.category}</p>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="brand" size="sm" onClick={() => setAssigningTicket({ id:o.ticketId, name:o.title })}>
                    {o.assignedTo ? 'Reassign' : 'Direct assign'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={()=>navigate('/maintenance/work-orders?ticket='+encodeURIComponent(o.ticketId))}>View order</Button>
                </div>
              </article>)}
              
          </div>
        </section>

        {/* Section 4: Main Content Split Grid (8 cols Left / 4 cols Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT: Field Maintenance Staff & Availability (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg min-w-0">
            {/* Table */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col gap-space-md">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[22px]">badge</span>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                      Field Maintenance Staff & Availability
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Real-time squad status, workload distribution, and direct dispatch controls
                    </p>
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
                  {(['All', 'Available', 'On Duty', 'Busy'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setRosterTab(tab)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                        rosterTab === tab
                          ? 'bg-brand-blue text-white shadow-xs'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant/20 bg-surface-container-low/50">
                      <th className="py-3 px-3 font-semibold text-on-surface">Technician</th>
                      <th className="py-3 px-2 font-semibold text-on-surface">Squad</th>
                      <th className="py-3 px-2 font-semibold text-on-surface">Status</th>
                      <th className="py-3 px-2 font-semibold text-on-surface text-center">Active</th>
                      <th className="py-3 px-2 font-semibold text-on-surface text-center">Done</th>
                      <th className="py-3 px-3 font-semibold text-on-surface text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/15">
                    {filteredTechs.map((tech) => (
                      <tr key={tech.id} className="hover:bg-surface-container-low/40 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-brand-blue/15 text-brand-blue font-bold flex items-center justify-center shrink-0">
                              {tech.initials}
                            </div>
                            <div>
                              <p className="font-semibold text-on-surface">{tech.name}</p>
                              <p className="text-[11px] text-on-surface-variant">
                                {tech.employeeId} · {tech.roleTitle}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface font-medium">
                            {tech.squad}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-semibold ${
                              tech.status === 'Available'
                                ? 'bg-emerald-100 text-emerald-800'
                                : tech.status === 'On Duty'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                tech.status === 'Available'
                                  ? 'bg-emerald-600'
                                  : tech.status === 'On Duty'
                                  ? 'bg-blue-600'
                                  : 'bg-amber-600'
                              }`}
                            />
                            {tech.status}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center font-bold text-on-surface">
                          {tech.activeTickets}
                        </td>
                        <td className="py-3 px-2 text-center font-bold text-emerald-700">
                          {tech.completedToday}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => {
                              setNotice(tech.name + ' · Demo radio extension ' + tech.phoneExt);
                            }}
                            className="px-2.5 py-1 rounded text-xs font-semibold text-brand-blue hover:bg-brand-blue/10 border border-brand-blue/30 transition-all"
                          >
                            {tech.status === 'Busy' ? 'Reassign' : 'Assign'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-on-surface-variant border-t border-outline-variant/20 pt-2">
                <span>Total Active Field Personnel: {technicians.length}</span>
                <span>Squad Lead Dispatch Desk: Ext 4000</span>
              </div>
            </div>

            {/* Operational Velocity & Inflow Trends Card */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col gap-space-md">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[20px]">trending_up</span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Operational Velocity & Inflow Trends (24h)
                  </h3>
                </div>
                <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  94.6% Within SLA Target
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <span className="text-xs text-on-surface-variant block">Average Triage Time</span>
                  <span className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1 block">
                    8.4 min
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold">-2.1m vs yesterday</span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <span className="text-xs text-on-surface-variant block">Mean Time to Resolve</span>
                  <span className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1 block">
                    42.8 min
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold">Optimal Range</span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <span className="text-xs text-on-surface-variant block">First-Time Fix Rate</span>
                  <span className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1 block">
                    91.3%
                  </span>
                  <span className="text-[10px] text-brand-blue font-semibold">Campus Benchmark</span>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <span className="text-xs text-on-surface-variant block">Re-opened Tickets</span>
                  <span className="font-headline-sm text-headline-sm font-bold text-on-surface mt-1 block">
                    0.4%
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold">Exceptional Quality</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Department Queue Health & Diagnostics (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
            {/* Department Queue Health */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[20px]">health_and_safety</span>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Department Queue Health
                  </h3>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="space-y-3">
                {mockDepartmentHealth.map((dept) => (
                  <div key={dept.department} className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`material-symbols-outlined text-[18px] ${dept.color}`}>
                          {dept.icon}
                        </span>
                        <span className="font-label-md text-label-md font-semibold text-on-surface">
                          {dept.department}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {dept.slaRate} SLA
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-on-surface-variant">
                      <span>Active: <strong className="text-on-surface">{dept.active}</strong></span>
                      <span>Pending: <strong className="text-amber-600">{dept.pending}</strong></span>
                      <span>Resolved: <strong className="text-emerald-600">{dept.resolved}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Escalation Engine Diagnostics */}
            <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col space-y-3">
              <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-3">
                <span className="material-symbols-outlined text-purple-600 text-[20px]">smart_toy</span>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Escalation Engine Diagnostics
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
                  <span className="text-on-surface font-medium">Automated SLA Triggers</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    ACTIVE (10s sync)
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
                  <span className="text-on-surface font-medium">SMS/Radio Field Bridge</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    ONLINE (Relay 4)
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
                  <span className="text-on-surface font-medium">Auto-Triage Rule Engine</span>
                  <span className="font-bold text-brand-blue">v2.4 GeoRoute</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Broadcast Notice */}
      <Modal
        isOpen={isBroadcastModalOpen}
        onClose={() => setIsBroadcastModalOpen(false)}
        title="Broadcast Campus Operations Notice"
        subtitle="Posts a demo alert to the selected roles in this tab."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsBroadcastModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              icon="send"
              onClick={() => {
                const form = document.getElementById('notice-form') as HTMLFormElement;
                if (!form.reportValidity()) return;
                const data = new FormData(form);
                const audience = data.get('audience');
                const title = String(data.get('headline')), summary = String(data.get('summary'));
                notify('staff', title, summary);
                if (audience !== 'staff') notify('faculty', title, summary);
                if (audience === 'all') notify('student', title, summary);
                setNotice('Demo notification added for ' + audience + '.');
                setIsBroadcastModalOpen(false);
              }}
            >
              Publish Broadcast
            </Button>
          </>
        }
      >
        <form id="notice-form" onSubmit={e => e.preventDefault()}><div className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-on-surface block mb-1">Target Audience</label>
            <select name="audience" className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40">
              <option value="all">All students, faculty and staff</option>
                <option value="faculty and staff">Faculty and staff</option>
                <option value="staff">Maintenance staff</option>
              </select>
          </div>
          <div>
            <label className="font-semibold text-on-surface block mb-1">Notice Headline</label>
            <input required name="headline"
              type="text"
              defaultValue="Scheduled Micro-Grid Sensor Array Firmware Update"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm"
            />
          </div>
          <div>
            <label className="font-semibold text-on-surface block mb-1">Message Content</label>
            <textarea required name="summary"
              rows={3}
              defaultValue="Campus IoT nodes in Block B and Gates Hall will undergo calibration at 02:00 AM tonight."
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm"
            />
          </div>
        </div>
      </form>
      </Modal>

      {/* Modal 2: Daily SLA Report */}
      <Modal
        isOpen={isSlaReportModalOpen}
        onClose={() => setIsSlaReportModalOpen(false)}
        title="Campus Daily SLA Compliance Report"
        subtitle="Generated for Facilities Operations Director & Campus Dean"
        footer={
          <Button variant="brand" icon="download" onClick={() => setIsSlaReportModalOpen(false)}>
            Export PDF Report
          </Button>
        }
      >
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
            <span className="font-bold text-emerald-900 block text-sm">Overall SLA Rating: 98.4%</span>
            <p className="text-emerald-700 mt-1">Total closed tickets: 34 · Average resolution time: 42.8 min</p>
          </div>
          <div className="divide-y divide-outline-variant/20">
            <div className="py-2 flex justify-between">
              <span>Electrical Squad SLA</span>
              <strong className="text-emerald-700">98.4% (14/14)</strong>
            </div>
            <div className="py-2 flex justify-between">
              <span>HVAC Operations SLA</span>
              <strong className="text-emerald-700">95.2% (10/11)</strong>
            </div>
            <div className="py-2 flex justify-between">
              <span>Plumbing & Fire SLA</span>
              <strong className="text-emerald-700">99.1% (8/8)</strong>
            </div>
            <div className="py-2 flex justify-between">
              <span>IT & Mesh Network SLA</span>
              <strong className="text-emerald-700">99.5% (11/11)</strong>
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal 3: Emergency Work Order */}
      <Modal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        title="Dispatch Emergency Work Order"
        subtitle="Creates a critical work order for this demo. No emergency services are contacted."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsEmergencyModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              icon="bolt"
              onClick={() => {
                const form = document.getElementById('emergency-form') as HTMLFormElement;
                if (!form.reportValidity()) return;
                const data = new FormData(form);
                const id = createTicket('supervisor', {title:'Critical facilities request', location:String(data.get('location')), description:String(data.get('summary')), priority:'Critical',category:'Facilities'});
                if (!id) return;
                setNotice(id + ' added to the demo queue.');
                setIsEmergencyModalOpen(false);
              }}
            >
              Confirm Emergency Dispatch
            </Button>
          </>
        }
      >
        <form id="emergency-form" onSubmit={e => e.preventDefault()}><div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Emergency Level</label>
            <div className="p-2.5 rounded-lg bg-red-100 text-red-900 font-bold">
              Level 1: Critical Infrastructure Disruption / Safety Risk
            </div>
          </div>
          <div>
            <label className="font-semibold block mb-1">Affected Complex & Floor</label>
            <input required name="location"
              type="text"
              defaultValue="Science Complex · Main Substation Transformer Vault"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Immediate Safety Action Required</label>
            <textarea required name="summary"
              rows={3}
              placeholder="Specify isolation procedures, required PPE, and squad assignments..."
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40"
            />
          </div>
        </div>
      </form>
      </Modal>

      {/* Modal 4: Direct Assign Tech */}
      {assigningTicket && (
        <Modal
          isOpen={!!assigningTicket}
          onClose={() => setAssigningTicket(null)}
          title={`Direct Assign: ${assigningTicket.id}`}
          subtitle={`Select certified on-duty field technician for ${assigningTicket.name}`}
          footer={
            <Button variant="secondary" onClick={() => setAssigningTicket(null)}>
              Cancel
            </Button>
          }
        >
          <div className="space-y-2 text-xs">
            <span className="font-semibold block text-on-surface mb-2">Available Squad Technicians:</span>
            {technicians
              .filter((t) => t.status === 'Available' || t.status === 'On Duty')
              .map((tech) => (
                <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
                  key={tech.id}
                  onClick={() => handleAssignTech(tech.id)}
                  className="p-2.5 rounded-lg border border-outline-variant/30 hover:border-brand-blue hover:bg-brand-blue/5 cursor-pointer flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-brand-blue/15 text-brand-blue font-bold flex items-center justify-center text-xs">
                      {tech.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-on-surface">{tech.name}</p>
                      <p className="text-[11px] text-on-surface-variant">
                        {tech.squad} · {tech.roleTitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-brand-blue font-semibold">Assign &gt;</span>
                </div>
              ))}
          </div>
        </Modal>
      )}
    </PortalLayout>
  );
};
export default SupervisorDashboardPage;
