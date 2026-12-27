import React from 'react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';

interface PublicLayoutProps {
  children: React.ReactNode;
  onSignInClick?: () => void;
  onBackClick?: () => void;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  children,
  onSignInClick,
  onBackClick,
}) => {
  return (
    <div className="min-h-screen bg-surface font-body-md text-on-surface flex flex-col justify-between selection:bg-secondary-fixed selection:text-on-secondary-fixed">
      <PublicNavbar onSignInClick={onSignInClick} onBackClick={onBackClick} />
      <main className="w-full flex-1 pt-16 flex flex-col">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
};
