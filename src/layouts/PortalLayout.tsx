import { currentRole, profiles, usePortalRole } from '../demo/session';
import React, { useEffect, useState } from 'react';
import { UserRole } from '../types/common';
import { Sidebar } from '../components/layout/Sidebar';
import { PortalHeader } from '../components/layout/PortalHeader';

interface PortalLayoutProps {
  children: React.ReactNode;
  role?: UserRole;
  activePath: string;
  onNavigate: (path: string) => void;
  pageTitle?: string;
  breadcrumbs?: string[];
  userName?: string;
  userSubtitle?: string;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  children,
  role: explicitRole,
  activePath,
  onNavigate,
  pageTitle = 'Dashboard',
  breadcrumbs,
}) => {
  const pathRole = usePortalRole();
  const role = explicitRole ?? pathRole;
  const { name: userName, subtitle: userSubtitle } = profiles.use()[role];
  useEffect(() => { currentRole.set(role); }, [role]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface font-body-md text-on-surface flex flex-col">
      {/* Sidebar (Desktop Fixed + Mobile Drawer) */}
      <Sidebar
        role={role}
        activePath={activePath}
        onNavigate={onNavigate}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area Offset by Sidebar on Desktop */}
      <div className="lg:pl-72 flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <PortalHeader
          role={role}
          userName={userName}
          userSubtitle={userSubtitle}
          pageTitle={pageTitle}
          breadcrumbs={breadcrumbs || ['CampusConnect', role[0].toUpperCase() + role.slice(1) + ' Portal']}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Dynamic Page Outlet / Body */}
        <main className="relative mt-16 min-w-0 bg-surface min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-space-xl flex-1 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
};
