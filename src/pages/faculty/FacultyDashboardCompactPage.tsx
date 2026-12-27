import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';

import { createTicket, stats, useHistoryTickets } from '../../demo/tickets';
export const FacultyDashboardCompactPage: React.FC = () => {
  const navigate = useNavigate();
  const compactTickets = useHistoryTickets('faculty');
  const counts = stats(compactTickets);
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
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [search, setSearch] = useState('');
  const [isRaiseModalOpen, setIsRaiseModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<typeof compactTickets[number] | null>(null);

  const displayedTickets = compactTickets.filter((t) => {
    if (filter === 'active' && t.status === 'Resolved') return false;
    if (filter === 'resolved' && t.status !== 'Resolved') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.ticketId.toLowerCase().includes(q) ||
        t.issue.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <PortalLayout
      role="faculty"
      activePath="/faculty/dashboard"
      onNavigate={(path) => navigate(path)}
      pageTitle="Faculty Dashboard (Compact)"
      breadcrumbs={['CampusConnect', 'Faculty Portal', 'Dashboard (Compact)']}
      userName="Prof. David Vance"
      userSubtitle="Doctoral Research Dir. · ECE"
    >
      <div className="flex flex-col w-full gap-space-md pb-space-xl animate-fadeIn">
        {/* Compact Banner Section */}
        <section className="bg-surface-container-lowest rounded-xl shadow-xs border border-outline-variant/30 p-space-md lg:p-space-lg flex flex-col gap-space-md relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
            <div className="flex flex-col space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                  #FAC-8820
                </span>
                <span className="text-xs font-medium text-on-surface-variant">
                  Suite 402 • Prof. Vance · ECE Department
                </span>
              </div>
              <h1 className="font-headline-md text-headline-md font-bold text-on-surface">
                Welcome back, Professor Vance!
              </h1>
              <p className="text-xs text-on-surface-variant">
                High-density glanceable dashboard for immediate status monitoring and emergency lab dispatches.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon="view_agenda"
                onClick={() => navigate('/faculty/dashboard')}
              >
                Standard View
              </Button>
              <Button
                variant="brand"
                size="sm"
                icon="add"
                onClick={() => setIsRaiseModalOpen(true)}
              >
                Raise Ticket
              </Button>
            </div>
          </div>

          {/* High-Density 4-Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm pt-space-xs border-t border-outline-variant/20">
            <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/20 flex flex-col">
              <span className="text-xs text-on-surface-variant font-medium">Total Filed</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-headline-md text-headline-md font-bold text-on-surface">{counts.total}</span>
                <span className="text-[11px] text-brand-blue font-semibold">100% Logged</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex flex-col">
              <span className="text-xs text-amber-700 font-medium">Pending Triage</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-headline-md text-headline-md font-bold text-amber-600">{counts.pending}</span>
                <span className="text-[11px] text-amber-700 font-semibold">&lt; 30 mins</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 flex flex-col">
              <span className="text-xs text-brand-blue font-medium">In Progress</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-headline-md text-headline-md font-bold text-brand-blue">{counts.active}</span>
                <span className="text-[11px] text-brand-blue font-semibold">2 Techs On-site</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex flex-col">
              <span className="text-xs text-emerald-700 font-medium">Resolved</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-headline-md text-headline-md font-bold text-emerald-600">{counts.resolved}</span>
                <span className="text-[11px] text-emerald-700 font-semibold">100% Verified</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Compact Action Pills */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm">
          <button
            onClick={() => setIsRaiseModalOpen(true)}
            className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 hover:border-brand-blue/50 flex items-center gap-3 transition-all text-left shadow-xs group"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-blue/10 text-brand-blue flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[20px]">add_alert</span>
            </div>
            <div>
              <p className="font-label-md text-label-md font-semibold text-on-surface group-hover:text-brand-blue transition-colors">
                Raise Complaint
              </p>
              <p className="text-[11px] text-on-surface-variant">Report issue</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/faculty/complaints')}
            className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 hover:border-cyan-500/50 flex items-center gap-3 transition-all text-left shadow-xs group"
          >
            <div className="w-10 h-10 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[20px]">manage_search</span>
            </div>
            <div>
              <p className="font-label-md text-label-md font-semibold text-on-surface group-hover:text-cyan-600 transition-colors">
                Track Requests
              </p>
              <p className="text-[11px] text-on-surface-variant">{counts.open} Active</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/explore-campus')}
            className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 hover:border-emerald-500/50 flex items-center gap-3 transition-all text-left shadow-xs group"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[20px]">view_in_ar</span>
            </div>
            <div>
              <p className="font-label-md text-label-md font-semibold text-on-surface group-hover:text-emerald-700 transition-colors">
                Explore Campus
              </p>
              <p className="text-[11px] text-on-surface-variant">3D Map</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/directory/faculty')}
            className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 hover:border-purple-500/50 flex items-center gap-3 transition-all text-left shadow-xs group"
          >
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[20px]">badge</span>
            </div>
            <div>
              <p className="font-label-md text-label-md font-semibold text-on-surface group-hover:text-purple-700 transition-colors">
                Find Faculty
              </p>
              <p className="text-[11px] text-on-surface-variant">Colleagues</p>
            </div>
          </button>
        </section>

        {/* Compact Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
          {/* LEFT: Compact Tickets Table (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-space-md">
            <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-xs border border-outline-variant/30">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-blue text-[20px]">list_alt</span>
                  <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    My Service Requests & Facility Tickets
                  </h2>
                </div>

                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                      filter === 'all' ? 'bg-brand-blue text-white' : 'text-on-surface-variant'
                    }`}
                  >
                    All ({counts.total})
                  </button>
                  <button
                    onClick={() => setFilter('active')}
                    className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                      filter === 'active' ? 'bg-brand-blue text-white' : 'text-on-surface-variant'
                    }`}
                  >
                    Active ({counts.open})
                  </button>
                  <button
                    onClick={() => setFilter('resolved')}
                    className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                      filter === 'resolved' ? 'bg-brand-blue text-white' : 'text-on-surface-variant'
                    }`}
                  >
                    Resolved ({counts.resolved})
                  </button>
                </div>
              </div>

              {/* Search */}
              <div className="py-2.5">
                <SearchInput
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onClear={() => setSearch('')}
                  placeholder="Filter ticket ID, lab..."
                />
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-outline-variant/20 bg-surface-container-low/40">
                      <th className="py-2 px-3 font-semibold text-on-surface">Ticket / Issue</th>
                      <th className="py-2 px-2 font-semibold text-on-surface hidden sm:table-cell">Category</th>
                      <th className="py-2 px-2 font-semibold text-on-surface">Location</th>
                      <th className="py-2 px-2 font-semibold text-on-surface">Status & Dispatch</th>
                      <th className="py-2 px-3 font-semibold text-on-surface text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/15">
                    {displayedTickets.map((t) => (
                      <tr key={t.ticketId} className="hover:bg-surface-container-low/40">
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-brand-blue">{t.ticketId}</span>
                            {t.urgency === 'Critical' && (
                              <span className="px-1 py-0.2 rounded text-[10px] bg-red-100 text-red-700 font-bold uppercase">
                                Critical
                              </span>
                            )}
                          </div>
                          <p className="font-medium text-on-surface line-clamp-1">{t.issue}</p>
                        </td>
                        <td className="py-2.5 px-2 hidden sm:table-cell text-on-surface-variant">
                          {t.category}
                        </td>
                        <td className="py-2.5 px-2 text-on-surface-variant">{t.location}</td>
                        <td className="py-2.5 px-2">
                          <div className="flex flex-col gap-0.5">
                            <StatusBadge status={t.status} size="sm" />
                            <span className="text-[10px] text-on-surface-variant">{t.eta}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => setSelectedTicket(t)}
                            className="p-1 rounded hover:bg-surface-container text-brand-blue"
                          >
                            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT: High-Priority Emergency Card & Streamlined Schedule (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-space-md">
            {/* Urgent Lab Alert */}
            <div className="p-space-md rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col space-y-2">
              <div className="flex items-center gap-2 text-amber-800">
                <span className="material-symbols-outlined text-[20px]">warning</span>
                <span className="text-xs font-bold uppercase tracking-wider">Fast-Dispatch Alert</span>
              </div>
              <p className="text-xs font-semibold text-on-surface">
                Lab B-12 Split AC Compressor Vibration Alert
              </p>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Sensor telemetry detected persistent acoustic vibration. SLA countdown active: 18 minutes remaining.
              </p>
              <button
                onClick={() => navigate('/faculty/raise-complaint')}
                className="mt-1 w-full py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-label-sm text-label-sm font-semibold transition-all"
              >
                Review & report
              </button>
            </div>

            {/* Quick Next Lecture Status */}
            <div className="p-space-md rounded-xl bg-surface-container-lowest border border-outline-variant/30 flex flex-col space-y-2">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-2">
                <span className="text-xs font-bold text-on-surface">CS-702 @ 11:30 AM</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Ready
                </span>
              </div>
              <p className="text-xs text-on-surface-variant">Gates Hall · Room 301 (Auditorium 2)</p>
              <div className="text-[11px] text-on-surface-variant space-y-1">
                <p>• Laser Projector: Online</p>
                <p>• Smart Board: Synced</p>
                <p>• 32 Workstations: Ready</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Modal */}
      <Modal
        isOpen={isRaiseModalOpen}
        onClose={() => setIsRaiseModalOpen(false)}
        title="Raise Fast-Dispatch Ticket"
        subtitle="Report equipment failure with priority lab tagging"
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
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Issue Category</label>
            <select name="category" className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40">
              <option>Lab Equipment</option>
              <option>HVAC & Climate</option>
              <option>Electrical Outlets</option>
              <option>Network Drop</option>
            </select>
          </div>
          <div>
            <label className="font-semibold block mb-1">Location</label>
            <input name="location"
              type="text"
              defaultValue="Lab B-12"
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Description</label>
            <textarea name="description"
              rows={3}
              placeholder="Describe failure..."
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40"
            />
          </div>
        </div>
      </form>
      </Modal>

      {/* Selected Ticket Drawer/Modal */}
      {selectedTicket && (
        <Modal
          isOpen={!!selectedTicket}
          onClose={() => setSelectedTicket(null)}
          title={`Ticket ${selectedTicket.ticketId}`}
          subtitle={selectedTicket.location}
          footer={
            <Button variant="secondary" onClick={() => setSelectedTicket(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2 rounded bg-surface-container-low">
              <span className="font-semibold">Status</span>
              <StatusBadge status={selectedTicket.status} size="sm" />
            </div>
            <div>
              <span className="font-semibold block">Issue:</span>
              <p className="mt-1 text-on-surface">{selectedTicket.issue}</p>
            </div>
            <div>
              <span className="font-semibold block">Dispatch Progress:</span>
              <p className="mt-1 text-brand-blue">{selectedTicket.eta}</p>
            </div>
          </div>
        </Modal>
      )}
    </PortalLayout>
  );
};
export default FacultyDashboardCompactPage;
