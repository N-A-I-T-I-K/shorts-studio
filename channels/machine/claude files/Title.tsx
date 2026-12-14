import React from 'react';
import {C} from './palette';
import {PixelText} from './Label';

/** Centred headline. Second line carries the accent colour. */
export const Title: React.FC<{
  line1: string;
  line2?: string;
  show: number;
  top?: number;
}> = ({line1, line2, show, top = 168}) => (
  <div
    style={{
      position: 'absolute',
      left: 40,
      right: 40,
      top,
      textAlign: 'center',
      opacity: show,
      transform: `translateY(${(1 - show) * 18}px)`,
    }}
  >
    <div>
      <PixelText size={40} tracking={1}>
        {line1}
      </PixelText>
    </div>
    {line2 ? (
      <div style={{marginTop: 8}}>
        <PixelText size={40} color={C.accent} tracking={1}>
          {line2}
        </PixelText>
      </div>
    ) : null}
  </div>
);
