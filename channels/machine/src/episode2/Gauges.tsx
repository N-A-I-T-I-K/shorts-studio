import React from 'react';
import {C} from '../pixel/palette';
import {PixelText} from '../pixel/Label';
import {Ink} from '../pixel/raster';
import {W} from '../pixel/grid';
import {
  cylPressure,
  lastIgnition,
  rpmExact,
  torque,
  DISPLACEMENT_CC,
  COMPRESSION,
  PSI,
  DURATION,
} from './timeline';
import {cylState} from './Engine';

/* Static spec badge under the top-left HUD. */
export const DisplacementBadge: React.FC<{show: number}> = ({show}) => (
  <div style={{position: 'absolute', left: 44, top: 936, opacity: show}}>
    <PixelText size={14} color={C.dim}>{DISPLACEMENT_CC} CC · {COMPRESSION}:1</PixelText>
    <div style={{marginTop: 2}}>
      <PixelText size={14} color={C.accent}>2.0L TURBO · DI</PixelText>
    </div>
  </div>
);

/* Torque readout, right side under the counter. */
export const TorqueGauge: React.FC<{frame: number; show: number}> = ({frame, show}) => (
  <div style={{position: 'absolute', right: 44, top: 116, textAlign: 'right', opacity: show}}>
    <PixelText size={28} color={C.accent2}>{torque(frame)} NM</PixelText>
    <div style={{marginTop: 2}}>
      <PixelText size={12} color={C.dim}>TORQUE</PixelText>
    </div>
  </div>
);

/* RPM sparkline: last 150 frames of rpm, drawn as a pixel staircase. */
const GW = 168;
const GH = 64;
const SPAN = 150;
const RMAX = 6500;
export const RpmCurve: React.FC<{frame: number; show: number}> = ({frame, show}) => {
  const ink = new Ink();
  const path: {x: number; y: number}[] = [];
  for (let k = 0; k <= SPAN; k += 2) {
    const f = Math.max(0, Math.min(DURATION - 1, frame - SPAN + k));
    const r = rpmExact(f);
    const x = Math.round((2 + (k / SPAN) * (GW - 4)) / 2) * 2;
    const y = Math.round((GH - 4 - (r / RMAX) * (GH - 8)) / 2) * 2;
    path.push({x, y});
  }
  // baseline
  ink.line([{x: 2, y: GH - 4}, {x: GW - 2, y: GH - 4}], C.line);
  // redline at ~6250 rpm
  const ry = Math.round((GH - 4 - (6250 / RMAX) * (GH - 8)) / 2) * 2;
  ink.line([{x: 2, y: ry}, {x: GW - 2, y: ry}], '#d6402a');
  ink.line(path, C.accent2);
  // current dot
  const last = path[path.length - 1];
  ink.rect(last.x - 3, last.y - 3, 6, 6, C.accent2);
  return (
    <div style={{position: 'absolute', right: 44, top: 950, opacity: show}}>
      <svg width={GW} height={GH} viewBox={`0 0 ${GW} ${GH}`} shapeRendering="crispEdges" style={{display: 'block'}}>
        {ink.render()}
      </svg>
      <div style={{marginTop: 2, textAlign: 'right'}}>
        <PixelText size={12} color={C.dim}>RPM · LAST 5S</PixelText>
      </div>
    </div>
  );
};

/* 4-LED firing strip, lights in firing order 1-3-4-2 as bangs happen. */
const LED_W = 26;
const LED_GAP = 10;
const STRIP_W = 4 * LED_W + 3 * LED_GAP;
export const FiringStrip: React.FC<{frame: number; show: number}> = ({frame, show}) => {
  const ink = new Ink();
  const last = lastIgnition(frame);
  const order = [1, 3, 4, 2];
  for (let c = 1; c <= 4; c++) {
    const x = (c - 1) * (LED_W + LED_GAP);
    const lit = last.cyl === c && frame - last.f < 9;
    const fade = lit ? Math.max(0, 1 - (frame - last.f) / 9) : 0;
    ink.rect(x, 0, LED_W, 14, lit ? (fade > 0.5 ? '#ffb03a' : '#d6402a') : '#16202c');
    ink.line([{x, y: 0}, {x: x + LED_W, y: 0}], lit ? '#fff6d8' : C.line);
  }
  return (
    <div style={{position: 'absolute', left: W / 2 - STRIP_W / 2, top: 1040, width: STRIP_W, opacity: show}}>
      <svg width={STRIP_W} height={14} viewBox={`0 0 ${STRIP_W} 14`} shapeRendering="crispEdges" style={{display: 'block'}}>
        {ink.render()}
      </svg>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 3}}>
        {[1, 2, 3, 4].map((c) => (
          <div key={c} style={{width: LED_W, textAlign: 'center'}}>
            <PixelText size={11} color={order.indexOf(c) >= 0 ? C.dim : C.dim}>{c}</PixelText>
          </div>
        ))}
      </div>
    </div>
  );
};

/* Cylinder 1 pressure + stroke, left side above the scale area. */
export const CylPsi: React.FC<{frame: number; show: number}> = ({frame, show}) => {
  const f = Math.min(frame, DURATION - 1);
  const p = cylPressure(f, 0);
  const stroke = cylState(PSI[f], 0).stroke;
  return (
    <div style={{position: 'absolute', left: 44, top: 996, opacity: show}}>
      <PixelText size={22} color={C.accent2}>{p} BAR</PixelText>
      <div style={{marginTop: 2}}>
        <PixelText size={12} color={C.dim}>CYL 1 · {stroke}</PixelText>
      </div>
    </div>
  );
};
