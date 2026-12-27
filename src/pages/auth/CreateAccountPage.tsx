import React, { useState } from 'react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { UserRole } from '../../types/common';

interface CreateAccountPageProps {
  onAccountCreated?: (role: UserRole) => void;
  onNavigateToLogin?: () => void;
  onNavigateToHome?: () => void;
}

export const CreateAccountPage: React.FC<CreateAccountPageProps> = ({
  onAccountCreated,
  onNavigateToLogin,
  onNavigateToHome,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [fullName, setFullName] = useState('Elena Rostova');
  const [academicId, setAcademicId] = useState('STU-2024-8842');
  const [email, setEmail] = useState('e.rostova@university.edu');
  const [department, setDepartment] = useState('School of Engineering · Computer Science');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [problem, setProblem] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) return setProblem('Passwords do not match.');
    setProblem('');
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccessModalOpen(true);
    }, 1200);
  };

  return (
    <AuthLayout onBackToGateway={onNavigateToHome}>
      {/* Top Sub-Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onNavigateToHome}
          className="inline-flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors group"
        >
          <span className="material-symbols-outlined text-[16px] group-hover:-translate-x-0.5 transition-transform">
            arrow_back
          </span>
          <span>Back to Campus Portal</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-on-primary-fixed font-label-sm text-label-sm border border-outline-variant/30">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
          <span>Onboarding Protocol</span>
        </div>
      </div>

      {/* Brand Header */}
      <div className="flex items-center gap-space-md pt-space-xs">
        <div className="w-11 h-11 rounded-lg bg-primary-container text-surface flex items-center justify-center shadow-md relative shrink-0">
          <span className="material-symbols-outlined text-[24px]">hub</span>
          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-secondary rounded-full flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-surface" />
          </span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-space-xs">
            <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">
              CampusConnect
            </span>
            <span className="font-label-sm text-label-sm bg-surface-container-high text-on-surface px-2 py-0.5 rounded uppercase font-semibold">
              ID Ingestion
            </span>
          </div>
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            Identity Authority Verification • Stanford Federation
          </span>
        </div>
      </div>

      {/* Main Title */}
      <div className="flex flex-col gap-1">
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-semibold tracking-tight">
          Create Your CampusConnect Account
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Enter your institutional identification to synchronize your multi-tier spatial access.
        </p>
      </div>

      {/* Role Ingestion Selector */}
      <div className="flex flex-col gap-1.5">
        <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
          Select Institutional Role
        </label>
        <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-1.5 rounded-xl border border-outline-variant/30">
          {[
            { role: 'student' as UserRole, label: 'Student ID', icon: 'school' },
            { role: 'faculty' as UserRole, label: 'Faculty', icon: 'badge' },
            { role: 'staff' as UserRole, label: 'Maintenance', icon: 'engineering' },
          ].map((item) => (
            <button
              key={item.role}
              type="button"
              onClick={() => setSelectedRole(item.role)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-label-sm font-semibold transition-all ${
                selectedRole === item.role
                  ? 'bg-primary-container text-white shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Registration Form */}
      <p className="text-sm text-brand-blue">Demo only. Use sample details. No account or password is stored.</p>
      {problem && <p role="alert">{problem}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
        {/* Full Name */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="reg-fullname">
            Full Legal Name
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
              person
            </span>
            <input
              id="reg-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Elena Rostova"
              className="w-full pl-11 pr-4 py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40 shadow-xs border border-outline-variant/40"
              required
            />
          </div>
        </div>

        {/* Academic ID & Email Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="reg-id">
                {selectedRole === 'faculty' ? 'Faculty ID' : selectedRole === 'staff' ? 'Staff ID' : 'Student ID'}
              </label>
              <span className="font-label-sm text-label-sm text-on-surface-variant">Format: 3-4-4</span>
            </div>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                pin
              </span>
              <input
                id="reg-id"
                type="text"
                value={academicId}
                onChange={(e) => setAcademicId(e.target.value)}
                placeholder="e.g., STU-2024-8842"
                className="w-full pl-11 pr-4 py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md font-mono placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40 shadow-xs border border-outline-variant/40"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="reg-email">
                Institutional Email
              </label>
              <span className="font-label-sm text-label-sm text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-semibold">
                SSO Bound
              </span>
            </div>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                alternate_email
              </span>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., e.rostova@university.edu"
                className="w-full pl-11 pr-4 py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40 shadow-xs border border-outline-variant/40"
                required
              />
            </div>
          </div>
        </div>

        {/* Academic Department Selector */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="reg-dept">
            Academic Department / Institute
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
              domain
            </span>
            <select
              id="reg-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full pl-11 pr-8 py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40 shadow-xs border border-outline-variant/40"
            >
              <option>School of Engineering · Computer Science</option>
              <option>School of Engineering · Electrical Engineering</option>
              <option>School of Medicine · Biomedical Informatics</option>
              <option>School of Humanities & Sciences · Physics</option>
              <option>Campus Facilities & Infrastructure Operations</option>
            </select>
          </div>
        </div>

        {/* Password & Confirm Password Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
          <div className="flex flex-col gap-1.5">
            <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="reg-password">
              Master Password
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                lock
              </span>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create password"
                className="w-full pl-11 pr-10 py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40 shadow-xs border border-outline-variant/40"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-on-surface-variant hover:text-on-surface p-1 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="reg-confirm-password">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
                lock_reset
              </span>
              <input
                id="reg-confirm-password"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full pl-11 pr-4 py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md placeholder:text-on-surface-variant/60 focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/40 shadow-xs border border-outline-variant/40"
                required
              />
            </div>
          </div>
        </div>

        {/* Honor Code & FERPA Consent */}
        <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
          <input
            id="terms-checkbox"
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-1 w-4 h-4 rounded text-secondary focus:ring-secondary/30 accent-secondary cursor-pointer"
            required
          />
          <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
            I hereby accept the Institutional Acceptable Use Policy, consent to spatial node badge synchronization, and certify all submitted academic identification is accurate under university honor codes.
          </span>
        </label>

        {/* Submit Action */}
        <Button
          type="submit"
          variant="brand"
          size="lg"
          isLoading={isSubmitting}
          icon="how_to_reg"
          iconPosition="right"
          className="w-full mt-2"
        >
          Create Account & Activate ID
        </Button>
      </form>

      {/* Already registered */}
      <div className="flex items-center justify-center gap-1.5 pt-space-xs text-center">
        <span className="font-body-sm text-body-sm text-on-surface-variant">Already have an active account?</span>
        <button
          type="button"
          onClick={onNavigateToLogin}
          className="font-label-sm text-label-sm text-secondary hover:underline font-semibold"
        >
          Sign In Here
        </button>
      </div>

      {/* Activation Success Modal */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title="Preview ready"
        subtitle="No verification email is sent in demo mode"
        footer={
          <Button
            variant="brand"
            icon="login"
            onClick={() => {
              setIsSuccessModalOpen(false);
              if (onAccountCreated) onAccountCreated(selectedRole);
            }}
          >
            Enter Portal
          </Button>
        }
      >
        <div className="space-y-4 text-center py-2">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[36px]">mark_email_read</span>
          </div>
          <div className="space-y-1">
            <h4 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
              Welcome, {fullName}!
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
              Your academic profile with ID <span className="font-mono font-semibold text-on-surface">{academicId}</span> is ready to preview.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-surface-container-low text-left space-y-1.5 border border-outline-variant/30">
            <div className="flex justify-between text-xs">
              <span className="text-on-surface-variant font-medium">Institution:</span>
              <span className="font-semibold text-on-surface">Stanford Tier-1 Spatial Network</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-on-surface-variant font-medium">Domain SSO:</span>
              <span className="font-mono text-emerald-600 font-semibold">{email}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-on-surface-variant font-medium">Access Tier:</span>
              <span className="font-semibold text-brand-blue uppercase">{selectedRole} Console</span>
            </div>
          </div>
        </div>
      </Modal>
    </AuthLayout>
  );
};
