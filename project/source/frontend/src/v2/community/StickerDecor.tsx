import React from 'react';
import mushroomsLineCream from '../assets/symsoil/mushrooms-line-cream.png';
import mushroomsLineGreen from '../assets/symsoil/mushrooms-line-green.png';
import stickerSproutCountryside from '../assets/symsoil/sticker-sprout-countryside.png';
import stickerStarburst from '../assets/symsoil/sticker-starburst.png';
import stickerCocreate from '../assets/symsoil/sticker-cocreate.png';
import stickerLocalism from '../assets/symsoil/sticker-localism.png';
import stickerDaoVillage from '../assets/symsoil/sticker-dao-village.png';
import stickerMyceliumRoot from '../assets/symsoil/sticker-mycelium-root.png';
import stickerSymsoilStamp from '../assets/symsoil/sticker-symsoil-stamp.png';
import stickerMyceliumNet from '../assets/symsoil/sticker-mycelium-net.png';
import stickerBlueMushrooms from '../assets/symsoil/sticker-blue-mushrooms.png';
import stickerLittleMushrooms from '../assets/symsoil/sticker-little-mushrooms.png';
import stickerPixelMushroom from '../assets/symsoil/sticker-pixel-mushroom.png';

export type StickerName =
  | 'sprout-countryside'
  | 'starburst'
  | 'cocreate'
  | 'localism'
  | 'dao-village'
  | 'mycelium-root'
  | 'symsoil-stamp'
  | 'mycelium-net'
  | 'blue-mushrooms'
  | 'little-mushrooms'
  | 'pixel-mushroom';

const STICKER_SRC: Record<StickerName, string> = {
  'sprout-countryside': stickerSproutCountryside,
  starburst: stickerStarburst,
  cocreate: stickerCocreate,
  localism: stickerLocalism,
  'dao-village': stickerDaoVillage,
  'mycelium-root': stickerMyceliumRoot,
  'symsoil-stamp': stickerSymsoilStamp,
  'mycelium-net': stickerMyceliumNet,
  'blue-mushrooms': stickerBlueMushrooms,
  'little-mushrooms': stickerLittleMushrooms,
  'pixel-mushroom': stickerPixelMushroom,
};

export interface StickerBadgeProps {
  name: StickerName;
  width?: number;
  rotate?: number;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

export const StickerBadge: React.FC<StickerBadgeProps> = ({
  name,
  width = 88,
  rotate = 0,
  className = '',
  style,
  title,
}) => (
  <img
    src={STICKER_SRC[name]}
    alt=""
    aria-hidden="true"
    title={title}
    draggable={false}
    className={`sym-sticker ${className}`.trim()}
    style={{
      width,
      height: 'auto',
      ['--sym-rot' as string]: `${rotate}deg`,
      ...style,
    }}
  />
);

export const MushroomLineArt: React.FC<{
  tone?: 'cream' | 'green';
  width?: number;
  className?: string;
  style?: React.CSSProperties;
}> = ({ tone = 'green', width = 128, className = '', style }) => (
  <img
    src={tone === 'cream' ? mushroomsLineCream : mushroomsLineGreen}
    alt=""
    aria-hidden="true"
    draggable={false}
    className={className}
    style={{
      width,
      height: 'auto',
      display: 'block',
      userSelect: 'none',
      pointerEvents: 'none',
      ...style,
    }}
  />
);

export const EmptyMushroomArt: React.FC<{
  variant?: 'mushrooms' | 'pixel';
  width?: number;
}> = ({ variant = 'mushrooms', width = 112 }) => (
  <div className="sym-empty-art" aria-hidden="true">
    {variant === 'pixel' ? (
      <img
        src={stickerPixelMushroom}
        alt=""
        draggable={false}
        style={{ width: Math.min(width, 64), height: 'auto', opacity: 0.85 }}
      />
    ) : (
      <MushroomLineArt tone="green" width={width} style={{ opacity: 0.72 }} />
    )}
  </div>
);
