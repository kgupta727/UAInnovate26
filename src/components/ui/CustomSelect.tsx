'use client';
import React, { useState, useRef, useEffect } from 'react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  meta?: string; // dimmed right-side text
}

interface Props {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  triggerStyle?: React.CSSProperties;
}

export default function CustomSelect({ value, options, onChange, triggerStyle }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find(o => o.value === value);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%' }}>
      {/* Trigger */}
      <button
        type="button"
        className="cs-trigger"
        style={triggerStyle}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        <span className="cs-trigger-label">{selected?.label ?? value}</span>
        <svg
          className={`cs-chevron ${open ? 'open' : ''}`}
          width="12" height="12" viewBox="0 0 12 12" fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="cs-dropdown">
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              disabled={opt.disabled}
              className={`cs-option ${opt.value === value ? 'selected' : ''} ${opt.disabled ? 'disabled' : ''}`}
              onClick={() => {
                if (!opt.disabled) {
                  onChange(opt.value);
                  setOpen(false);
                }
              }}
            >
              <span className="cs-option-label">{opt.label}</span>
              {opt.meta && <span className="cs-option-meta">{opt.meta}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
