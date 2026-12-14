import React from 'react';
import {PAL, FONT_SMALL, TYPE, LAYOUT, HARD_SHADOW} from './theme';
import {SevenSeg, lcdValue} from './SevenSeg';

/**
 * The persistent top strip from the reference: speed pill (left), equaliser
 * bars (centre), MOTOR RPM badge with an LCD (right), channel watermark under
 * it. Every element is always on screen; only the values change.
 */

/** Peak bar is the last lit one — reads as a moving VU needle. */
const BAR_BASE = [0.52, 0.68, 0.6, 0.78, 0.9, 0.84, 1, 0.88, 0.76, 0.86, 0.7, 0.62, 0.5, 0.42];

const SpeedPill: React.FC<{label: string; faster: boolean; blank: boolean}> = ({label, faster, blank}) => (
  <div
    style={{
      position: 'absolute',
      left: LAYOUT.pill.left,
      top: LAYOUT.pill.top,
      height: LAYOUT.pill.height,
      background: PAL.ink,
      padding: 3,
      boxShadow: HARD_SHADOW,
    }}
  >
    <div
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'stretch',
        background: faster ? PAL.gold : PAL.cream,
        border: `3px solid ${faster ? PAL.goldHi : PAL.gold}`,
      }}
    >
      <div style={{width: 14, background: PAL.red}} />
      <div
        style={{
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          fontFamily: FONT_SMALL,
          fontWeight: 700,
          fontSize: TYPE.pill,
          letterSpacing: 0.5,
          color: faster ? PAL.red : PAL.ink,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        {blank ? '' : label}
      </div>
    </div>
  </div>
);

const EqBars: React.FC<{level: number}> = ({level}) => {
  const lit = Math.max(0, Math.min(BAR_BASE.length, Math.round(level * BAR_BASE.length)));
  return (
    <div
      style={{
        position: 'absolute',
        left: LAYOUT.eq.left,
        top: LAYOUT.eq.top,
        width: LAYOUT.eq.width,
        height: LAYOUT.eq.height,
        background: PAL.navyPanel,
        border: `2px solid ${PAL.goldDeep}`,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        padding: '8px 9px 0',
        boxSizing: 'border-box',
      }}
    >
      {BAR_BASE.map((base, i) => {
        const on = i < lit;
        const peak = i === lit - 1;
        const h = Math.max(6, Math.round((LAYOUT.eq.height - 14) * base * (0.35 + 0.65 * level)));
        return (
          <div
            key={i}
            style={{
              width: 9,
              height: h,
              background: peak ? PAL.white : on ? PAL.steelBright : PAL.steelOff,
              borderRadius: 3,
              borderLeft: `1px solid ${on ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.08)'}`,
            }}
          />
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: PAL.gold}} />
    </div>
  );
};

const Bolt: React.FC = () => (
  <svg width={26} height={30} viewBox="0 0 26 30" shapeRendering="crispEdges" style={{display: 'block'}}>
    <polygon points="16,1 3,17 11,17 8,29 23,12 15,12" fill={PAL.goldHi} stroke={PAL.ink} strokeWidth={2} />
  </svg>
);

const RpmBadge: React.FC<{rpm: number; glitch: number; frame: number}> = ({rpm, glitch, frame}) => (
  <div
    style={{
      position: 'absolute',
      left: LAYOUT.badge.left,
      top: LAYOUT.badge.top,
      height: LAYOUT.badge.height,
      background: PAL.ink,
      padding: 3,
      boxShadow: HARD_SHADOW,
    }}
  >
    <div
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'stretch',
        background: PAL.gold,
        border: `3px solid ${PAL.goldHi}`,
      }}
    >
      <div
        style={{
          padding: '0 8px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          fontFamily: FONT_SMALL,
          fontWeight: 700,
          fontSize: TYPE.hudLabel,
          lineHeight: 1.05,
          color: PAL.ink,
          letterSpacing: 0.5,
        }}
      >
        <span>MOTOR</span>
        <span>RPM</span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          background: PAL.mint,
          borderLeft: `2px solid ${PAL.ink}`,
          padding: '0 7px',
        }}
      >
        <SevenSeg value={lcdValue(rpm)} glitch={glitch} frame={frame} />
      </div>
      <div
        style={{
          width: 30,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: PAL.navyPanel,
          borderLeft: `2px solid ${PAL.ink}`,
        }}
      >
        <Bolt />
      </div>
    </div>
  </div>
);

export const Hud: React.FC<{
  frame: number;
  speed: string;
  faster: boolean;
  rpm: number;
  /** 0..1 equaliser fill, driver passes pow(rpm / 15360, 0.25). */
  level: number;
  /** 0..1 counter scramble during the "too fast to see" beat. */
  glitch?: number;
  /** Hide the pill text for the reference's "empty underline" transition. */
  blankPill?: boolean;
  handle: string;
}> = ({frame, speed, faster, rpm, level, glitch = 0, blankPill = false, handle}) => (
  <>
    <SpeedPill label={speed} faster={faster} blank={blankPill} />
    <EqBars level={level} />
    <RpmBadge rpm={rpm} glitch={glitch} frame={frame} />
    <div
      style={{
        position: 'absolute',
        right: LAYOUT.watermark.right,
        top: LAYOUT.watermark.top,
        fontFamily: FONT_SMALL,
        fontWeight: 700,
        fontSize: TYPE.watermark,
        letterSpacing: 0.5,
        color: PAL.cream,
        textShadow: `1px 1px 0 ${PAL.ink}`,
        whiteSpace: 'nowrap',
      }}
    >
      {handle}
    </div>
  </>
);
