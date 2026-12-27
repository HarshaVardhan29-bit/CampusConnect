import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'brand' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-label-lg rounded-lg font-semibold transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-label-sm gap-1.5',
    md: 'px-4 py-2.5 text-label-md gap-2',
    lg: 'px-5 py-3 text-label-lg gap-2.5',
  }[size];

  const variantStyles = {
    primary: 'bg-primary-container text-on-primary hover:bg-inverse-surface shadow-xs',
    brand: 'bg-brand-blue hover:bg-[#2557D6] text-white shadow-xs',
    secondary: 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface',
    outline: 'border border-outline-variant/60 hover:bg-surface-container-low text-on-surface bg-surface-container-lowest',
    danger: 'bg-error-container text-on-error-container hover:bg-error hover:text-white',
    ghost: 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high',
  }[variant];

  return (
    <button
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
      ) : (
        icon && iconPosition === 'left' && (
          <span className="material-symbols-outlined text-[18px]">{icon}</span>
        )
      )}
      <span>{children}</span>
      {!isLoading && icon && iconPosition === 'right' && (
        <span className="material-symbols-outlined text-[18px]">{icon}</span>
      )}
    </button>
  );
};
