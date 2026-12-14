import React from 'react';
import {C} from './palette';
import {Cam, toScreen} from './Camera';
import {PixelText} from './Label';
import {H, W} from './grid';
import {Ink} from './raster';

const BW = 260;
const PAD = 24;

/**
 * Leader line from a point on the machine out to a label. The line is a
 * pixel staircase (not a rotated div, which antialiases) and the end point is
 * clamped inside the frame.
 */
export const Callout: React.FC<{
  at: {x: number; y: number};
  cam: Cam;
  dx: number;
  dy: number;
  lines: string[];
  show: number;
}> = ({at, cam, dx, dy, lines, show}) => {
  const s = toScreen(at, cam);
  const ex = Math.max(PAD, Math.min(W - PAD, s.x + dx));
  const ey = Math.max(190, Math.min(H - 260, s.y + dy));
  const sx = Math.round(s.x / 2) * 2;
  const sy = Math.round(s.y / 2) * 2;
  const tx = Math.round((sx + (ex - sx) * show) / 2) * 2;
  const ty = Math.round((sy + (ey - sy) * show) / 2) * 2;

  const ink = new Ink();
  ink.line([{x: sx, y: sy}, {x: tx, y: ty}], C.accent2);
  ink.line([{x: sx, y: sy + 2}, {x: tx, y: ty + 2}], C.accent2);
  ink.rect(sx - 6, sy - 6, 12, 12, C.line);
  ink.rect(sx - 4, sy - 4, 8, 8, C.accent2);

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: show}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}} shapeRendering="crispEdges">
        {ink.render()}
      </svg>
      <div
        style={{
          position: 'absolute',
          top: ey - 20,
          ...(ex + 12 + BW > W - PAD ? {right: W - (ex - 12)} : {left: ex + 12}),
          background: '#06080b',
          border: `2px solid ${C.accent2}`,
          padding: '6px 12px',
          whiteSpace: 'nowrap',
        }}
      >
        {lines.map((l, i) => (
          <div key={i} style={{marginBottom: i === lines.length - 1 ? 0 : 2}}>
            <PixelText size={i === 0 ? 24 : 16} color={i === 0 ? C.white : C.accent}>
              {l}
            </PixelText>
          </div>
        ))}
      </div>
    </div>
  );
};
