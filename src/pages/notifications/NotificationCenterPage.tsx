import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { SearchInput } from '../../components/common/SearchInput';
import { Button } from '../../components/common/Button';
import { messages } from '../../demo/messages';
import { usePortalRole } from '../../demo/session';
import { NotificationItem } from '../../types/notification';

export const NotificationCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const role = usePortalRole();
  const notifications = messages.use()[role];
  function setNotifications(fn: (list: typeof notifications) => typeof notifications) {
    messages.set(all => ({ ...all, [role]: fn(all[role]) }));
  }
  const [activeTab, setActiveTab] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem>(notifications[0]);

  // Counts
  const unreadCount = notifications.filter((n) => !n.read).length;
  const urgentCount = notifications.filter((n) => n.priority === 'Urgent').length;
  const actionCount = notifications.filter((n) => n.priority === 'Action Required').length;

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Filter
  const filteredNotifications = notifications.filter((n) => {
    if (Boolean(n.archived) !== (activeTab === 'Archived')) return false;
    if (activeTab === 'Unread' && n.read) return false;
    if (activeTab === 'Urgent' && n.priority !== 'Urgent') return false;
    if (activeTab === 'Action Required' && n.priority !== 'Action Required') return false;
    if (activeTab === 'System & Maintenance' && n.category !== 'System & Maintenance') return false;
    if (activeTab === 'Complaints & Tickets' && n.category !== 'Complaints & Tickets') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) || !!n.linkedTicketId?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <PortalLayout
      activePath="/notifications"
      onNavigate={(path) => navigate(path)}
      pageTitle="Notification Management Center"
      breadcrumbs={['CampusConnect', 'Communications', 'Notification Center']}
    >
      <div className="flex flex-col w-full gap-space-lg pb-space-xl animate-fadeIn">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface">
                Notification Center
              </h1>
              {unreadCount > 0 && (
                <span className="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-brand-blue text-white font-semibold">
                  {unreadCount} New
                </span>
              )}
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Centralized real-time alerts, IoT sensor triggers, and service order notifications.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon="done_all"
              onClick={handleMarkAllAsRead}
            >
              Mark All as Read
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon="tune"
              onClick={() => navigate((role === 'staff' || role === 'supervisor' ? '/maintenance' : '/' + role) + '/profile')}
            >
              Channels
            </Button>
          </div>
        </div>

        {/* 4 Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-on-surface-variant font-medium">Total Alerts</span>
              <p className="font-headline-md text-headline-md font-bold text-on-surface">
                {notifications.length}
              </p>
            </div>
            <span className="material-symbols-outlined text-brand-blue text-[26px]">notifications</span>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-brand-blue font-medium">Unread</span>
              <p className="font-headline-md text-headline-md font-bold text-brand-blue">
                {unreadCount}
              </p>
            </div>
            <span className="material-symbols-outlined text-brand-blue text-[26px]">mark_email_unread</span>
          </div>

          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-red-700 font-medium">Urgent Alerts</span>
              <p className="font-headline-md text-headline-md font-bold text-red-600">
                {urgentCount}
              </p>
            </div>
            <span className="material-symbols-outlined text-red-600 text-[26px]">crisis_alert</span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-xs text-amber-700 font-medium">Action Required</span>
              <p className="font-headline-md text-headline-md font-bold text-amber-600">
                {actionCount}
              </p>
            </div>
            <span className="material-symbols-outlined text-amber-600 text-[26px]">pending_actions</span>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl border border-outline-variant/30 shadow-xs">
          <div className="min-w-0 flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {['All', 'Archived', 'Unread', 'Urgent', 'Action Required', 'System & Maintenance', 'Complaints & Tickets'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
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
              placeholder="Filter notifications, ticket IDs..."
            />
          </div>
        </div>

        {/* Master-Detail Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* LEFT: Notification Feed (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-space-sm min-w-0">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold uppercase tracking-wider px-1">
              Alert Stream ({filteredNotifications.length})
            </span>

            <div className="space-y-3">
              {filteredNotifications.length === 0 && <p role="status" className="p-4 bg-white rounded-xl">No matching notifications.</p>}
              {filteredNotifications.map((notif) => {
                const isSelected = selectedNotif.id === notif.id;
                return (
                  <div
                    key={notif.id} tabIndex={0} role="button"
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
                    onClick={() => {
                      setSelectedNotif(notif);
                      handleMarkAsRead(notif.id);
                    }}
                    className={`p-space-md rounded-xl border transition-all cursor-pointer flex flex-col gap-2 relative ${
                      isSelected
                        ? 'bg-surface-container-lowest border-brand-blue shadow-md ring-2 ring-brand-blue/20'
                        : notif.read
                        ? 'bg-surface-container-lowest border-outline-variant/30 hover:border-outline-variant hover:shadow-xs'
                        : 'bg-blue-50/30 border-blue-200/80 hover:border-brand-blue/50 shadow-xs'
                    }`}
                  >
                    {!notif.read && (
                      <span className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-brand-blue shadow-[0_0_6px_#356DF3]" />
                    )}

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          notif.priority === 'Urgent'
                            ? 'bg-red-100 text-red-700'
                            : notif.priority === 'Action Required'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {notif.priority}
                      </span>
                      <span className="text-xs font-semibold text-on-surface-variant">
                        {notif.category}
                      </span>
                      <span className="text-xs text-slate-400 ml-auto mr-3">
                        {notif.timestamp}
                      </span>
                    </div>

                    <h3 className="font-label-lg text-label-lg font-bold text-on-surface pr-4">
                      {notif.title}
                    </h3>

                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                      {notif.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Notification Deep Dive Inspector (6 cols) */}
          <div className="lg:col-span-6 flex flex-col min-w-0">
            <div className="rounded-xl bg-surface-container-lowest p-space-lg border border-outline-variant/30 shadow-sm flex flex-col gap-space-lg sticky top-20">
              {/* Header */}
              <div className="space-y-2 border-b border-outline-variant/20 pb-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                      selectedNotif.priority === 'Urgent'
                        ? 'bg-red-100 text-red-700'
                        : selectedNotif.priority === 'Action Required'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {selectedNotif.priority}
                  </span>
                  <span className="text-xs font-semibold text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                    {selectedNotif.category}
                  </span>
                  <span className="text-xs text-on-surface-variant ml-auto font-mono">
                    {selectedNotif.timestamp}
                  </span>
                </div>

                <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  {selectedNotif.title}
                </h2>
              </div>

              {/* Summary */}
              <div className="space-y-1">
                <span className="font-label-md text-label-md font-bold text-on-surface block">
                  Alert Message
                </span>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                  {selectedNotif.summary}
                </p>
              </div>

              {/* Originating Service & Location Details */}
              {selectedNotif.details && (
                <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 space-y-3 text-xs">
                  <span className="font-bold text-on-surface block uppercase tracking-wider text-[11px]">
                    Dispatch Telemetry & Route Details
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-on-surface-variant block">Originating Service</span>
                      <strong className="text-on-surface">{selectedNotif.details.source}</strong>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">Location</span>
                      <strong className="text-on-surface">{selectedNotif.details.location}</strong>
                    </div>

                    {selectedNotif.details.technician && (
                      <div>
                        <span className="text-on-surface-variant block">Assigned Specialist</span>
                        <strong className="text-brand-blue">{selectedNotif.details.technician}</strong>
                      </div>
                    )}

                    {selectedNotif.details.eta && (
                      <div>
                        <span className="text-on-surface-variant block">Arrival Window</span>
                        <strong className="text-emerald-700">{selectedNotif.details.eta}</strong>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Delivery Matrix */}
              {selectedNotif.details?.deliveryStatus && (
                <div className="space-y-2">
                  <span className="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider block">
                    Delivery Matrix Breakdown
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-xs text-center">
                    <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                      <span className="material-symbols-outlined text-emerald-600 text-[18px]">phone_iphone</span>
                      <span className="block font-semibold text-on-surface mt-1">Push Alert</span>
                      <span className="text-[10px] text-emerald-700 font-bold">Delivered</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                      <span className="material-symbols-outlined text-emerald-600 text-[18px]">sms</span>
                      <span className="block font-semibold text-on-surface mt-1">SMS Relay</span>
                      <span className="text-[10px] text-emerald-700 font-bold">Sent</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-surface-container-low border border-outline-variant/20">
                      <span className="material-symbols-outlined text-emerald-600 text-[18px]">desktop_windows</span>
                      <span className="block font-semibold text-on-surface mt-1">In-App Webhook</span>
                      <span className="text-[10px] text-emerald-700 font-bold">Synced</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNotifications(list => list.map(n => n.id === selectedNotif.id ? { ...n, read: true, archived: !n.archived } : n))}
                >
                  {notifications.find(n => n.id === selectedNotif.id)?.archived ? 'Restore alert' : 'Archive alert'}
                </Button>

                <div className="flex items-center gap-2">
                  {selectedNotif.linkedTicketId && (
                    <Button
                      variant="brand"
                      size="sm"
                      icon="arrow_forward"
                      onClick={() => navigate((role === 'student' || role === 'faculty' ? '/' + role + '/my-complaints' : '/maintenance/work-orders') + '?ticket=' + encodeURIComponent(selectedNotif.linkedTicketId!))}
                    >
                      Open Ticket ({selectedNotif.linkedTicketId})
                    </Button>
                  )}
                  {selectedNotif.actionLabel && !selectedNotif.linkedTicketId && (
                    <Button
                      variant="brand"
                      size="sm"
                      icon="open_in_new"
                      onClick={() => navigate(selectedNotif.category === 'Faculty' ? '/directory/faculty' : '/announcements')}
                    >
                      {selectedNotif.category === 'Faculty' ? 'Faculty directory' : 'View announcements'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
};
export default NotificationCenterPage;
