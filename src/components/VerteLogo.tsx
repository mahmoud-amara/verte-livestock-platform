import React from 'react';

interface VerteLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const VerteLogo: React.FC<VerteLogoProps> = ({
  variant = 'light',
  size = 'md',
  showTagline = false,
}) => {
  const badgeDims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const titleSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Transparent-background VERTE emblem */}
      <img
        src="/verte-emblem.png"
        alt="VERTE Official Logo"
        className={`${badgeDims} object-contain flex-shrink-0 ${
          variant === 'light' ? 'brightness-0 invert opacity-95' : ''
        }`}
      />
      <div className="leading-tight">
        <div
          className={`font-display font-bold tracking-tight ${titleSize} ${
            variant === 'light' ? 'text-[#FAF5EE]' : 'text-[#23613F]'
          }`}
        >
          VERTE
        </div>
        {showTagline && (
          <div
            className={`text-[11px] font-medium tracking-wide uppercase ${
              variant === 'light' ? 'text-[#D9EAD3]/85' : 'text-[#576B5E]'
            }`}
          >
            Smart Livestock AI
          </div>
        )}
      </div>
    </div>
  );
};
