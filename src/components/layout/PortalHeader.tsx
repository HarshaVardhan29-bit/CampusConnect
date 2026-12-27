import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { preferences } from '../../demo/session';
import { messages } from '../../demo/messages';
import React from 'react';
import { UserRole } from '../../types/common';
import { SearchInput } from '../common/SearchInput';

interface PortalHeaderProps {
  role?: UserRole;
  userName?: string;
  userSubtitle?: string;
  breadcrumbs?: string[];
  pageTitle?: string;
  onOpenMobileSidebar?: () => void;
  onSearch?: (q: string) => void;
}

export const PortalHeader: React.FC<PortalHeaderProps> = ({
  role = 'student',
  userName = 'Harsha Vardhan',
  userSubtitle = "B.Tech CS & AI · Cohort '26",
  breadcrumbs = ['CampusConnect', 'Student Portal'],
  pageTitle = 'Dashboard',
  onOpenMobileSidebar,
  onSearch,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [help, setHelp] = useState(false);
  const showBadge = preferences.use()[role];
  const unread = messages.use()[role].some(n => !n.read && !n.archived);
  return (
    <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 flex items-center justify-between px-4 sm:px-space-xl border-b border-outline-variant/20">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-2 min-w-0">
        {onOpenMobileSidebar && (
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors"
            title="Open Menu"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>
        )}

        <div className="flex flex-col min-w-0">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider hidden sm:inline">
            {breadcrumbs.join(' / ')}
          </span>
          <span className="truncate font-headline-sm text-sm sm:text-headline-sm text-on-surface font-semibold leading-tight">
            {pageTitle}
          </span>
        </div>

        {/* Spatial Node Telemetry Pill */}
        <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-label-sm text-label-sm font-semibold">
            Demo · Simulated data
          </span>
        </div>
      </div>

      {/* Center: Global Search Bar */}
      <div className="hidden xl:flex flex-1 min-w-0 max-w-md mx-4">
        <SearchInput
          placeholder="Search buildings and rooms" shortcutBadge="↵" value={query}
          onKeyDown={e => { if (e.key === 'Enter') navigate('/navigation/directory?q=' + encodeURIComponent(query)); }}
          onChange={(e) => { setQuery(e.target.value); onSearch?.(e.target.value); }}
        />
      </div>

      {/* Right: Quick Actions & User Pill */}
      <div className="flex items-center gap-2 sm:gap-space-md">
        <button
          className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
          title="Quick Help" aria-expanded={help} onClick={() => setHelp(!help)}
        >
          <span className="material-symbols-outlined text-[20px]">help_outline</span>
        </button>

        <button
          className="w-9 h-9 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface relative transition-colors"
          title="Notifications" onClick={() => navigate('/notifications')}
        >
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          {showBadge && unread && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-blue" />}
        </button>

        {/* User Profile Pill */}
        <div className="flex items-center gap-space-sm pl-space-sm border-l border-outline-variant/30">
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-xs">
              {userName.replace(/^(Prof|Dr)\. /, '').split(' ').slice(0, 2).map(s => s[0]).join('')}
            </div>
            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-surface" />
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="font-label-md text-label-md text-on-surface font-semibold leading-tight">
              {userName}
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
              {userSubtitle}
            </span>
          </div>
        </div>
      </div>
    {help && <aside className="absolute right-4 top-14 max-w-[90vw] w-80 p-5 bg-white shadow-xl rounded-xl border">
        <strong>Using CampusConnect</strong><p className="my-3 text-sm">Search for a building or room in Campus Navigation. Select a destination to plan a simulated walk. Demo records stay in this tab.</p>
        <button className="text-brand-blue font-semibold" onClick={() => { setHelp(false); navigate('/navigation/directory'); }}>Open directory</button>
        <button className="float-right" onClick={() => setHelp(false)}>Close</button>
      </aside>}
    </header>
  );
};
