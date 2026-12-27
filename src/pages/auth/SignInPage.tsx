import { UserRole } from '../../types/common';
import React, { useState } from 'react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../components/common/Button';

interface SignInPageProps {
  onSignInSuccess?: (role: UserRole) => void;
  onNavigateToRegister?: () => void;
  onNavigateToHome?: () => void;
}

export const SignInPage: React.FC<SignInPageProps> = ({
  onSignInSuccess,
  onNavigateToRegister,
  onNavigateToHome,
}) => {
  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [info, setInfo] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [formState, setFormState] = useState<'default' | 'focus' | 'error' | 'loading' | 'success'>('default');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('loading');
    setTimeout(() => {
      setFormState('success');
      setTimeout(() => {
        if (onSignInSuccess) onSignInSuccess(role);
      }, 700);
    }, 1000);
  };

  const handleSetState = (state: 'default' | 'focus' | 'error' | 'loading' | 'success') => {
    setFormState(state);
    if (state === 'default') {
      setEmail('alex.chen@stanford.edu');
      setPassword('');
    } else if (state === 'error') {
      setEmail('unknown.user@external.org');
      setPassword('');
    } else if (state === 'success') {
      setTimeout(() => {
        if (onSignInSuccess) onSignInSuccess(role);
      }, 800);
    }
  };

  return (
    <AuthLayout onBackToGateway={onNavigateToHome}>
      {/* Top Sub-Navigation & Institutional Identity */}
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
          <span>Spatial OS v2.4</span>
        </div>
      </div>

      {/* Lockup Brand Header */}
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
              Verified
            </span>
          </div>
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            Institutional Spatial Gateway • Stanford Tier-1
          </span>
        </div>
      </div>

      {/* Welcome Header */}
      <div className="flex flex-col gap-space-xs">
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-semibold tracking-tight">
          Welcome Back
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Sign in to access your synchronized spatial campus ecosystem.
        </p>
      </div>

      {/* SAML 2.0 / SSO Fast Access Action */}
      <button
        type="button"
        onClick={() => setInfo('Institutional SSO requires a connected identity provider. Use the demo role selector below.')}
        className="w-full flex items-center justify-between px-space-md py-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-all group shadow-xs text-left border border-outline-variant/30"
      >
        <div className="flex items-center gap-space-md">
          <div className="w-9 h-9 rounded-md bg-surface-container-lowest flex items-center justify-center shadow-xs shrink-0">
            <span className="material-symbols-outlined text-secondary text-[22px]">shield</span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-lg text-label-lg text-on-surface group-hover:text-secondary transition-colors font-semibold">
              Institutional Single Sign-On
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              SAML 2.0 • EduID • Active Directory
            </span>
          </div>
        </div>
        <span className="material-symbols-outlined text-on-surface-variant group-hover:translate-x-1 group-hover:text-secondary transition-all text-[20px]">
          chevron_right
        </span>
      </button>

      {/* Divider */}
      <div className="flex items-center gap-space-md py-space-xs">
        <div className="flex-1 h-px bg-surface-container-high" />
        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
          Or credentials
        </span>
        <div className="flex-1 h-px bg-surface-container-high" />
      </div>

      {/* Validation Error Alert Box */}
      {formState === 'error' && (
        <div className="flex items-start gap-space-sm p-space-md rounded-lg bg-error-container text-on-error-container border border-error/20 animate-fadeIn">
          <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">error</span>
          <div className="flex flex-col">
            <span className="font-label-md text-label-md font-semibold text-error">
              Authentication Failed
            </span>
            <span className="font-body-sm text-body-sm text-on-error-container mt-0.5">
              Invalid institutional credentials. Ensure your University ID matches domain records or reset your password.
            </span>
          </div>
        </div>
      )}

      {/* Authentication Form */}
      <div className="bg-surface-container-low rounded-xl p-4 space-y-2">
          <label className="font-semibold block">Demo role
            <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="p-2 rounded-lg ml-3">
              {(['student','faculty','staff','supervisor'] as const).map(r => <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>)}
            </select>
          </label>
          <p className="text-xs">Frontend preview only. Use sample details, never real credentials.</p>
          <Button variant="brand" onClick={() => onSignInSuccess?.(role)}>Enter demo</Button>
          {info && <p role="status">{info}</p>}
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
        {/* Email / ID Input Block */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="institutionId">
              University Email or Student ID
            </label>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              Format: id@univ.edu
            </span>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
              alternate_email
            </span>
            <input
              id="institutionId"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., alex.chen@stanford.edu or STU-88294"
              className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md shadow-xs border border-outline-variant/40 focus:ring-2 focus:ring-secondary/40 focus:outline-none transition-all placeholder:text-on-surface-variant/60"
              required
            />
          </div>
        </div>

        {/* Password Input Block */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="font-label-md text-label-md text-on-surface font-medium" htmlFor="passwordField">
              Password
            </label>
            <button type="button" onClick={() => setInfo('Password recovery will be available when the account service is connected.')} className="font-label-sm text-label-sm text-secondary hover:underline">
              Forgot password?</button>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none">
              lock
            </span>
            <input
              id="passwordField"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-11 pr-11 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md shadow-xs border border-outline-variant/40 focus:ring-2 focus:ring-secondary/40 focus:outline-none transition-all"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-on-surface-variant hover:text-on-surface p-1 rounded transition-colors"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        {/* Preferences Row */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded text-secondary focus:ring-0 cursor-pointer accent-secondary"
            />
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Remember this device for 30 days
            </span>
          </label>
          <div className="inline-flex items-center gap-1 font-label-sm text-label-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[14px] text-secondary">
              wifi_protected_setup
            </span>
            <span>FIDO2 / Passkey</span>
          </div>
        </div>

        {/* Primary CTA */}
        <Button
          type="submit"
          variant={formState === 'success' ? 'brand' : 'primary'}
          size="lg"
          isLoading={formState === 'loading'}
          icon={formState === 'success' ? 'check_circle' : 'arrow_forward'}
          iconPosition="right"
          className="w-full mt-2"
        >
          {formState === 'loading'
            ? 'Authenticating SAML Token...'
            : formState === 'success'
            ? 'Opening demo…'
            : 'Sign In to CampusConnect'}
        </Button>
      </form>

      {/* Register Prompt */}
      <div className="flex items-center justify-center gap-1.5 pt-space-xs text-center">
        <span className="font-body-sm text-body-sm text-on-surface-variant">New to the university campus?</span>
        <button
          type="button"
          onClick={onNavigateToRegister}
          className="font-label-sm text-label-sm text-secondary hover:underline font-semibold"
        >
          Activate Student/Faculty ID
        </button>
      </div>

      {import.meta.env.DEV && (
      <div className="mt-space-sm p-space-sm bg-surface-container-low rounded-lg flex flex-col gap-2 border border-outline-variant/30">
        <div className="flex items-center justify-between px-1">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold">
            Interactive State Sandbox
          </span>
          <span className="w-2 h-2 rounded-full bg-secondary" />
        </div>
        <div className="grid grid-cols-5 gap-1.5 text-center">
          <button
            type="button"
            onClick={() => handleSetState('default')}
            className={`px-1.5 py-1 text-label-sm rounded transition-colors shadow-xs ${
              formState === 'default'
                ? 'bg-secondary text-white font-semibold'
                : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface'
            }`}
          >
            Default
          </button>
          <button
            type="button"
            onClick={() => handleSetState('focus')}
            className="px-1.5 py-1 text-label-sm rounded bg-surface-container-lowest hover:bg-surface-container-high transition-colors text-on-surface shadow-xs"
          >
            Focus
          </button>
          <button
            type="button"
            onClick={() => handleSetState('error')}
            className={`px-1.5 py-1 text-label-sm rounded transition-colors shadow-xs ${
              formState === 'error'
                ? 'bg-error text-white font-semibold'
                : 'bg-surface-container-lowest hover:bg-surface-container-high text-error'
            }`}
          >
            Error
          </button>
          <button
            type="button"
            onClick={() => handleSetState('loading')}
            className={`px-1.5 py-1 text-label-sm rounded transition-colors shadow-xs ${
              formState === 'loading'
                ? 'bg-secondary text-white font-semibold'
                : 'bg-surface-container-lowest hover:bg-surface-container-high text-secondary'
            }`}
          >
            Loading
          </button>
          <button
            type="button"
            onClick={() => handleSetState('success')}
            className={`px-1.5 py-1 text-label-sm rounded transition-colors shadow-xs ${
              formState === 'success'
                ? 'bg-emerald-600 text-white font-semibold'
                : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface font-semibold'
            }`}
          >
            Success
          </button>
        </div>
      </div>)}
    </AuthLayout>
  );
};
