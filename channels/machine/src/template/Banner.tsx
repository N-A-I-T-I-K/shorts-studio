import React from 'react';
import {loadFont} from '@remotion/google-fonts/AlfaSlabOne';
import {
  PAL,
  FONT_BANNER,
  FONT_SMALL,
  TYPE,
  LAYOUT,
  HAZARD_STRIPES,
  HARD_SHADOW,
  bannerSize,
  type Part,
} from './theme';

/**
 * Chapter banner kit: cream slab-serif panel with gold border, hazard-striped
 * ends, and a red numbered badge. Below it, the orange-red sub-banner.
 *
 * `loadFont` holds the render via `delayRender` until the woff2 arrives, so CI
 * never paints a fallback face.
 */
loadFont('normal', {weights: ['400'], subsets: ['latin']});

const partsLength = (parts: Part[]): number => parts.reduce((n, p) => n + p.t.length, 0);

/**
 * Baked spin blur on the digit zero (Scene 7: `256 TURNS A SECOND`). Ghost
 * copies hang off the glyph; no CSS filter, so the render stays deterministic.
 */
const ZeroSpin: React.FC<{color: string}> = ({color}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    {[-6, -4, -2, 2, 4, 6].map((dx, i) => (
      <span
        key={dx}
        aria-hidden
        style={{
          position: 'absolute',
          left: dx,
          top: 0,
          color,
          opacity: 0.1 + (2 - Math.abs(dx) / 3) * 0.11,
        }}
      >
        0
      </span>
    ))}
    <span style={{position: 'relative'}}>0</span>
  </span>
);

/** Text run with every `0` optionally replaced by the spinning glyph. */
const renderRun = (text: string, color: string, spinZero: boolean): React.ReactNode => {
  if (!spinZero || !text.includes('0')) {
    return text;
  }
  const chunks = text.split('0');
  const nodes: React.ReactNode[] = [];
  chunks.forEach((chunk, i) => {
    if (chunk) {
      nodes.push(chunk);
    }
    if (i < chunks.length - 1) {
      nodes.push(<ZeroSpin key={`z${i}`} color={color} />);
    }
  });
  return nodes;
};

const Hazard: React.FC<{side: 'left' | 'right'}> = ({side}) => (
  <div
    style={{
      width: 26,
      backgroundImage: HAZARD_STRIPES,
      clipPath: side === 'left' ? 'polygon(0 0, 100% 0, 78% 100%, 0 100%)' : 'polygon(22% 0, 100% 0, 100% 100%, 0 100%)',
    }}
  />
);

const Badge: React.FC<{n: number}> = ({n}) => (
  <div
    style={{
      position: 'absolute',
      left: -20,
      top: -14,
      width: 44,
      height: 44,
      borderRadius: 22,
      background: PAL.red,
      border: `3px solid ${PAL.gold}`,
      boxShadow: `0 0 0 3px ${PAL.ink}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT_SMALL,
      fontWeight: 700,
      fontSize: 20,
      color: PAL.cream,
      zIndex: 2,
    }}
  >
    {n}
  </div>
);

const TitlePanel: React.FC<{parts: Part[]; badge?: number; spinZero?: boolean}> = ({
  parts,
  badge,
  spinZero = false,
}) => {
  const size = bannerSize(partsLength(parts));
  return (
    <div style={{position: 'relative', display: 'flex'}}>
      {badge !== undefined ? <Badge n={badge} /> : null}
      <div style={{background: PAL.ink, padding: 3, boxShadow: HARD_SHADOW}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            background: PAL.cream,
            border: `3px solid ${PAL.gold}`,
            height: size + 22,
          }}
        >
          <Hazard side="left" />
          <div
            style={{
              padding: '0 22px',
              display: 'flex',
              alignItems: 'center',
              fontFamily: FONT_BANNER,
              fontSize: size,
              lineHeight: 1,
              color: PAL.ink,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {parts.map((p, i) => (
              <span key={i} style={{color: p.red ? PAL.red : PAL.ink}}>
                {renderRun(p.t, p.red ? PAL.red : PAL.ink, spinZero)}
              </span>
            ))}
          </div>
          <Hazard side="right" />
        </div>
      </div>
    </div>
  );
};

const SubPanel: React.FC<{parts: Part[]}> = ({parts}) => (
  <div style={{marginTop: LAYOUT.subGap, display: 'flex'}}>
    <div style={{background: PAL.ink, padding: 2, boxShadow: HARD_SHADOW}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          background: PAL.red,
          border: `2px solid ${PAL.gold}`,
          padding: '3px 14px',
          fontFamily: FONT_BANNER,
          fontSize: TYPE.sub,
          lineHeight: 1.15,
          color: PAL.cream,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        {parts.map((p, i) => (
          <span key={i} style={{color: p.red ? PAL.goldHi : PAL.cream}}>
            {p.t}
          </span>
        ))}
      </div>
    </div>
  </div>
);

/**
 * One banner beat. `title === null` hides the whole kit (used by the x-ray
 * finale and the end card).
 */
export const Banner: React.FC<{
  title: Part[] | null;
  sub?: Part[] | null;
  badge?: number;
  /** 0..1 entrance, driven by the beat's start frame. */
  show?: number;
  /** Baked spin blur on every `0` in the title (Scene 7 finale). */
  spinZero?: boolean;
}> = ({title, sub, badge, show = 1, spinZero = false}) => {
  if (title === null) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        top: LAYOUT.bannerTop,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: show,
        transform: `translateY(${Math.round((1 - show) * -14)}px)`,
      }}
    >
      <TitlePanel parts={title} badge={badge} spinZero={spinZero} />
      {sub && sub.length > 0 ? <SubPanel parts={sub} /> : null}
    </div>
  );
};
