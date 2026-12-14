import React from 'react';
import {FONT} from './palette';

/** Every piece of text in the video goes through here, so the font never drifts. */
export const PixelText: React.FC<{
  size?: number;
  bold?: boolean;
  color?: string;
  tracking?: number;
  glow?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({size = 20, bold = true, color = '#eef3f8', tracking = 0, glow = 0, style, children}) => (
  <span
    style={{
      fontFamily: FONT,
      fontWeight: bold ? 700 : 400,
      fontSize: size,
      letterSpacing: tracking,
      lineHeight: 1.3,
      color,
      textShadow: glow ? `0 0 ${glow}px currentColor` : undefined,
      ...style,
    }}
  >
    {children}
  </span>
);
