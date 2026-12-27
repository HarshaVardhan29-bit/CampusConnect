import React from 'react';

interface PublicNavbarProps {
  onBackClick?: () => void;
  onSignInClick?: () => void;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  onBackClick,
  onSignInClick,
}) => {
  return (
    <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-outline-variant/20">
      <div className="h-16 w-full px-4 sm:px-margin flex items-center justify-between">
        {/* Logo Lockup */}
        <div className="flex items-center gap-space-md">
          <a href="#" className="flex items-center gap-space-sm group">
            <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-surface text-[20px]">hub</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg text-on-surface tracking-tight font-bold group-hover:text-secondary transition-colors">
                CampusConnect
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant leading-none">
                Enterprise Portal
              </span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-space-xs ml-space-md pl-space-md border-l border-outline-variant/30">
            <button
              onClick={onBackClick}
              className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Campus Gateway
            </button>
          </div>
        </div>

        {/* Right Compliance & Actions */}
        <div className="flex items-center gap-space-md">
          <div className="hidden sm:flex items-center gap-space-sm">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant/40">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                FERPA COMPLIANT
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant/40">
              <span className="material-symbols-outlined text-secondary text-[14px]">lock</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                256-BIT SSL
              </span>
            </div>
          </div>

          <div className="flex items-center gap-space-xs bg-surface-container-lowest px-2.5 py-1 rounded-lg border border-outline-variant/40 hover:bg-surface-container-low transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-on-surface-variant text-[16px]">language</span>
            <span className="font-label-sm text-label-sm text-on-surface font-medium">EN</span>
            <span className="material-symbols-outlined text-on-surface-variant text-[14px]">expand_more</span>
          </div>

          {onSignInClick && (
            <button
              onClick={onSignInClick}
              className="px-3.5 py-1.5 rounded-lg bg-brand-blue text-white font-label-sm text-label-sm font-semibold hover:bg-[#2557D6] transition-colors"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
