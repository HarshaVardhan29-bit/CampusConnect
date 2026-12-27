import { dashboard } from '../../demo/session';
import { messages } from '../../demo/messages';
import React from 'react';
import { UserRole } from '../../types/common';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string | number;
}

interface SidebarProps {
  role?: UserRole;
  activePath: string;
  onNavigate: (path: string) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role = 'student',
  activePath,
  onNavigate,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const unread = messages.use()[role].filter(n => !n.read && !n.archived).length;
  const getNavItems = (): NavItem[] => {
    switch (role) {
      case 'faculty':
        return [
          { id: 'dashboard', label: 'Faculty Dashboard', icon: 'grid_view', path: '/faculty/dashboard' },
          { id: 'my-complaints', label: 'My Complaints', icon: 'assignment_late', path: '/faculty/my-complaints' },
          { id: 'raise-complaint', label: 'Raise Complaint', icon: 'add_circle', path: '/faculty/raise-complaint' },
          { id: 'campus-navigation', label: 'Campus Navigation', icon: 'explore', path: '/navigation/directory' },
          { id: 'faculty-directory', label: 'Faculty Directory', icon: 'badge', path: '/directory/faculty' },
          { id: 'announcements', label: 'Announcements', icon: 'campaign', path: '/announcements' },
          { id: 'notifications', label: 'Notifications', icon: 'notifications', path: '/notifications', badge: unread || undefined },
        ];
      case 'staff':
      case 'supervisor':
        return [
          { id: 'dashboard', label: 'Maintenance Dashboard', icon: 'grid_view', path: dashboard[role] },
          { id: 'tickets', label: 'Work Orders Queue', icon: 'build_circle', path: '/maintenance/work-orders' },
          { id: 'facilities', label: 'Facility Telemetry', icon: 'sensors', path: '/explore-campus' },
          { id: 'campus-navigation', label: 'Campus Navigation', icon: 'explore', path: '/navigation/directory' },
          { id: 'announcements', label: 'Announcements', icon: 'campaign', path: '/announcements' },
          { id: 'notifications', label: 'Notifications', icon: 'notifications', path: '/notifications', badge: unread || undefined },
        ];
      default: // student
        return [
          { id: 'dashboard', label: 'Dashboard', icon: 'grid_view', path: '/student/dashboard' },
          { id: 'my-complaints', label: 'My Complaints', icon: 'assignment_late', path: '/student/my-complaints' },
          { id: 'raise-complaint', label: 'Raise Complaint', icon: 'add_circle', path: '/student/raise-complaint' },
          { id: 'explore-campus', label: 'Explore Campus', icon: 'travel_explore', path: '/explore-campus' },
          { id: 'campus-navigation', label: 'Campus Navigation', icon: 'explore', path: '/navigation/directory' },
          { id: 'faculty-directory', label: 'Faculty Directory', icon: 'badge', path: '/directory/faculty' },
          { id: 'announcements', label: 'Announcements', icon: 'campaign', path: '/announcements' },
          { id: 'notifications', label: 'Notifications', icon: 'notifications', path: '/notifications', badge: unread || undefined },
        ];
    }
  };

  const navItems = getNavItems();
  if (role === 'faculty') navItems.splice(3, 0, { id: 'explore', label: 'Explore Campus', icon: 'travel_explore', path: '/explore-campus' });
  navItems.splice(navItems.findIndex(i => i.id === 'campus-navigation') + 1, 0,
    { id: 'twin', label: '3D Campus', icon: 'view_in_ar', path: '/campus/digital-twin' });

  const roleTitles: Record<UserRole, string> = {
    student: 'STUDENT SPATIAL PORTAL',
    faculty: 'FACULTY ENTERPRISE PORTAL',
    staff: 'MAINTENANCE OPERATIONS',
    supervisor: 'SUPERVISOR COMMAND CENTER',
  };
  const roleTitle = roleTitles[role] || 'STUDENT SPATIAL PORTAL';

  const sidebarContent = (
    <div className="flex flex-col h-full w-full overflow-y-auto justify-between bg-brand-dark text-white select-none">
      {/* Top Brand Lockup */}
      <div className="flex flex-col">
        <div className="px-space-lg pt-space-lg pb-space-md">
          <div className="flex items-center gap-space-sm">
            <div className="w-9 h-9 rounded-lg bg-sidebar-card flex items-center justify-center relative shrink-0">
              <span className="material-symbols-outlined text-brand-cyan text-[20px]">hub</span>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-brand-cyan shadow-[0_0_8px_#22D3EE]" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-white tracking-tight leading-none font-bold">
                CampusConnect
              </span>
              <span className="font-label-sm text-label-sm tracking-widest text-brand-cyan uppercase mt-1">
                {roleTitle}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="px-space-md py-space-sm flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = (role === 'staff' && activePath === '/maintenance/staff' && item.id === 'dashboard') || activePath === item.path || activePath.startsWith(item.path + '/');
            return (
              <button
                key={item.id}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onNavigate(item.path);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`flex items-center justify-between px-space-md py-2.5 rounded-full transition-all text-left ${
                  isActive
                    ? 'bg-brand-blue text-white font-semibold shadow-[0_0_12px_rgba(53,109,243,0.35)]'
                    : 'text-slate-300 hover:bg-sidebar-card hover:text-white'
                }`}
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[19px]">{item.icon}</span>
                  <span className="font-label-lg text-label-lg">{item.label}</span>
                </div>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shrink-0" />
                )}
                {!isActive && item.badge && (
                  <span className="font-label-sm text-label-sm bg-brand-blue text-white px-2 py-0.5 rounded-full leading-none font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile / Logout Footer */}
      <div className="p-space-md bg-sidebar-footer border-t border-sidebar-card/60">
        <div className="flex flex-col gap-1">
          <button
            onClick={() => {
              onNavigate(role === 'faculty' || role === 'student' ? '/' + role + '/profile' : '/maintenance/profile');
              if (onCloseMobile) onCloseMobile();
            }}
            className="flex items-center gap-space-sm px-space-md py-2.5 rounded-lg text-slate-300 hover:bg-sidebar-card hover:text-white transition-all text-left"
          >
            <span className="material-symbols-outlined text-[19px]">person</span>
            <span className="font-label-lg text-label-lg">My Profile</span>
          </button>
          <button
            onClick={() => {
              onNavigate('/login');
              if (onCloseMobile) onCloseMobile();
            }}
            className="flex items-center gap-space-sm px-space-md py-2.5 rounded-lg text-slate-400 hover:bg-sidebar-card hover:text-red-400 transition-all text-left"
          >
            <span className="material-symbols-outlined text-[19px]">logout</span>
            <span className="font-label-lg text-label-lg">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-72 z-40 shadow-[0_1px_8px_rgba(0,0,0,0.12)]">
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 h-full z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
