import { AttachmentPicker } from '../../components/shared/AttachmentPicker';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { orders, updateOrder } from '../../demo/tickets';
import { useSearchParams } from 'react-router-dom';
import { MaintenanceWorkOrder } from '../../types/maintenance';

export const StaffDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [isOnDuty, setIsOnDuty] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const workOrders = orders.use();
  const [params] = useSearchParams();
  const target = workOrders.find(o => o.ticketId === params.get('ticket'));

  // Modal states
  const [acceptingOrder, setAcceptingOrder] = useState<MaintenanceWorkOrder | null>(target?.status === 'Pending' ? target : null);
  const [rejectingOrder, setRejectingOrder] = useState<MaintenanceWorkOrder | null>(null);
  const [resolvingOrder, setResolvingOrder] = useState<MaintenanceWorkOrder | null>(target?.status === 'In Progress' ? target : null);
  const [inspectingOrder, setInspectingOrder] = useState<MaintenanceWorkOrder | null>(null);

  // Form states for modals
  const [rejectReason, setRejectReason] = useState('Requires parts currently backordered');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [evidence, setEvidence] = useState<string[]>([]);
  const [parts, setParts] = useState('');
  const [etaSelected, setEtaSelected] = useState('15 mins');

  // Filter incoming pending orders
  const pendingOrders = workOrders.filter(
    (wo) => wo.status === 'Pending' && (selectedCategory === 'All' || wo.category === selectedCategory)
  );

  // Active accepted tasks
  const activeTasks = workOrders.filter((wo) => wo.status === 'In Progress');

  // Handle Accept
  const handleAcceptOrder = () => {
    if (!acceptingOrder) return;
    updateOrder(acceptingOrder.ticketId, { status: 'In Progress', assignedTo: 'Marcus Campbell', progressPercent: 20, note: 'ETA ' + etaSelected });
    setAcceptingOrder(null);
  };

  // Handle Reject
  const handleRejectOrder = () => {
    if (!rejectingOrder) return;
    updateOrder(rejectingOrder.ticketId, { status: 'Rejected', note: rejectReason });
    setRejectingOrder(null);
  };

  // Handle Resolve
  const handleResolveOrder = () => {
    if (!resolvingOrder) return;
    updateOrder(resolvingOrder.ticketId, { status: 'Resolved', progressPercent: 100, note: [resolutionNotes, parts && 'Parts: ' + parts, evidence.length && 'Evidence: ' + evidence.join(', ')].filter(Boolean).join(' · ') });
    setParts(''); setEvidence([]); setResolutionNotes('');
    setResolvingOrder(null);
  };

  return (
    <PortalLayout
      role="staff"
      activePath="/maintenance/staff"
      onNavigate={(path) => navigate(path)}
      pageTitle="Maintenance Staff Operations"
      breadcrumbs={['CampusConnect', 'Maintenance Operations', 'Staff Console']}
      userName="Marcus Campbell"
      userSubtitle="Lead Field Technician · #TECH-409"
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {/* Section 1: Technician Command Header */}
        <section className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-brand-dark via-[#162137] to-[#1e293b] p-space-lg lg:p-space-xl text-white shadow-xl">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-brand-blue/20 blur-3xl pointer-events-none" />
          <div className="absolute right-1/3 -bottom-24 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-lg">
            {/* Left side: Technician status & dispatch identity */}
            <div className="flex flex-col max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 mb-space-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md font-label-sm text-label-sm text-brand-cyan tracking-wider uppercase font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_#22D3EE]" />
                  ZONE B & C HUB • #TECH-409
                </span>

                {/* Duty Toggle Pill */}
                <button
                  onClick={() => setIsOnDuty(!isOnDuty)}
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold transition-all border ${
                    isOnDuty
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-red-500/20 text-red-300 border-red-500/30'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isOnDuty ? 'bg-emerald-400 animate-ping' : 'bg-red-400'
                    }`}
                  />
                  <span>Status: {isOnDuty ? 'Online & On-Duty' : 'Off-Duty (Paused)'}</span>
                </button>
              </div>

              <h1 className="font-headline-lg text-headline-lg lg:font-display-lg lg:text-display-lg text-white font-bold tracking-tight">
                Welcome back, Maintenance Team!
              </h1>
              <p className="font-body-md text-body-md text-slate-300 mt-space-xs leading-relaxed">
                Authorized Unit: Electrical, Climate & HVAC Operations Hub (Zone B & C). Review incoming complaints and maintain SLA compliance.
              </p>

              {/* Critical Alert Banner Pill */}
              <div className="mt-space-md inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold backdrop-blur-sm">
                <span className="material-symbols-outlined text-[18px] text-amber-400">warning</span>
                <span>{workOrders.filter(o => o.priority === 'Critical' && o.status !== 'Resolved').length} critical orders open</span>
              </div>
            </div>

            {/* Right side: Top Actions & Supervisor Switcher */}
            <div className="flex flex-wrap xl:flex-col gap-3 w-full xl:w-auto min-w-[220px]">
              <button
                onClick={() => navigate('/maintenance/supervisor')}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-label-md text-label-md font-semibold backdrop-blur-sm transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">supervisor_account</span>
                <span>Supervisor View</span>
              </button>

              <button
                onClick={() => {
                  const urgent = workOrders.find((w) => w.priority === 'Critical' && w.status === 'Pending');
                  if (!isOnDuty) return alert('Resume duty to accept a work order.');
                if (urgent) setAcceptingOrder(urgent);
                  else alert('No urgent pending orders.');
                }}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-brand-dark font-label-md text-label-md font-bold transition-all shadow-lg shadow-amber-500/20"
              >
                <span className="material-symbols-outlined text-[20px]">bolt</span>
                <span>Immediate Action</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 2: Operational KPI Metric Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
          <MetricCard
            label="Total orders"
            value={workOrders.length}
            badgeText="Queue"
            badgeType="primary"
            subtext="Tickets currently assigned"
            icon="assignment"
          />
          <MetricCard
            label="Pending Acceptance"
            value={workOrders.filter(o => o.status === 'Pending').length}
            badgeText="Triage < 15m"
            badgeType="warning"
            subtext="Awaiting technician review"
            icon="schedule"
            iconBgColor="bg-[#FFFBEB]"
            iconTextColor="text-amber-500"
          />
          <MetricCard
            label="In Progress"
            value={activeTasks.length}
            badgeText="Active Dispatches"
            badgeType="info"
            subtext="On-site work underway"
            icon="handyman"
            iconBgColor="bg-[#EFF6FF]"
            iconTextColor="text-brand-blue"
          />
          <MetricCard
            label="Resolved"
            value={workOrders.filter(o => o.status === 'Resolved').length}
            badgeText="98.1% SLA"
            badgeType="success"
            subtext="Closed within SLA window"
            icon="verified"
            iconBgColor="bg-[#ECFDF5]"
            iconTextColor="text-emerald-500"
          />
        </section>

        {/* Section 3: Category Filter Toolbar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {['All', ...new Set(workOrders.map(o => o.category))].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedCategory === cat
                  ? 'bg-brand-blue text-white border-brand-blue shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/30 hover:border-outline-variant'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Section 4: Main Content Grid (Incoming Queue vs Accepted Dispatches) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT: Incoming Complaints Queue (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-space-md min-w-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-brand-blue text-[22px]">inbox</span>
                <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  New Incoming Complaints ({pendingOrders.length})
                </h2>
              </div>
              <span className="text-xs text-on-surface-variant">Auto-refresh active</span>
            </div>

            {/* List of Incoming Cards */}
            <div className="space-y-3">
              {pendingOrders.length > 0 ? (
                pendingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 hover:border-brand-blue/50 shadow-xs transition-all flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                          {order.ticketId}
                        </span>
                        <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface font-medium">
                          {order.category}
                        </span>
                        {order.priority === 'Critical' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                            CRITICAL
                          </span>
                        )}
                      </div>

                      {order.slaRemaining && (
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <span className="material-symbols-outlined text-[15px]">timer</span>
                          <span>SLA: {order.slaRemaining}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="font-label-lg text-label-lg font-bold text-on-surface hover:text-brand-blue cursor-pointer">
                        {order.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                        {order.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between text-xs text-on-surface-variant pt-2 border-t border-outline-variant/20">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-slate-400">pin_drop</span>
                          {order.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-slate-400">person</span>
                          {order.reportedBy} ({order.reportedAt})
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 mt-2 sm:mt-0">
                        <button
                          onClick={() => setInspectingOrder(order)}
                          className="px-2.5 py-1 rounded text-xs font-semibold text-slate-600 hover:bg-surface-container transition-all"
                        >
                          Details
                        </button>
                        <button
                          disabled={!isOnDuty} onClick={() => setRejectingOrder(order)}
                          className="px-2.5 py-1 rounded text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition-all"
                        >
                          Reject...
                        </button>
                        <button
                          disabled={!isOnDuty} onClick={() => setAcceptingOrder(order)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold text-white bg-brand-blue hover:bg-brand-blue/90 shadow-xs transition-all"
                        >
                          <span>Review & Accept</span>
                          <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">task_alt</span>
                  <p className="font-medium text-sm">All incoming complaints for this filter have been triaged!</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Accepted Tasks & Active Dispatches (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-space-md min-w-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-[22px]">engineering</span>
                <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Active Dispatches ({activeTasks.length})
                </h2>
              </div>
              <span className="text-xs text-brand-blue font-semibold">Priority Queue</span>
            </div>

            <div className="space-y-4">
              {activeTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-space-md rounded-xl bg-surface-container-lowest border border-brand-blue/30 shadow-xs flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                        {task.ticketId}
                      </span>
                      <StatusBadge status="In Progress" size="sm" />
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Progress: {task.progressPercent || 50}%
                    </span>
                  </div>

                  <div>
                    <h3 className="font-label-lg text-label-lg font-bold text-on-surface">
                      {task.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {task.location} · Assigned to: <span className="font-semibold text-on-surface">{task.assignedTo}</span>
                    </p>
                  </div>

                  {/* Progress Checklist */}
                  {task.checklist && task.checklist.length > 0 && (
                    <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/20 space-y-2 text-xs">
                      <span className="font-semibold text-on-surface block">Resolution Checklist:</span>
                      {task.checklist.map((item) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <span
                            className={`material-symbols-outlined text-[16px] ${
                              item.completed ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          >
                            {item.completed ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <span className={item.completed ? 'line-through text-on-surface-variant' : 'text-on-surface font-medium'}>
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-brand-blue h-full rounded-full transition-all"
                      style={{ width: `${task.progressPercent || 50}%` }}
                    />
                  </div>

                  {/* Action */}
                  <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between">
                    <span className="text-xs text-on-surface-variant">SLA window: {task.slaRemaining}</span>
                    <Button
                      variant="brand"
                      size="sm"
                      icon="check_circle"
                      disabled={!isOnDuty} onClick={() => setResolvingOrder(task)}
                    >
                      Resolve Ticket
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Accept Work Order Assignment */}
      {acceptingOrder && (
        <Modal
          isOpen={!!acceptingOrder}
          onClose={() => setAcceptingOrder(null)}
          title="Accept Work Order Assignment"
          subtitle={`Assign ticket ${acceptingOrder.ticketId} to your on-duty dispatch roster`}
          footer={
            <>
              <Button variant="ghost" onClick={() => setAcceptingOrder(null)}>
                Cancel
              </Button>
              <Button
                variant="brand"
                icon="check_circle"
                onClick={handleAcceptOrder}
              >
                Accept & Dispatch
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-surface-container-low space-y-1">
              <span className="font-bold text-on-surface text-sm block">{acceptingOrder.title}</span>
              <p className="text-on-surface-variant">{acceptingOrder.location}</p>
              <p className="text-on-surface-variant">Priority: <span className="font-bold text-red-600">{acceptingOrder.priority}</span></p>
            </div>

            <div>
              <label className="font-semibold text-on-surface block mb-1">
                Estimated Time to Arrival (ETA)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['15 mins', '30 mins', '45 mins'].map((eta) => (
                  <button
                    key={eta}
                    type="button"
                    onClick={() => setEtaSelected(eta)}
                    className={`py-2 px-3 rounded-lg border text-center font-semibold transition-all ${
                      etaSelected === eta
                        ? 'border-brand-blue bg-brand-blue/10 text-brand-blue'
                        : 'border-outline-variant/40 hover:bg-surface-container'
                    }`}
                  >
                    {eta}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-lg border border-outline-variant/30 space-y-2">
              <span className="font-semibold text-on-surface block">Required Safety Gear & Tool Kit</span>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-brand-blue" />
                <span>Calibrated True-RMS Digital Multimeter</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-brand-blue" />
                <span>1000V Insulated Screwdriver & Pliers Set</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-brand-blue" />
                <span>Dielectric Protective Safety Gloves (Class 0)</span>
              </label>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal 2: Reject Complaint Ticket */}
      {rejectingOrder && (
        <Modal
          isOpen={!!rejectingOrder}
          onClose={() => setRejectingOrder(null)}
          title={`Reject Work Order: ${rejectingOrder.ticketId}`}
          subtitle="Ticket will be routed back to supervisor dispatch queue with rejection log"
          footer={
            <>
              <Button variant="ghost" onClick={() => setRejectingOrder(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                icon="cancel"
                onClick={handleRejectOrder}
              >
                Confirm Rejection
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-on-surface block mb-1">Reason for Rejection</label>
              <select
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface"
              >
                <option>Requires parts currently backordered</option>
                <option>Requires specialized high-voltage certified lead</option>
                <option>Work order outside assigned zone B & C</option>
                <option>Shift concluding within next 20 minutes</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-on-surface block mb-1">Technician Notes</label>
              <textarea
                rows={3}
                placeholder="Explain justification for dispatcher audit trail..."
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Modal 3: Resolve Ticket */}
      {resolvingOrder && (
        <Modal
          isOpen={!!resolvingOrder}
          onClose={() => { setResolvingOrder(null); setResolutionNotes(''); setParts(''); setEvidence([]); }}
          title={`Resolve Work Order: ${resolvingOrder.ticketId}`}
          subtitle="Document replaced hardware and submit completed signoff to supervisor"
          footer={
            <>
              <Button variant="ghost" onClick={() => { setResolvingOrder(null); setResolutionNotes(''); setParts(''); setEvidence([]); }}>
                Cancel
              </Button>
              <Button
                variant="brand"
                icon="task_alt"
                disabled={!resolutionNotes.trim()} onClick={handleResolveOrder}
              >
                Mark as Resolved
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
              <span className="font-bold block">{resolvingOrder.title}</span>
              <p className="text-[11px] mt-0.5">{resolvingOrder.location}</p>
            </div>

            <div>
              <label className="font-semibold text-on-surface block mb-1">Replaced Parts / Hardware</label>
              <input
                type="text"
                value={parts} onChange={e => setParts(e.target.value)} placeholder="Parts used (optional)"
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface"
              />
            </div>

            <div>
              <label className="font-semibold text-on-surface block mb-1">Resolution Summary Notes</label>
              <textarea
                rows={3}
                aria-label="Resolution summary" placeholder="Describe the work completed" value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface"
              />
            </div>

            <div className="grid gap-2">
              <AttachmentPicker faculty={false} add={names => setEvidence([...new Set([...evidence, ...names])])}/>
              {evidence.map(name => <button key={name} className="text-left text-brand-blue" onClick={()=>setEvidence(evidence.filter(n=>n!==name))}>{name} × Remove</button>)}
            </div>
          </div>
        </Modal>
      )}

      {/* Modal 4: Inspect Order Detail */}
      {inspectingOrder && (
        <Modal
          isOpen={!!inspectingOrder}
          onClose={() => setInspectingOrder(null)}
          title={`Detail Inspector: ${inspectingOrder.ticketId}`}
          subtitle={`Reported ${inspectingOrder.reportedAt} by ${inspectingOrder.reportedBy}`}
          footer={
            <Button variant="secondary" onClick={() => setInspectingOrder(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
              <span className="font-semibold">Priority</span>
              <span className="font-bold text-red-600">{inspectingOrder.priority}</span>
            </div>
            <div>
              <span className="font-semibold block">Location</span>
              <p className="mt-0.5">{inspectingOrder.location}</p>
            </div>
            <div>
              <span className="font-semibold block">Full Issue Description</span>
              <p className="mt-0.5 text-on-surface-variant leading-relaxed">
                {inspectingOrder.description}
              </p>
            </div>
            {inspectingOrder.equipmentTag && (
              <div className="p-2 rounded bg-surface-container-low">
                <span className="font-semibold block">Equipment Serial Tag</span>
                <span className="font-mono font-bold text-brand-blue">{inspectingOrder.equipmentTag}</span>
              </div>
            )}
          </div>
        </Modal>
      )}
    </PortalLayout>
  );
};
export default StaffDashboardPage;
