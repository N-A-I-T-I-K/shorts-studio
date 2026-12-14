import React from 'react';
import {C} from './palette';
import {PixelText} from './Label';

/** Top-left measurement block, like the reference's "4.308 MS / x400". */
export const Hud: React.FC<{
  value: string;
  unit: string;
  mag: string;
  count: string;
  show: number;
}> = ({value, unit, mag, count, show}) => (
  <div
    style={{
      position: 'absolute',
      left: 44,
      top: 52,
      opacity: show,
      transform: `translateY(${(1 - show) * -20}px)`,
    }}
  >
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 12}}>
      <PixelText size={56}>
        {value}
      </PixelText>
      <PixelText size={24} style={{paddingBottom: 8}}>
        {unit}
      </PixelText>
    </div>
    <div style={{marginTop: 8}}>
      <PixelText size={24} color={C.accent}>
        x{mag}
      </PixelText>
    </div>
  </div>
);

/** Top-right ticking counter. */
export const HudCount: React.FC<{count: string; show: number}> = ({count, show}) => (
  <div
    style={{
      position: 'absolute',
      right: 44,
      top: 60,
      textAlign: 'right',
      opacity: show,
    }}
  >
    <PixelText size={32} color={C.accent2}>
      {count}
    </PixelText>
  </div>
);
