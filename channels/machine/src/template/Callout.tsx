import React from 'react';
import {HARD_SHADOW, PAL, FONT_SMALL, TYPE, W, H} from './theme';

/**
 * Standalone part callout: cream tag, red left bar, white 1 px leader line and
 * a square anchor dot. The line is drawn at SNAP 1 so it stays hard.
 *
 * `tag` pins the tag to an exact screen position (the reference does not derive
 * it); the leader then leaves whichever edge faces the anchor.
 */
export const Callout: React.FC<{
  /** Screen-space anchor, i.e. the part the line points at. */
  x: number;
  y: number;
  label: string;
  /** Which way the tag sits from the anchor when `tag` is not given. */
  side?: 'left' | 'right';
  /** Exact tag position, top-left. */
  tag?: {x: number; y: number};
  /** 0..1 entrance. */
  show?: number;
}> = ({x, y, label, side = 'right', tag, show = 1}) => {
  const tagW = 24 + label.length * 11;
  const tagH = TYPE.callout + 21;
  const tagX = tag ? tag.x : side === 'right' ? x + 70 : x - 70 - tagW;
  const tagY = tag ? tag.y : y - 46;

  /* Leave by the edge that faces the anchor, so the line never doubles back. */
  let lineX = tagX + tagW / 2;
  let lineY = tagY + tagH;
  if (!tag) {
    lineX = side === 'right' ? tagX : tagX + tagW;
    lineY = tagY + 18;
  } else if (x > tagX + tagW) {
    lineX = tagX + tagW;
    lineY = tagY + 18;
  } else if (x < tagX) {
    lineX = tagX;
    lineY = tagY + 18;
  } else if (y < tagY) {
    /* Anchor sits above the tag: leave by the top edge. */
    lineX = x;
    lineY = tagY;
  }

  return (
    <div style={{position: 'absolute', inset: 0, opacity: show, pointerEvents: 'none'}}>
      <svg width={W} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <line x1={x} y1={y} x2={lineX} y2={lineY} stroke={PAL.white} strokeWidth={2} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: x - 5,
          top: y - 5,
          width: 10,
          height: 10,
          background: PAL.white,
          border: `1px solid ${PAL.ink}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: tagX,
          top: tagY,
          display: 'flex',
          background: PAL.ink,
          padding: 2,
          boxShadow: HARD_SHADOW,
        }}
      >
        <div style={{display: 'flex', background: PAL.cream, border: `2px solid ${PAL.gold}`}}>
          <div style={{width: 9, background: PAL.red}} />
          <div
            style={{
              padding: '4px 10px',
              fontFamily: FONT_SMALL,
              fontWeight: 700,
              fontSize: TYPE.callout,
              color: PAL.ink,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </div>
        </div>
      </div>
    </div>
  );
};
