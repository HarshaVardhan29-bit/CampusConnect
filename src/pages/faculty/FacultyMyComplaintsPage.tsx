import { exportTickets } from '../../demo/exports';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';

import { useSearchParams } from 'react-router-dom';
import { stats, useHistoryTickets, updateOrder } from '../../demo/tickets';

export const FacultyMyComplaintsPage: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const facultyTicketsList = useHistoryTickets('faculty');
  const selectedTicket = facultyTicketsList.find(t => t.ticketId === params.get('ticket')) ?? facultyTicketsList[0];
  const setSelectedTicket = (ticket: typeof selectedTicket) => setParams({ ticket: ticket.ticketId }, { replace: true });
  const [activeTab, setActiveTab] = useState<'All' | 'Active' | 'Pending' | 'Resolved'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEscalateModalOpen, setIsEscalateModalOpen] = useState(false);
  const counts = stats(facultyTicketsList);
  const [accessNote, setAccessNote] = useState('');

  const filteredTickets = facultyTicketsList.filter((t) => {
    if (activeTab === 'Active' && t.status !== 'In Progress' && t.status !== 'Escalated') return false;
    if (activeTab === 'Pending' && t.status !== 'Pending Triage') return false;
    if (activeTab === 'Resolved' && t.status !== 'Resolved') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.ticketId.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <PortalLayout
      role="faculty"
      activePath="/faculty/my-complaints"
      onNavigate={(path) => navigate(path)}
      pageTitle="Faculty Complaints & Service Requests"
      breadcrumbs={['CampusConnect', 'Faculty Portal', 'My Complaints']}
      userName="Prof. David Vance"
      userSubtitle="Doctoral Research Dir. · ECE"
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {/* Top Header & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
                My Complaints & Service Requests
              </span>
              <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2.5 py-0.5 rounded">
                #FAC-8820
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Departmental lab infrastructure tickets, high-priority SLA dispatches, and signoff workflows.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon="file_download"
              onClick={() => exportTickets(filteredTickets)}
            >
              Export CSV
            </Button>
            <Button
              variant="brand"
              size="sm"
              icon="add"
              onClick={() => navigate('/faculty/raise-complaint')}
            >
              + Raise Service Ticket
            </Button>
          </div>
        </div>

        {/* 5 Quick Status Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-on-surface-variant font-medium">Total Logged</span>
              <p className="font-headline-md text-headline-md font-bold text-on-surface">{counts.total}</p>
            </div>
            <span className="material-symbols-outlined text-brand-blue text-[24px]">inventory_2</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-amber-700 font-medium">Triage</span>
              <p className="font-headline-md text-headline-md font-bold text-amber-600">{counts.pending}</p>
            </div>
            <span className="material-symbols-outlined text-amber-600 text-[24px]">hourglass_top</span>
          </div>

          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-brand-blue font-medium">Escalated</span>
              <p className="font-headline-md text-headline-md font-bold text-brand-blue">{counts.escalated}</p>
            </div>
            <span className="material-symbols-outlined text-brand-blue text-[24px]">assignment</span>
          </div>

          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-purple-700 font-medium">Active</span>
              <p className="font-headline-md text-headline-md font-bold text-purple-600">{counts.active}</p>
            </div>
            <span className="material-symbols-outlined text-purple-600 text-[24px]">engineering</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-emerald-700 font-medium">Fixed</span>
              <p className="font-headline-md text-headline-md font-bold text-emerald-600">{counts.resolved}</p>
            </div>
            <span className="material-symbols-outlined text-emerald-600 text-[24px]">task_alt</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl border border-outline-variant/30 shadow-xs">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(['All', 'Active', 'Pending', 'Resolved'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-brand-blue text-white shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="w-full md:w-80">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search by ticket ID (e.g. #CMP-1028), lab..."
            />
          </div>
        </div>

        {/* Master-Detail Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT: Tickets List (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-space-sm min-w-0">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold uppercase tracking-wider px-1">
              Service Requests ({filteredTickets.length})
            </span>

            <div className="space-y-3">
              {filteredTickets.map((t) => {
                const isSelected = selectedTicket.id === t.id;
                return (
                  <div role="button" tabIndex={0}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className={`p-space-md rounded-xl border transition-all cursor-pointer flex flex-col gap-2.5 ${
                      isSelected
                        ? 'bg-surface-container-lowest border-brand-blue shadow-md ring-2 ring-brand-blue/20'
                        : 'bg-surface-container-lowest border-outline-variant/30 hover:border-outline-variant hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                          {t.ticketId}
                        </span>
                        <StatusBadge status={t.status} size="sm" />
                      </div>
                      {t.priority === 'Critical' && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-red-100 text-red-700 font-bold uppercase">
                          Critical
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-label-lg text-label-lg font-bold text-on-surface line-clamp-1">
                        {t.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
                        {t.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-on-surface-variant pt-2 border-t border-outline-variant/15">
                      <span className="truncate max-w-[200px]">{t.location}</span>
                      {t.slaRemaining ? (
                        <span className="font-semibold text-amber-700">{t.slaRemaining}</span>
                      ) : (
                        <span>{t.filedAt}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Deep Dive Inspector (7 cols) */}
          <div className="lg:col-span-7 flex flex-col min-w-0">
            <div className="rounded-xl bg-surface-container-lowest p-space-lg border border-outline-variant/30 shadow-sm flex flex-col gap-space-lg sticky top-20">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-outline-variant/20 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-brand-blue bg-brand-blue/10 px-2.5 py-0.5 rounded">
                      {selectedTicket.ticketId}
                    </span>
                    <StatusBadge status={selectedTicket.status} />
                    {selectedTicket.priority === 'Critical' && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800">
                        Critical Lab SLA
                      </span>
                    )}
                  </div>
                  <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface mt-2">
                    {selectedTicket.title}
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    {selectedTicket.location} · Category: <strong className="text-on-surface">{selectedTicket.category}</strong>
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  icon="crisis_alert"
                  disabled={selectedTicket.status === 'Resolved' || selectedTicket.status === 'Escalated'} onClick={() => setIsEscalateModalOpen(true)}
                >
                  Escalate to Dean
                </Button>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <span className="font-label-md text-label-md font-bold text-on-surface block">
                  Failure Telemetry & Incident Description
                </span>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                  {selectedTicket.description}
                    {selectedTicket.note && <strong className="block mt-2">{selectedTicket.note}</strong>}
                    {!!selectedTicket.attachments.length && <span className="block mt-2">{selectedTicket.attachments.join(', ')}</span>}
                </p>
              </div>

              {/* Technical Diagnostics */}
              {selectedTicket.technicalDiagnostics && (
                <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-1 text-xs">
                  <span className="font-bold text-on-surface block">Live Technical Diagnostics</span>
                  <p className="font-mono text-on-surface-variant leading-relaxed">
                    {selectedTicket.technicalDiagnostics}
                  </p>
                </div>
              )}

              {/* Assigned Specialist */}
              {selectedTicket.technician && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-surface-container-low to-surface-container-lowest border border-outline-variant/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-brand-blue text-white font-bold flex items-center justify-center shrink-0">
                      {selectedTicket.technician.avatarInitials}
                    </div>
                    <div>
                      <span className="font-label-lg text-label-lg font-bold text-on-surface block">
                        {selectedTicket.technician.name}
                      </span>
                      <p className="text-xs text-on-surface-variant">
                        {selectedTicket.technician.role} · Internal Radio Ext. {selectedTicket.technician.phoneExt}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => alert(`Demo contact · Extension ${selectedTicket.technician?.phoneExt}.`)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-blue border border-brand-blue/30 hover:bg-brand-blue/10 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">call</span>
                    <span>Call Lead</span>
                  </button>
                </div>
              )}

              {/* Lab Access Instructions */}
              <div className="space-y-2">
                <span className="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider block">
                  Lab Access & Safety Protocol Notes
                </span>
                {selectedTicket.labAccessNote && (
                  <p className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900 leading-relaxed">
                    {selectedTicket.labAccessNote}
                  </p>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={accessNote}
                    onChange={(e) => setAccessNote(e.target.value)}
                    placeholder="Add faculty note or lab access instructions..."
                    className="flex-1 px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface text-xs"
                  />
                  <Button
                    variant="brand"
                    size="sm"
                    onClick={() => {
                      if (accessNote.trim()) {
                        updateOrder(selectedTicket.ticketId, { note: accessNote.trim() });
                        setAccessNote('');
                      }
                    }}
                  >
                    Post Note
                  </Button>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between">
                <span className="text-xs text-on-surface-variant font-mono">
                  SLA Target Window: {selectedTicket.slaRemaining || 'Standard 24h'}
                </span>
                <Button
                  variant="brand"
                  size="sm"
                  icon="check_circle"
                  disabled={selectedTicket.status !== 'Resolved' || selectedTicket.note === 'Signed off by faculty'} onClick={() => updateOrder(selectedTicket.ticketId, { status: 'Resolved', progressPercent: 100, note: 'Signed off by faculty' })}
                >
                  Acknowledge & Signoff
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Escalate to Dean Modal */}
      <Modal
        isOpen={isEscalateModalOpen}
        onClose={() => setIsEscalateModalOpen(false)}
        title={`Escalate to Dean of Engineering: ${selectedTicket.ticketId}`}
        subtitle="Formal academic & research disruption escalation memo"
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
            <label className="font-semibold block mb-1">Disruption Classification</label>
            <select className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40">
              <option>Sponsored Research Grant Experiment Interrupted</option>
              <option>Cleanroom Atmosphere Contamination Risk</option>
              <option>Safety Hazard Requiring Immediate Lab Shutdown</option>
              <option>Classroom Audio/Visual Failure Impairing Examination</option>
            </select>
          </div>
          <div>
            <label className="font-semibold block mb-1">Formal Faculty Memo</label>
            <textarea
              rows={4}
              placeholder="State the technical failure, duration of downtime, and academic cost..."
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40"
            />
          </div>
        </div>
      </Modal>
    </PortalLayout>
  );
};
export default FacultyMyComplaintsPage;
