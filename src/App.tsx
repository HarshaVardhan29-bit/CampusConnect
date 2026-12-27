import { useState, useEffect, lazy, Suspense, Component, type ReactNode } from 'react';
import { Link, HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { HomePage } from './pages/landing/HomePage';
import { ComprehensivePortalPage } from './pages/landing/ComprehensivePortalPage';
import { SignInPage } from './pages/auth/SignInPage';
import { CreateAccountPage } from './pages/auth/CreateAccountPage';
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentMyComplaintsPage } from './pages/student/StudentMyComplaintsPage';
import { StudentRaiseComplaintPage } from './pages/student/StudentRaiseComplaintPage';
import { FacultyMyComplaintsPage } from './pages/faculty/FacultyMyComplaintsPage';
import { FacultyRaiseComplaintPage } from './pages/faculty/FacultyRaiseComplaintPage';
import { CampusAnnouncementsPage } from './pages/announcements/CampusAnnouncementsPage';
import { NotificationCenterPage } from './pages/notifications/NotificationCenterPage';
import { Button } from './components/common/Button';
import { StatusBadge } from './components/common/StatusBadge';
import { SearchInput } from './components/common/SearchInput';
import { MetricCard } from './components/common/MetricCard';

import { currentRole, dashboard } from './demo/session';
import { messages } from './demo/messages';
import WorkOrdersPage from './pages/maintenance/WorkOrdersPage';
import CampusDirectory from './pages/campus/CampusDirectory';
import ExploreCampus from './pages/campus/ExploreCampus';
import IndoorNavigation from './pages/campus/IndoorNavigation';
import FacultyDirectory from './pages/faculty/FacultyDirectory';
import AccountPage from './pages/faculty/AccountPage';
const FacultyDashboardPage = lazy(() => import('./pages/faculty/FacultyDashboardPage'));
const FacultyDashboardCompactPage = lazy(() => import('./pages/faculty/FacultyDashboardCompactPage'));
const StaffDashboardPage = lazy(() => import('./pages/maintenance/StaffDashboardPage'));
const SupervisorDashboardPage = lazy(() => import('./pages/maintenance/SupervisorDashboardPage'));
const DigitalTwin = lazy(() => import('./pages/campus/DigitalTwin'));

class ScreenBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="alert" className="p-10 text-center">
      <h1 className="text-headline-md mb-4">This page could not load</h1>
      <button className="mr-5 text-brand-blue" onClick={() => window.location.reload()}>Retry</button>
      <Link to="/">Campus home</Link>
    </div>;
  }
}
function RouteShell({children}: {children: ReactNode}) {
  const {pathname} = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <ScreenBoundary key={pathname}>
    <Suspense fallback={<div role="status" className="p-10 text-center">Loading campus view…</div>}>{children}</Suspense>
  </ScreenBoundary>;
}

// Comprehensive Floating Quick Nav Bar
function QuickNavSwitcher() {
  const navigate = useNavigate();
  const location = useLocation();

  const getActiveTab = () => {
    const p = location.pathname;
    if (p === '/' || p === '') return 'home';
    if (p === '/overview') return 'overview';
    if (p === '/login') return 'login';
    if (p === '/register') return 'register';
    if (p === '/student/dashboard') return 'student';
    if (p === '/student/my-complaints') return 'student-complaints';
    if (p === '/student/raise-complaint') return 'student-raise';
    if (p === '/faculty/dashboard') return 'faculty';
    if (p === '/faculty/dashboard/compact') return 'faculty-compact';
    if (p === '/faculty/my-complaints' || p === '/faculty/complaints') return 'faculty-complaints';
    if (p === '/faculty/raise-complaint') return 'faculty-raise';
    if (p === '/maintenance/staff' || p === '/maintenance/dashboard') return 'staff';
    if (p === '/maintenance/supervisor') return 'supervisor';
    if (p === '/announcements') return 'announcements';
    if (p === '/notifications') return 'notifications';
    if (p === '/components') return 'components';
    if (p === '/tokens') return 'tokens';
    return '';
  };

  const activeTab = getActiveTab();
  const role = currentRole.use();
  const unread = messages.use()[role].filter(m => !m.read).length;
  const [open, setOpen] = useState(false);
  if (!open) return <button className="fixed right-3 bottom-2 rounded-lg px-2 py-1 text-xs bg-brand-dark text-white z-40" onClick={() => setOpen(true)}>Dev menu</button>;

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-50 flex items-center flex-wrap gap-1 p-1.5 rounded-xl bg-brand-dark/95 backdrop-blur-md border border-slate-700/80 shadow-2xl text-white max-w-[96vw]">
      <span className="font-label-sm text-label-sm text-brand-cyan px-2 font-semibold hidden 2xl:inline">
        Demo roles
      </span>

      <button className="p-1" onClick={() => setOpen(false)}>Close</button>
      <button
        onClick={() => navigate('/')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'home' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
      >
        Home
      </button>

      <button
        onClick={() => navigate('/login')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'login' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
      >
        Sign In
      </button>

      <div className="h-4 w-px bg-slate-700 mx-0.5" />

      {/* Role Dashboards (Phase 4) */}
      <button
        onClick={() => navigate('/student/dashboard')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'student' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
      >
        Student
      </button>

      <button
        onClick={() => navigate('/faculty/dashboard')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'faculty' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
      >
        Faculty
      </button>

      <button
        onClick={() => navigate('/maintenance/staff')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'staff' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
      >
        Staff
      </button>

      <button
        onClick={() => navigate('/maintenance/supervisor')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'supervisor' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
      >
        Supervisor
      </button>

      <div className="h-4 w-px bg-slate-700 mx-0.5" />

      {/* Phase 5 Complaints & Communications */}
      <button
        onClick={() => navigate('/student/my-complaints')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'student-complaints' ? 'bg-brand-blue text-white shadow-xs' : 'text-brand-cyan hover:text-white'
        }`}
        title="Student My Complaints (Screen 6)"
      >
        Complaints
      </button>

      <button
        onClick={() => navigate('/student/raise-complaint')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'student-raise' ? 'bg-brand-blue text-white shadow-xs' : 'text-brand-cyan hover:text-white'
        }`}
        title="Student Raise Complaint (Screen 7)"
      >
        +Raise
      </button>

      <button
        onClick={() => navigate('/faculty/my-complaints')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all hidden sm:inline ${
          activeTab === 'faculty-complaints' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
        title="Faculty My Complaints (Screen 10)"
      >
        Fac. Complaints
      </button>

      <button
        onClick={() => navigate('/announcements')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'announcements' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
        title="Campus Announcements (Screen 15)"
      >
        Announce
      </button>

      <button
        onClick={() => navigate('/notifications')}
        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
          activeTab === 'notifications' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-300 hover:text-white'
        }`}
        title="Notifications Center (Screen 16)"
      >
        Notifs ({unread})
      </button>
    </div>
  );
}

// Components Library Page (from Phase 2)
function ComponentsLibraryView() {
  const [demoSearch, setDemoSearch] = useState('');

  return (
    <div className="min-h-screen bg-surface p-6 md:p-8 space-y-8 max-w-7xl mx-auto pb-24">
      <div className="border-b border-outline-variant/30 pb-4">
        <div className="flex items-center gap-2">
          <span className="font-headline-lg text-headline-lg font-bold text-on-surface">Phase 2 Component Library</span>
          <span className="font-label-sm text-label-sm bg-brand-blue/10 text-brand-blue px-2.5 py-0.5 rounded-full font-semibold">
            Reusable Primitives
          </span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          Shared components built to preserve Google Stitch design specifications
        </p>
      </div>

      {/* Buttons */}
      <section className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/30 space-y-4">
        <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">1. Button Component Variants</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="brand" icon="add">Brand CTA</Button>
          <Button variant="primary" icon="arrow_forward" iconPosition="right">Primary Container</Button>
          <Button variant="secondary" icon="visibility">Secondary</Button>
          <Button variant="outline" icon="filter_list">Outline</Button>
          <Button variant="danger" icon="delete">Danger</Button>
          <Button variant="ghost" icon="close">Ghost</Button>
          <Button variant="brand" isLoading>Loading...</Button>
        </div>
      </section>

      {/* Badges */}
      <section className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/30 space-y-4">
        <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">2. StatusBadge Component</h2>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="In Progress" size="md" />
          <StatusBadge status="Pending Triage" size="md" />
          <StatusBadge status="Resolved" size="md" />
          <StatusBadge status="Emergency" size="md" />
          <StatusBadge status="Scheduled" size="md" />
          <StatusBadge status="Real-time GeoMesh" size="md" />
        </div>
      </section>

      {/* Search */}
      <section className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/30 space-y-4">
        <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">3. SearchInput Component</h2>
        <div className="max-w-md">
          <SearchInput
            value={demoSearch}
            onChange={(e) => setDemoSearch(e.target.value)}
            onClear={() => setDemoSearch('')}
            placeholder="Search facilities, tickets, faculty..."
          />
        </div>
      </section>

      {/* Metric Cards */}
      <section className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/30 space-y-4">
        <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">4. MetricCard Component</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Active Nodes"
            value="3,200"
            badgeText="60FPS"
            badgeType="success"
            subtext="Online across all blocks"
            icon="sensors"
          />
          <MetricCard
            label="Open Tickets"
            value="03"
            badgeText="Active"
            badgeType="info"
            subtext="1 pending, 2 in-progress"
            icon="handyman"
            iconBgColor="bg-[#EFF6FF]"
            iconTextColor="text-brand-blue"
          />
          <MetricCard
            label="Connected Facilities"
            value="180+"
            badgeText="Verified"
            badgeType="primary"
            subtext="Geo-tagged rooms"
            icon="domain"
          />
          <MetricCard
            label="SLA Compliance"
            value="99.98%"
            badgeText="Optimal"
            badgeType="success"
            subtext="Average resolution < 2h"
            icon="verified"
            iconBgColor="bg-[#ECFDF5]"
            iconTextColor="text-emerald-500"
          />
        </div>
      </section>
    </div>
  );
}

// Tokens & Inventory Page
function TokensView() {
  const [activeTokensTab, setActiveTokensTab] = useState<'tokens' | 'screens'>('tokens');

  return (
    <div className="min-h-screen bg-surface p-6 md:p-8 space-y-8 max-w-7xl mx-auto pb-24">
      <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4">
        <div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface">Phase 1 Design Tokens & Inventory</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Extracted from Google Stitch specifications</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={activeTokensTab === 'tokens' ? 'brand' : 'outline'}
            size="sm"
            onClick={() => setActiveTokensTab('tokens')}
          >
            Tokens & Colors
          </Button>
          <Button
            variant={activeTokensTab === 'screens' ? 'brand' : 'outline'}
            size="sm"
            onClick={() => setActiveTokensTab('screens')}
          >
            22 Screen Inventory
          </Button>
        </div>
      </div>

      {activeTokensTab === 'tokens' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="flex flex-col rounded-lg overflow-hidden border border-outline-variant/40">
            <div className="h-16 bg-brand-dark flex items-center justify-center text-white font-mono text-xs">#101828</div>
            <div className="p-2.5 bg-surface-container-lowest">
              <p className="font-label-sm text-label-sm text-on-surface font-semibold">brand-dark</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Sidebar Shell</p>
            </div>
          </div>
          <div className="flex flex-col rounded-lg overflow-hidden border border-outline-variant/40">
            <div className="h-16 bg-brand-blue flex items-center justify-center text-white font-mono text-xs">#356DF3</div>
            <div className="p-2.5 bg-surface-container-lowest">
              <p className="font-label-sm text-label-sm text-on-surface font-semibold">brand-blue</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Primary Accent</p>
            </div>
          </div>
          <div className="flex flex-col rounded-lg overflow-hidden border border-outline-variant/40">
            <div className="h-16 bg-brand-cyan flex items-center justify-center text-brand-dark font-mono text-xs font-semibold">#22D3EE</div>
            <div className="p-2.5 bg-surface-container-lowest">
              <p className="font-label-sm text-label-sm text-on-surface font-semibold">brand-cyan</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Spatial Beacon</p>
            </div>
          </div>
          <div className="flex flex-col rounded-lg overflow-hidden border border-outline-variant/40">
            <div className="h-16 bg-surface-container-high flex items-center justify-center text-on-surface font-mono text-xs">#DFE8FF</div>
            <div className="p-2.5 bg-surface-container-lowest">
              <p className="font-label-sm text-label-sm text-on-surface font-semibold">surface-high</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Elevated Card</p>
            </div>
          </div>
          <div className="flex flex-col rounded-lg overflow-hidden border border-outline-variant/40">
            <div className="h-16 bg-[#ECFDF5] flex items-center justify-center text-[#065F46] font-mono text-xs font-semibold">#ECFDF5</div>
            <div className="p-2.5 bg-surface-container-lowest">
              <p className="font-label-sm text-label-sm text-on-surface font-semibold">status-success</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Resolved / Online</p>
            </div>
          </div>
          <div className="flex flex-col rounded-lg overflow-hidden border border-outline-variant/40">
            <div className="h-16 bg-[#FFFBEB] flex items-center justify-center text-[#92400E] font-mono text-xs font-semibold">#FFFBEB</div>
            <div className="p-2.5 bg-surface-container-lowest">
              <p className="font-label-sm text-label-sm text-on-surface font-semibold">status-warning</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Pending Triage</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30">
          <p className="font-label-md text-label-md text-on-surface font-semibold">
            All 22 Screens mapped and registered for upcoming phases.
          </p>
        </div>
      )}
    </div>
  );
}

// Navigation wrappers
function HomeRouteWrapper() {
  const navigate = useNavigate();
  return (
    <HomePage
      onNavigateToLogin={() => navigate('/login')}
      onNavigateToRegister={() => navigate('/register')}
      onNavigateToOverview={() => navigate('/overview')}
      onNavigateToStudentDashboard={() => navigate('/student/dashboard')}
      onNavigateToFacultyDashboard={() => navigate('/faculty/dashboard')}
      onNavigateToMaintenanceDashboard={() => navigate('/maintenance/staff')}
    />
  );
}

function OverviewRouteWrapper() {
  const navigate = useNavigate();
  return (
    <ComprehensivePortalPage
      onNavigateToHome={() => navigate('/')}
      onNavigateToLogin={() => navigate('/login')}
      onNavigateToRegister={() => navigate('/register')}
      onNavigateToStudentDashboard={() => navigate('/student/dashboard')}
    />
  );
}

function SignInRouteWrapper() {
  const navigate = useNavigate();
  return (
    <SignInPage
      onSignInSuccess={role => navigate(dashboard[role])}
      onNavigateToRegister={() => navigate('/register')}
      onNavigateToHome={() => navigate('/')}
    />
  );
}

function RegisterRouteWrapper() {
  const navigate = useNavigate();
  return (
    <CreateAccountPage
      onAccountCreated={role => navigate(dashboard[role])}
      onNavigateToLogin={() => navigate('/login')}
      onNavigateToHome={() => navigate('/')}
    />
  );
}

// Main App with HashRouter
export default function App() {
  return (
    <HashRouter>
      <div className="relative min-h-screen bg-surface">
        <RouteShell><Routes>
          {/* Phase 3 Screen 1: Home Landing */}
          <Route path="/" element={<HomeRouteWrapper />} />

          {/* Phase 3 Screen 2: Comprehensive Overview */}
          <Route path="/overview" element={<OverviewRouteWrapper />} />

          {/* Phase 3 Screen 3: Sign In */}
          <Route path="/login" element={<SignInRouteWrapper />} />

          {/* Phase 3 Screen 4: Create Account */}
          <Route path="/register" element={<RegisterRouteWrapper />} />

          {/* Phase 4 Screen 5: Student Dashboard */}
          <Route path="/student/dashboard" element={<StudentDashboardPage />} />

          {/* Phase 5 Screen 6: Student My Complaints */}
          <Route path="/student/my-complaints" element={<StudentMyComplaintsPage />} />

          {/* Phase 5 Screen 7: Student Raise Complaint Form */}
          <Route path="/student/raise-complaint" element={<StudentRaiseComplaintPage />} />

          {/* Phase 4 Screen 8: Faculty Dashboard (Primary) */}
          <Route path="/faculty/dashboard" element={<FacultyDashboardPage />} />

          {/* Phase 4 Screen 9: Faculty Dashboard (Compact) */}
          <Route path="/faculty/dashboard/compact" element={<FacultyDashboardCompactPage />} />

          {/* Phase 5 Screen 10: Faculty My Complaints */}
          <Route path="/faculty/my-complaints" element={<FacultyMyComplaintsPage />} />
          <Route path="/faculty/complaints" element={<FacultyMyComplaintsPage />} />

          {/* Phase 5 Screen 11: Faculty Raise Complaint Form */}
          <Route path="/faculty/raise-complaint" element={<FacultyRaiseComplaintPage />} />

          {/* Phase 4 Screen 13: Maintenance Staff Dashboard */}
          <Route path="/maintenance/staff" element={<StaffDashboardPage />} />
          <Route path="/maintenance/dashboard" element={<StaffDashboardPage />} />

          {/* Phase 4 Screen 14: Maintenance Supervisor Dashboard */}
          <Route path="/maintenance/supervisor" element={<SupervisorDashboardPage />} />

          {/* Phase 5 Screen 15: Campus Announcements & Circulars */}
          <Route path="/announcements" element={<CampusAnnouncementsPage />} />

          {/* Phase 5 Screen 16: Real-time Notifications & Alerts */}
          <Route path="/notifications" element={<NotificationCenterPage />} />

          <Route path="/navigation/directory" element={<CampusDirectory />} />
          <Route path="/explore-campus" element={<ExploreCampus />} />
          <Route path="/navigation/live" element={<IndoorNavigation />} />
          <Route path="/navigation/prototype" element={<IndoorNavigation simulation />} />
          <Route path="/directory/faculty" element={<FacultyDirectory />} />
          <Route path="/faculty/profile" element={<AccountPage />} />
          <Route path="/student/profile" element={<AccountPage />} />
          <Route path="/maintenance/profile" element={<AccountPage />} />
          <Route path="/maintenance/work-orders" element={<WorkOrdersPage />} />
          <Route path="/campus/digital-twin" element={<DigitalTwin />} />

          {/* Phase 2: Components Library */}
          <Route path="/components" element={<ComponentsLibraryView />} />

          {/* Phase 1: Tokens & Inventory */}
          <Route path="/tokens" element={<TokensView />} />

          {/* Fallback */}
          <Route path="*" element={<main className="text-center p-12 space-y-4">
            <h1 className="text-headline-lg">Page not found</h1>
            <Link className="inline-block text-brand-blue" to="/">Return to CampusConnect</Link>
          </main>} />
        </Routes></RouteShell>

        {/* Global Floating Quick Switcher */}
        {import.meta.env.DEV && <QuickNavSwitcher />}
      </div>
    </HashRouter>
  );
}
