import React from 'react';
import lockupGreen from '../assets/symsoil/logo-lockup-green.png';
import lockupSun from '../assets/symsoil/logo-lockup-sun.png';
import lockupCream from '../assets/symsoil/logo-lockup-cream.png';
import markGreen from '../assets/symsoil/logo-mark-green.png';
import markSun from '../assets/symsoil/logo-mark-sun.png';
import markCream from '../assets/symsoil/logo-mark-cream.png';

export type SymsoilLogoVariant = 'lockup' | 'mark';
export type SymsoilLogoTone = 'green' | 'sun' | 'cream';

const ASSET_MAP: Record<SymsoilLogoVariant, Record<SymsoilLogoTone, string>> = {
  lockup: {
    green: lockupGreen,
    sun: lockupSun,
    cream: lockupCream,
  },
  mark: {
    green: markGreen,
    sun: markSun,
    cream: markCream,
  },
};

export interface SymsoilLogoProps {
  variant?: SymsoilLogoVariant;
  tone?: SymsoilLogoTone;
  height?: number;
  className?: string;
  alt?: string;
  decorative?: boolean;
  style?: React.CSSProperties;
}

export const SymsoilLogo: React.FC<SymsoilLogoProps> = ({
  variant = 'mark',
  tone = 'green',
  height = 28,
  className,
  alt = '共壤 SYMSOIL',
  decorative = false,
  style,
}) => (
  <img
    src={ASSET_MAP[variant][tone]}
    alt={decorative ? '' : alt}
    aria-hidden={decorative ? true : undefined}
    className={className}
    draggable={false}
    style={{
      height,
      width: 'auto',
      display: 'block',
      objectFit: 'contain',
      userSelect: 'none',
      ...style,
    }}
  />
);

export default SymsoilLogo;
