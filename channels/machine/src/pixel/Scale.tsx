import React from 'react';
import {C} from './palette';
import {PixelText} from './Label';
import {U} from './iso';

/** 5.0 GHz desktop package: 10 world units = 37.5 mm (LGA1700 is 37.5 x 45). */
export const MM_PER_UNIT = 3.75;

const nice = (mm: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(mm)));
  const m = mm / p;
  return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p;
};
const fmt = (mm: number) => (mm >= 10 ? `${mm / 10} CM` : mm >= 1 ? `${mm} MM` : `${Math.round(mm * 1000)} UM`);

/**
 * Map-style scale bar, computed from the real camera zoom so it is true for
 * the physical stages. Deeper than the core the picture is a schematic (a cell
 * stands for a block of gates, not one 50 nm transistor), so it says so.
 */
export const Scale: React.FC<{zoom: number; physical: boolean; show: number}> = ({zoom, physical, show}) => {
  const mmPerPx = MM_PER_UNIT / (U * zoom);
  const mm = nice(132 * mmPerPx);
  const width = Math.round(mm / mmPerPx / 4) * 4;
  return (
    <div style={{position: 'absolute', left: 44, top: 1004, opacity: show}}>
      <div>
        <PixelText size={16} color={C.dim}>
          {physical ? fmt(mm) : 'SCHEMATIC'}
        </PixelText>
      </div>
      {physical ? (
        <div style={{position: 'relative', marginTop: 6, width, height: 12}}>
          <div style={{position: 'absolute', left: 0, top: 4, width, height: 4, background: C.dim}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: 4, height: 12, background: C.dim}} />
          <div style={{position: 'absolute', left: width - 4, top: 0, width: 4, height: 12, background: C.dim}} />
        </div>
      ) : (
        <div>
          <PixelText size={16} color={C.dim}>
            NOT TO SCALE
          </PixelText>
        </div>
      )}
    </div>
  );
};
