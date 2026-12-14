import React from 'react';

interface LapakinLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const LapakinLogo: React.FC<LapakinLogoProps> = ({
  variant = 'light',
  showTagline = true,
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-xl';

  // Exact SVG geometry faithful to the attached proposal PDF (Page 1 & Page 13):
  // 4-arch scalloped market awning canopy + bottom-left 'L' booth frame + bottom-right location pin.
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`${iconSize} shrink-0 flex items-center justify-center`}>
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none" aria-hidden="true">
          {/* 4-arch scalloped market awning roof */}
          <path
            d="M8 21C8 14.5 12 10 19 10H45C52 10 56 14.5 56 21V24C56 27.6 53.2 30.2 49.8 30.2C47.2 30.2 45 28.6 44 26.4C43 28.6 40.8 30.2 38 30.2C35.2 30.2 33 28.6 32 26.4C31 28.6 28.8 30.2 26 30.2C23.2 30.2 21 28.6 20 26.4C19 28.6 16.8 30.2 14.2 30.2C10.8 30.2 8 27.6 8 24V21Z"
            fill={variant === 'dark' ? '#F59E0B' : '#C86428'}
          />
          {/* Left 'L' booth corner bracket */}
          <path
            d="M14 33V46C14 48.8 16.2 51 19 51H31"
            stroke={variant === 'dark' ? '#F59E0B' : '#C86428'}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right location pin */}
          <path
            d="M44 33C38.5 33 34 37.3 34 42.6C34 49.3 44 57 44 57C44 57 54 49.3 54 42.6C54 37.3 49.5 33 44 33Z"
            fill={variant === 'dark' ? '#F59E0B' : '#C86428'}
          />
          {/* Pin center hole */}
          <circle
            cx="44"
            cy="42.5"
            r="3.8"
            fill={variant === 'dark' ? '#2B1D14' : '#FAF7F2'}
          />
        </svg>
      </div>

      <div className="flex flex-col text-left">
        <span
          className={`font-display ${titleSize} font-bold tracking-tight leading-none whitespace-nowrap ${
            variant === 'dark' ? 'text-stone-50' : 'text-[#2B1D14]'
          }`}
        >
          Lapakin
        </span>
        {showTagline && (
          <span
            className={`hidden sm:block text-[11px] italic font-medium mt-0.5 whitespace-nowrap ${
              variant === 'dark' ? 'text-amber-200/90' : 'text-[#6E5644]'
            }`}
          >
            Temukan lapak. Mulai jualan.
          </span>
        )}
      </div>
    </div>
  );
};
