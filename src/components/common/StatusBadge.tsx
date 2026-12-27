import React from 'react';
import { TicketStatus } from '../../types/complaint';

interface StatusBadgeProps {
  status: TicketStatus | string;
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'sm',
  pulse,
}) => {
  const normalized = status.toLowerCase();

  let bgClasses = 'bg-surface-container-high text-on-surface-variant';
  let dotColor = 'bg-outline';
  let shouldPulse = pulse ?? false;

  if (normalized.includes('progress') || normalized.includes('active') || normalized.includes('on-site')) {
    bgClasses = 'bg-[#EFF6FF] text-[#1E40AF]';
    dotColor = 'bg-brand-blue';
    shouldPulse = pulse ?? true;
  } else if (normalized.includes('triage') || normalized.includes('pending') || normalized.includes('warning')) {
    bgClasses = 'bg-[#FFFBEB] text-[#92400E]';
    dotColor = 'bg-amber-500';
    shouldPulse = pulse ?? false;
  } else if (normalized.includes('resolve') || normalized.includes('online') || normalized.includes('optimal') || normalized.includes('success')) {
    bgClasses = 'bg-[#ECFDF5] text-[#065F46]';
    dotColor = 'bg-emerald-500';
    shouldPulse = pulse ?? false;
  } else if (normalized.includes('emergency') || normalized.includes('error') || normalized.includes('high') || normalized.includes('fail')) {
    bgClasses = 'bg-[#FEF2F2] text-[#991B1B]';
    dotColor = 'bg-red-500';
    shouldPulse = pulse ?? true;
  } else if (normalized.includes('scheduled')) {
    bgClasses = 'bg-[#FAF5FF] text-[#6B21A8]';
    dotColor = 'bg-purple-500';
  }

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-label-sm' : 'px-3 py-1 text-label-md';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${bgClasses} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor} ${shouldPulse ? 'animate-pulse' : ''}`} />
      <span>{status}</span>
    </span>
  );
};
