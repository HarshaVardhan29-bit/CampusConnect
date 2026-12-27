import React, { useState, useMemo } from 'react';
import type { historyTickets } from '../../demo/tickets';
type ComplaintTicket = ReturnType<typeof historyTickets>[number];
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface ComplaintsTableProps {
  tickets: ComplaintTicket[];
  onRaiseTicketClick?: () => void;
  title?: string;
  subtitle?: string;
}

export const ComplaintsTable: React.FC<ComplaintsTableProps> = ({
  tickets,
  onRaiseTicketClick,
  title = 'Recent Complaints & Service Requests',
  subtitle = 'Live status tracking of your reported campus tickets',
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [selectedTicket, setSelectedTicket] = useState<ComplaintTicket | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 4;

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (filter === 'active') return t.status !== 'Resolved';
      if (filter === 'resolved') return t.status === 'Resolved';
      return true;
    });
  }, [tickets, filter]);

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage) || 1;
  const paginatedTickets = filteredTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col">
      {/* Table Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md pb-space-md border-b border-outline-variant/20">
        <div className="flex flex-col">
          <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">{title}</h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-space-xs self-start sm:self-auto">
          <div className="flex bg-surface-container-low p-1 rounded-lg">
            <button
              onClick={() => { setFilter('all'); setCurrentPage(1); }}
              className={`px-3 py-1 rounded-md font-label-sm text-label-sm font-semibold transition-all ${
                filter === 'all'
                  ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              All ({tickets.length})
            </button>
            <button
              onClick={() => { setFilter('active'); setCurrentPage(1); }}
              className={`px-3 py-1 rounded-md font-label-sm text-label-sm font-semibold transition-all ${
                filter === 'active'
                  ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Active ({tickets.filter((t) => t.status !== 'Resolved').length})
            </button>
            <button
              onClick={() => { setFilter('resolved'); setCurrentPage(1); }}
              className={`px-3 py-1 rounded-md font-label-sm text-label-sm font-semibold transition-all ${
                filter === 'resolved'
                  ? 'bg-surface-container-lowest text-on-surface shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Resolved ({tickets.filter((t) => t.status === 'Resolved').length})
            </button>
          </div>

          {onRaiseTicketClick && (
            <Button
              variant="brand"
              size="sm"
              icon="add"
              onClick={onRaiseTicketClick}
            >
              Raise Ticket
            </Button>
          )}
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto -mx-space-lg px-space-lg mt-3">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
              <th className="py-3 px-3 first:rounded-l-lg">ID</th>
              <th className="py-3 px-3">Issue & Location</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Filed</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right last:rounded-r-lg">Action</th>
            </tr>
          </thead>
          <tbody className="font-body-sm text-body-sm divide-y divide-outline-variant/15">
            {paginatedTickets.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-on-surface-variant">
                  No tickets found in this view.
                </td>
              </tr>
            ) : (
              paginatedTickets.map((t) => (
                <tr key={t.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3.5 px-3 font-mono font-semibold text-on-surface whitespace-nowrap">
                    {t.id}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex flex-col min-w-0 max-w-xs">
                      <span className="font-label-md text-label-md font-semibold text-on-surface truncate">
                        {t.title}
                      </span>
                      <span className="text-on-surface-variant font-body-sm text-body-sm flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                        <span>{t.location} · {t.category} · {t.nodeTag}</span>
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="px-2 py-1 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                      {t.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-on-surface-variant whitespace-nowrap">
                    {t.filedAt}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex flex-col items-start gap-0.5">
                      <StatusBadge status={t.status} />
                      {t.assignedTechnician && (
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Tech: {t.assignedTechnician.name}
                        </span>
                      )}
                      {t.note && (
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Update: {t.note}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={() => setSelectedTicket(t)}
                      className="text-brand-blue hover:text-[#2557D6] font-label-sm text-label-sm font-semibold inline-flex items-center gap-0.5"
                    >
                      <span>Details</span>
                      <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination Footer */}
      <div className="flex items-center justify-between pt-space-md mt-space-sm border-t border-outline-variant/20">
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          Showing {paginatedTickets.length} of {filteredTickets.length} requests
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1 rounded-md text-on-surface-variant hover:bg-surface-container-low transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-2.5 py-1 rounded-md font-label-sm text-label-sm font-semibold transition-all ${
                currentPage === page
                  ? 'bg-brand-blue text-white'
                  : 'hover:bg-surface-container-low text-on-surface'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1 rounded-md text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Ticket Details Inspection Modal */}
      {selectedTicket && (
        <Modal
          isOpen={!!selectedTicket}
          onClose={() => setSelectedTicket(null)}
          title={`Ticket Details ${selectedTicket.id}`}
          subtitle={`${selectedTicket.category} • ${selectedTicket.location}`}
          footer={
            <Button variant="secondary" onClick={() => setSelectedTicket(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Current Status</span>
              <StatusBadge status={selectedTicket.status} size="md" />
            </div>

            <div>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Issue Summary</span>
              <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold mt-1">
                {selectedTicket.title}
              </h4>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1.5 leading-relaxed">
                {selectedTicket.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-surface-container-low">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Geo-Tagged Location</span>
                <p className="font-label-md text-label-md text-on-surface font-medium mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-brand-blue text-[16px]">pin_drop</span>
                  {selectedTicket.location}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-low">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Assigned Unit</span>
                <p className="font-label-md text-label-md text-on-surface font-medium mt-1">
                  {selectedTicket.assignedTechnician?.name || 'Triage in progress'}
                </p>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
