import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  badgeText?: string;
  badgeType?: 'primary' | 'warning' | 'info' | 'success' | 'neutral' | 'danger';
  icon: string;
  iconBgColor?: string;
  iconTextColor?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  badgeText,
  badgeType = 'neutral',
  icon,
  iconBgColor = 'bg-surface-container-low',
  iconTextColor = 'text-on-surface',
  onClick,
}) => {
  const badgeColors = {
    primary: 'bg-brand-blue/10 text-brand-blue',
    warning: 'bg-[#FFFBEB] text-[#92400E]',
    info: 'bg-[#EFF6FF] text-[#1E40AF]',
    success: 'bg-[#ECFDF5] text-[#065F46]',
    danger: 'bg-red-50 text-red-700',
    neutral: 'bg-surface-container-high text-on-surface-variant',
  }[badgeType];

  return (
    <div
      onClick={onClick}
      className={`rounded-xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex items-center justify-between transition-all ${
        onClick ? 'hover:shadow-md cursor-pointer' : ''
      }`}
    >
      <div className="flex flex-col min-w-0">
        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider truncate">
          {label}
        </span>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-headline-xl text-headline-xl font-bold text-on-surface leading-tight">
            {value}
          </span>
          {badgeText && (
            <span className={`font-label-sm text-label-sm px-2 py-0.5 rounded-full font-semibold ${badgeColors}`}>
              {badgeText}
            </span>
          )}
        </div>
        {subtext && (
          <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 truncate">
            {subtext}
          </span>
        )}
      </div>

      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBgColor} ${iconTextColor}`}>
        <span className="material-symbols-outlined text-[26px]">{icon}</span>
      </div>
    </div>
  );
};
