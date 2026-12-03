import React from 'react';
import { Species } from '../types/verte';

interface AnimalAvatarProps {
  species: Species;
  coatPattern: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const COAT_COLORS: Record<string, { primary: string; secondary: string; bg: string }> = {
  'black-angus': { primary: '#262928', secondary: '#3E4341', bg: '#EBF2EC' },
  holstein: { primary: '#242926', secondary: '#F8F7F2', bg: '#E8F0EB' },
  hereford: { primary: '#8C3E2B', secondary: '#FAF6EE', bg: '#F4ECE1' },
  simmental: { primary: '#B36A36', secondary: '#F8F3E8', bg: '#F5EFE3' },
  charolais: { primary: '#E5DCCB', secondary: '#CFC4AF', bg: '#EFECE3' },
  jersey: { primary: '#A77449', secondary: '#6F4A2C', bg: '#F3ECE2' },
  merino: { primary: '#EFEADF', secondary: '#D5CCB9', bg: '#EAEFE8' },
  suffolk: { primary: '#EFEADF', secondary: '#262827', bg: '#EAEFE8' },
  dorper: { primary: '#F1EDE2', secondary: '#2E2D2B', bg: '#EFEBE2' },
  boer: { primary: '#F2EDE3', secondary: '#7D3B26', bg: '#F2ECE1' },
  saanen: { primary: '#F5F2EA', secondary: '#DDD6C7', bg: '#EBF2EB' },
};

export const AnimalAvatar: React.FC<AnimalAvatarProps> = ({
  species,
  coatPattern,
  size = 'md',
  className = '',
}) => {
  const palette = COAT_COLORS[coatPattern] ?? {
    primary: '#3B4D42',
    secondary: '#E8E0D2',
    bg: '#EBF2EC',
  };

  const dims =
    size === 'sm'
      ? 'w-11 h-11 rounded-lg'
      : size === 'lg'
      ? 'w-full h-56 rounded-xl'
      : 'w-full h-36 rounded-xl';

  return (
    <div
      className={`relative overflow-hidden border border-[#E4DACB] flex items-center justify-center ${dims} ${className}`}
      style={{
        background: `linear-gradient(155deg, ${palette.bg} 0%, #F7F1E7 100%)`,
      }}
    >
      {/* Subtle pasture horizon */}
      <svg
        viewBox="0 0 240 140"
        className="w-full h-full object-contain"
        aria-label={`${species} visual illustration`}
      >
        <path
          d="M0 112 Q70 100 135 110 T240 106 L240 140 L0 140 Z"
          fill="#DCEAD8"
        />
        <path
          d="M0 122 Q90 115 170 122 T240 118 L240 140 L0 140 Z"
          fill="#C7DFC2"
        />

        {species === 'Cattle' && (
          <g transform="translate(36, 22)">
            {/* Legs */}
            <rect x="34" y="68" width="9" height="28" rx="3" fill={palette.primary} />
            <rect x="52" y="68" width="9" height="26" rx="3" fill={palette.primary} />
            <rect x="108" y="68" width="9" height="28" rx="3" fill={palette.primary} />
            <rect x="124" y="68" width="9" height="26" rx="3" fill={palette.primary} />
            {/* Body */}
            <rect x="26" y="30" width="114" height="48" rx="18" fill={palette.primary} />
            {/* Coat spots/markings */}
            <ellipse cx="64" cy="48" rx="16" ry="12" fill={palette.secondary} opacity="0.85" />
            <ellipse cx="110" cy="54" rx="14" ry="11" fill={palette.secondary} opacity="0.85" />
            {/* Neck & Head */}
            <path d="M124 34 L152 22 L162 42 L134 56 Z" fill={palette.primary} />
            <rect x="142" y="20" width="26" height="24" rx="8" fill={palette.secondary} />
            {/* Horns / Ears */}
            <path d="M144 21 Q138 11 146 14" stroke="#CBBFA8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M164 21 Q170 11 162 14" stroke="#CBBFA8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            {/* Ear tag */}
            <rect x="139" y="24" width="6" height="8" rx="1.5" fill="#4FBE74" />
            {/* Eye & Muzzle */}
            <circle cx="158" cy="29" r="2.2" fill="#1B3224" />
            <ellipse cx="165" cy="39" rx="5" ry="4" fill="#E3B7A8" />
          </g>
        )}

        {species === 'Sheep' && (
          <g transform="translate(54, 34)">
            <rect x="30" y="56" width="7" height="24" rx="2.5" fill={palette.secondary} />
            <rect x="44" y="56" width="7" height="22" rx="2.5" fill={palette.secondary} />
            <rect x="86" y="56" width="7" height="24" rx="2.5" fill={palette.secondary} />
            <rect x="98" y="56" width="7" height="22" rx="2.5" fill={palette.secondary} />
            {/* Woolly body */}
            <circle cx="48" cy="42" r="22" fill={palette.primary} />
            <circle cx="70" cy="38" r="24" fill={palette.primary} />
            <circle cx="92" cy="43" r="21" fill={palette.primary} />
            <rect x="36" y="34" width="64" height="30" rx="12" fill={palette.primary} />
            {/* Head */}
            <ellipse cx="116" cy="36" rx="14" ry="11" fill={palette.secondary} />
            <ellipse cx="108" cy="28" rx="6" ry="3.5" fill={palette.secondary} />
            <circle cx="120" cy="34" r="2" fill="#FAF5EE" />
            <rect x="104" y="30" width="4.5" height="6" rx="1" fill="#4FBE74" />
          </g>
        )}

        {species === 'Goat' && (
          <g transform="translate(52, 28)">
            <rect x="32" y="60" width="7" height="26" rx="2.5" fill={palette.primary} />
            <rect x="46" y="60" width="7" height="24" rx="2.5" fill={palette.primary} />
            <rect x="88" y="60" width="7" height="26" rx="2.5" fill={palette.primary} />
            <rect x="100" y="60" width="7" height="24" rx="2.5" fill={palette.primary} />
            <rect x="28" y="34" width="80" height="34" rx="14" fill={palette.primary} />
            <path d="M92 38 L112 20 L122 32 L102 52 Z" fill={palette.secondary} />
            <ellipse cx="118" cy="28" rx="13" ry="9" fill={palette.secondary} />
            <path d="M112 20 Q106 8 100 12" stroke="#CBBFA8" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M118 20 Q114 8 109 11" stroke="#CBBFA8" strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="122" cy="26" r="2" fill="#FAF5EE" />
            <rect x="106" y="24" width="4.5" height="6" rx="1" fill="#4FBE74" />
          </g>
        )}
      </svg>
    </div>
  );
};
