import React from 'react';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  shortcutBadge?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  shortcutBadge = '⌘K',
  className = '',
  ...props
}) => {
  return (
    <div className={`relative flex items-center w-full ${className}`}>
      <span className="material-symbols-outlined absolute left-3 text-outline text-[18px] pointer-events-none">
        search
      </span>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-14 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:bg-surface-container-lowest placeholder:text-outline transition-all border border-transparent focus:border-outline-variant/40"
        {...props}
      />
      {value && onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-9 text-outline hover:text-on-surface transition-colors p-0.5"
          title="Clear search"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      ) : null}
      {shortcutBadge && (
        <span className="absolute right-2.5 font-label-sm text-label-sm text-outline bg-surface-container-highest px-1.5 py-0.5 rounded pointer-events-none">
          {shortcutBadge}
        </span>
      )}
    </div>
  );
};
