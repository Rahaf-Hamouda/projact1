import React, { useId } from 'react';

interface MasarCodeLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

export const MasarCodeLogo: React.FC<MasarCodeLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle,
}) => {
  const gradId = useId();
  const accentGradId = useId();

  const dimensions =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';

  return (
    <div className="inline-flex items-center gap-3 shrink-0 select-none">
      <div
        className={`${dimensions} rounded-xl flex items-center justify-center shrink-0 border border-[var(--primary-border)] bg-[var(--primary-soft)]`}
        style={{ boxShadow: 'var(--glow-primary)' }}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[76%] h-[76%]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradId}
              x1="6"
              y1="40"
              x2="42"
              y2="8"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--color-primary)" />
              <stop offset="100%" stopColor="var(--color-accent)" />
            </linearGradient>
            <linearGradient
              id={accentGradId}
              x1="14"
              y1="38"
              x2="34"
              y2="10"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--color-accent)" />
              <stop offset="100%" stopColor="var(--color-primary)" />
            </linearGradient>
          </defs>

          {/* Left Angle Bracket < */}
          <path
            d="M16 15L7 24L16 33"
            stroke={`url(#${gradId})`}
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Right Angle Bracket > */}
          <path
            d="M32 15L41 24L32 33"
            stroke={`url(#${gradId})`}
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Ascending Stepped Arrow (Masar / Path) intertwined inside brackets */}
          <path
            d="M17 33H22.5V26.5H27.5V20H32.5"
            stroke={`url(#${accentGradId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 14.5H33.5V20.5"
            stroke="var(--color-accent)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M33.5 14.5L26 22"
            stroke="var(--color-accent)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="text-base font-bold text-[var(--text-primary)] tracking-tight">
              خطوة كود
            </span>
            <span
              className="text-xs font-semibold font-mono-code brand-gradient-text"
              dir="ltr"
            >
              StepCode
            </span>
          </div>
          {subtitle && (
            <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
