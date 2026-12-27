import React from 'react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="w-full bg-surface-container-low/60 py-space-sm border-t border-outline-variant/30">
      <div className="w-full px-4 sm:px-margin flex flex-col md:flex-row items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
          <span className="material-symbols-outlined text-[14px] text-secondary">verified_user</span>
          <span>Institutional Identity Authority • University System Federation</span>
        </div>

        <div className="flex flex-wrap items-center gap-space-md font-label-sm text-label-sm text-on-surface-variant">
          <a href="#" className="hover:text-on-surface transition-colors">
            FERPA & Privacy Standard
          </a>
          <span className="text-outline-variant">•</span>
          <a href="#" className="hover:text-on-surface transition-colors">
            Security Protocols
          </a>
          <span className="text-outline-variant">•</span>
          <a href="#" className="hover:text-on-surface transition-colors">
            Campus IT Helpdesk
          </a>
          <span className="text-outline-variant">•</span>
          <span className="text-on-surface-variant/70">© 2025 Higher Ed Systems</span>
        </div>
      </div>
    </footer>
  );
};
