import { exportTickets } from '../../demo/exports';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';

import { useSearchParams } from 'react-router-dom';
import { useHistoryTickets, updateOrder } from '../../demo/tickets';

export const StudentMyComplaintsPage: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const initialComplaints = useHistoryTickets('student');
  const selectedTicket = initialComplaints.find(t => t.ticketId === params.get('ticket')) ?? initialComplaints[0];
  const setSelectedTicket = (ticket: typeof selectedTicket) => setParams({ ticket: ticket.ticketId }, { replace: true });
  const [filterTab, setFilterTab] = useState<'All' | 'Pending' | 'In Progress' | 'Escalated' | 'Resolved'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const inProgress = initialComplaints.find(t => t.status === 'In Progress');
  const [isAlertDismissed, setIsAlertDismissed] = useState(false);
  const [isEscalateModalOpen, setIsEscalateModalOpen] = useState(false);

  // Filter complaints
  const filteredComplaints = initialComplaints.filter((c) => {
    if (filterTab === 'Pending' && c.status !== 'Pending Triage') return false;
    if (filterTab === 'In Progress' && c.status !== 'In Progress' ) return false;
    if (filterTab === 'Escalated' && c.status !== 'Escalated') return false;
    if (filterTab === 'Resolved' && c.status !== 'Resolved') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.ticketId.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <PortalLayout
      role="student"
      activePath="/student/my-complaints"
      onNavigate={(path) => navigate(path)}
      pageTitle="My Complaints & Service Tracking"
      breadcrumbs={['CampusConnect', 'Student Portal', 'My Complaints']}
      userName="Harsha Vardhan"
      userSubtitle="B.Tech CS & AI · Cohort '26"
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {/* Top Header & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
                My Complaints
              </span>
              <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue font-semibold">
                Fall '24 Portal
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Track requests, assignments and status changes in this demo tab.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon="download"
              onClick={() => exportTickets(filteredComplaints)}
            >
              Export Log
            </Button>
            <Button
              variant="brand"
              size="sm"
              icon="add"
              onClick={() => navigate('/student/raise-complaint')}
            >
              + Raise New Complaint
            </Button>
          </div>
        </div>

        {/* Dismissable Active Dispatch Alert Banner */}
        {!isAlertDismissed && inProgress && (
          <div className="p-space-md rounded-xl bg-gradient-to-r from-brand-blue/15 via-brand-cyan/10 to-transparent border border-brand-blue/30 flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-blue text-white flex items-center justify-center shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-[20px]">engineering</span>
              </div>
              <div>
                <p className="font-label-md text-label-md font-bold text-on-surface">
                  {inProgress.ticketId} · {inProgress.title}
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {inProgress.location} · {inProgress.dispatchInfo}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedTicket(inProgress)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-blue bg-white border border-brand-blue/30 hover:bg-brand-blue hover:text-white transition-all shadow-xs"
              >
                View ticket
              </button>
              <button
                onClick={() => setIsAlertDismissed(true)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
        )}

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl border border-outline-variant/30 shadow-xs">
          {/* Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(['All', 'Pending', 'In Progress', 'Escalated', 'Resolved'] as const).map((tab) => {
              const count =
                tab === 'All'
                  ? initialComplaints.length
                  : tab === 'Pending'
                  ? initialComplaints.filter((c) => c.status === 'Pending Triage').length
                  : tab === 'In Progress'
                  ? initialComplaints.filter((c) => c.status === 'In Progress').length
                  : initialComplaints.filter((c) => c.status === tab).length;

              return (
                <button
                  key={tab}
                  onClick={() => setFilterTab(tab)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold transition-all ${
                    filterTab === tab
                      ? 'bg-brand-blue text-white shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                      filterTab === tab ? 'bg-white/25 text-white' : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="w-full md:w-80">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search by Complaint ID, title, or keywords..."
            />
          </div>
        </div>

        {/* Master-Detail Split Grid (5 cols List / 7 cols Inspector) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT: Complaints List (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-space-sm min-w-0">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold uppercase tracking-wider px-1">
              Active Filed Tickets ({filteredComplaints.length})
            </span>

            <div className="space-y-3">
              {filteredComplaints.map((item) => {
                const isSelected = selectedTicket.id === item.id;
                return (
                  <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
                    key={item.id}
                    onClick={() => setSelectedTicket(item)}
                    className={`p-space-md rounded-xl border transition-all cursor-pointer flex flex-col gap-2.5 ${
                      isSelected
                        ? 'bg-surface-container-lowest border-brand-blue shadow-md ring-2 ring-brand-blue/20'
                        : 'bg-surface-container-lowest border-outline-variant/30 hover:border-outline-variant hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                          {item.ticketId}
                        </span>
                        <StatusBadge status={item.status} size="sm" />
                      </div>
                      {item.priority === 'Critical' && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-red-100 text-red-700 font-bold uppercase">
                          Critical
                        </span>
                      )}
                      {item.priority === 'High' && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 font-bold uppercase">
                          High
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-label-lg text-label-lg font-bold text-on-surface line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-on-surface-variant pt-2 border-t border-outline-variant/15">
                      <span className="truncate max-w-[200px]">{item.location}</span>
                      <span>{item.filedAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Active Inspector Detail Card (7 cols) */}
          <div className="lg:col-span-7 flex flex-col min-w-0">
            <div className="rounded-xl bg-surface-container-lowest p-space-lg border border-outline-variant/30 shadow-sm flex flex-col gap-space-lg sticky top-20">
              {/* Card Header */}
              <div className="flex items-start justify-between border-b border-outline-variant/20 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-brand-blue bg-brand-blue/10 px-2.5 py-0.5 rounded">
                      {selectedTicket.ticketId}
                    </span>
                    <StatusBadge status={selectedTicket.status} />
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                      {selectedTicket.priority} Priority
                    </span>
                  </div>
                  <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface mt-2">
                    {selectedTicket.title}
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Filed on {selectedTicket.filedAt} · Category: <strong className="text-on-surface">{selectedTicket.category}</strong>
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  icon="crisis_alert"
                  disabled={selectedTicket.status === 'Resolved' || selectedTicket.status === 'Escalated'} onClick={() => setIsEscalateModalOpen(true)}
                >
                  Request Escalation
                </Button>
              </div>

              {/* Geo Location Telemetry */}
              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-brand-cyan/20 text-brand-dark flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px] text-brand-blue">pin_drop</span>
                  </div>
                  <div>
                    <span className="font-label-md text-label-md font-bold text-on-surface block">
                      {selectedTicket.location}
                    </span>
                    <span className="text-xs text-brand-blue font-mono">
                      {selectedTicket.nodeTag}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/campus/digital-twin?building=' + (/Gates/i.test(selectedTicket.location) ? 'GATES' : /Library/i.test(selectedTicket.location) ? 'LIB' : /Admin/i.test(selectedTicket.location) ? 'ADMIN' : 'ENG-B'))}
                  className="text-xs font-semibold text-brand-blue hover:underline whitespace-nowrap"
                >
                  View on 3D Map &gt;
                </button>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <span className="font-label-md text-label-md font-bold text-on-surface block">
                  Submitted Description
                </span>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                  {selectedTicket.description}
                </p>
              </div>

              {/* Photo Evidence */}
              {selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
                <div className="space-y-2">
                  <span className="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider block">
                    Photo & Technical Evidence
                  </span>
                  <div className="flex items-center gap-3">
                    {selectedTicket.attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center gap-2 text-xs font-medium text-on-surface"
                      >
                        <span className="material-symbols-outlined text-[16px] text-brand-blue">image</span>
                        <span>{att}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Assigned Technician Profile */}
              {selectedTicket.assignedTechnician ? (
                <div className="p-4 rounded-xl bg-gradient-to-r from-surface-container-low to-surface-container-lowest border border-outline-variant/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-brand-blue text-white font-bold flex items-center justify-center shrink-0 text-base shadow-xs">
                      {selectedTicket.assignedTechnician.avatarInitials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-label-lg text-label-lg font-bold text-on-surface">
                          {selectedTicket.assignedTechnician.name}
                        </span>
                        <span className="text-xs font-bold text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                          ★ {selectedTicket.assignedTechnician.rating}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant">
                        {selectedTicket.assignedTechnician.role} · Ext. {selectedTicket.assignedTechnician.phoneExt}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => alert(`Demo contact · ${selectedTicket.assignedTechnician?.name}.`)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-brand-blue border border-brand-blue/30 hover:bg-brand-blue/10 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                    <span>Message Tech</span>
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
                  <span>Awaiting supervisor dispatch assignment. Estimated queue time &lt; 20 minutes.</span>
                </div>
              )}

              {/* Resolution Milestones Timeline */}
              <div className="space-y-3 pt-2 border-t border-outline-variant/20">
                <span className="font-label-md text-label-md font-bold text-on-surface block">
                  Live Resolution Milestones
                </span>

                <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant/30">
                  {selectedTicket.timeline.map((step, idx) => (
                    <div key={idx} className="relative flex items-start justify-between text-xs">
                      <span
                        className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 ${
                          step.active
                            ? 'bg-brand-blue border-white ring-2 ring-brand-blue animate-pulse'
                            : step.done
                            ? 'bg-emerald-500 border-white ring-2 ring-emerald-500'
                            : 'bg-surface-container border-outline-variant'
                        }`}
                      />
                      <span className={`font-medium ${step.active ? 'text-brand-blue font-bold' : step.done ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                        {step.step}
                      </span>
                      <span className="text-on-surface-variant font-mono">{step.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Escalation Request Modal */}
      <Modal
        isOpen={isEscalateModalOpen}
        onClose={() => setIsEscalateModalOpen(false)}
        title={`Request Priority Escalation: ${selectedTicket.ticketId}`}
        subtitle="Route directly to Facilities Operations Supervisor Desk"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsEscalateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              icon="send"
              onClick={() => {
                updateOrder(selectedTicket.ticketId, { status: 'Rejected', note: 'Escalated for supervisor review' });
                setIsEscalateModalOpen(false);
              }}
            >
              Submit Escalation
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Escalation Reason</label>
            <select className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40">
              <option>SLA target time breached without technician arrival</option>
              <option>Hazardous condition / burning smell or arcing</option>
              <option>Impacting ongoing laboratory or classroom session</option>
              <option>Water flooding risk</option>
            </select>
          </div>
          <div>
            <label className="font-semibold block mb-1">Additional Justification Notes</label>
            <textarea
              rows={3}
              placeholder="Describe current severity and impact on academic activities..."
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40"
            />
          </div>
        </div>
      </Modal>
    </PortalLayout>
  );
};
export default StudentMyComplaintsPage;
