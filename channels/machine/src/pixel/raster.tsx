import React from 'react';
import {H, W} from './grid';
import type {Pt} from './iso';

/**
 * A tiny software rasteriser for the art layer.
 *
 * The art grid is 2x2 screen px (360 x 640 art pixels). Every shape is
 * scan-converted onto that grid and emitted as 2px-tall rects, so edges are
 * real pixel staircases at the art-pixel size, outlines are exactly one art
 * pixel, and a dither is a true per-pixel checker. Plain SVG polygons cannot
 * do that: their edges rasterise at 1 screen px, so a 2px outline sits on top
 * of 1px stairs and the picture reads as vector art.
 *
 * Output is a handful of <path> nodes (consecutive shapes of the same colour
 * share one), so the DOM stays tiny. Shapes outside the frame cost nothing.
 */
const PX = 2;
const COLS = W / PX;
const ROWS = H / PX;

type Batch = {fill: string; d: string[]};

export class Ink {
  private batches: Batch[] = [];
  private cur: Batch | null = null;

  private sink(fill: string): string[] {
    if (!this.cur || this.cur.fill !== fill) {
      this.cur = {fill, d: []};
      this.batches.push(this.cur);
    }
    return this.cur.d;
  }

  private scan(p: Pt[], emit: (r: number, c0: number, c1: number) => void) {
    const n = p.length;
    if (n < 3) return;
    const ax: number[] = new Array(n);
    const ay: number[] = new Array(n);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      ax[i] = p[i].x / PX;
      ay[i] = p[i].y / PX;
      if (ax[i] < minX) minX = ax[i];
      if (ax[i] > maxX) maxX = ax[i];
      if (ay[i] < minY) minY = ay[i];
      if (ay[i] > maxY) maxY = ay[i];
    }
    if (maxY <= 0 || minY >= ROWS || maxX <= 0 || minX >= COLS) return;

    const r0 = Math.max(0, Math.ceil(minY - 0.5));
    const r1 = Math.min(ROWS - 1, Math.ceil(maxY - 0.5) - 1);
    const xs: number[] = [];
    for (let r = r0; r <= r1; r++) {
      const ys = r + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y0 = ay[j];
        const y1 = ay[i];
        if ((y0 <= ys && y1 > ys) || (y1 <= ys && y0 > ys)) {
          xs.push(ax[j] + ((ys - y0) * (ax[i] - ax[j])) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const c0 = Math.max(0, Math.ceil(xs[k] - 0.5));
        const c1 = Math.min(COLS, Math.ceil(xs[k + 1] - 0.5));
        if (c1 > c0) emit(r, c0, c1);
      }
    }
  }

  /** Solid fill. Identical runs on consecutive rows are merged into one rect. */
  poly(p: Pt[], fill: string) {
    const d = this.sink(fill);
    let pr = -9;
    let pc0 = 0;
    let pc1 = 0;
    let rs = 0;
    const flush = () => {
      if (pr < 0) return;
      const w = (pc1 - pc0) * PX;
      d.push(`M${pc0 * PX} ${rs * PX}h${w}v${(pr - rs + 1) * PX}h${-w}z`);
    };
    this.scan(p, (r, c0, c1) => {
      if (r === pr + 1 && c0 === pc0 && c1 === pc1) {
        pr = r;
        return;
      }
      flush();
      pr = r;
      rs = r;
      pc0 = c0;
      pc1 = c1;
    });
    flush();
  }

  /** 50% checker fill: every other art pixel. `parity` flips which half. */
  checker(p: Pt[], fill: string, parity = 0) {
    const d = this.sink(fill);
    this.scan(p, (r, c0, c1) => {
      for (let c = c0; c < c1; c++) {
        if (((c + r) & 1) === parity) d.push(`M${c * PX} ${r * PX}h${PX}v${PX}h${-PX}z`);
      }
    });
  }

  rect(x: number, y: number, w: number, h: number, fill: string) {
    this.poly(
      [
        {x, y},
        {x: x + w, y},
        {x: x + w, y: y + h},
        {x, y: y + h},
      ],
      fill,
    );
  }

  /**
   * One-art-pixel line through the points. Each pixel is computed from the line
   * equation per column (or row), so clipping never changes the staircase.
   */
  line(p: Pt[], fill: string, close = false) {
    const keys = new Set<number>();
    const put = (c: number, r: number) => {
      if (c >= 0 && c < COLS && r >= 0 && r < ROWS) keys.add(r * 512 + c);
    };
    const seg = (a: Pt, b: Pt) => {
      const x0 = Math.round(a.x / PX);
      const y0 = Math.round(a.y / PX);
      const x1 = Math.round(b.x / PX);
      const y1 = Math.round(b.y / PX);
      const dx = x1 - x0;
      const dy = y1 - y0;
      if (dx === 0 && dy === 0) {
        put(x0, y0);
      } else if (Math.abs(dx) >= Math.abs(dy)) {
        const lo = Math.max(0, Math.min(x0, x1));
        const hi = Math.min(COLS - 1, Math.max(x0, x1));
        for (let c = lo; c <= hi; c++) put(c, Math.round(y0 + ((c - x0) * dy) / dx));
      } else {
        const lo = Math.max(0, Math.min(y0, y1));
        const hi = Math.min(ROWS - 1, Math.max(y0, y1));
        for (let r = lo; r <= hi; r++) put(Math.round(x0 + ((r - y0) * dx) / dy), r);
      }
    };
    for (let i = 0; i + 1 < p.length; i++) seg(p[i], p[i + 1]);
    if (close && p.length > 2) seg(p[p.length - 1], p[0]);
    if (!keys.size) return;

    const d = this.sink(fill);
    const sorted = Array.from(keys).sort((a, b) => a - b);
    let start = sorted[0];
    let prev = start;
    const emit = (s: number, e: number) => {
      const r = Math.floor(s / 512);
      const c = s - r * 512;
      d.push(`M${c * PX} ${r * PX}h${(e - s + 1) * PX}v${PX}h${-(e - s + 1) * PX}z`);
    };
    for (let i = 1; i < sorted.length; i++) {
      const k = sorted[i];
      if (k === prev + 1 && Math.floor(k / 512) === Math.floor(prev / 512)) {
        prev = k;
      } else {
        emit(start, prev);
        start = k;
        prev = k;
      }
    }
    emit(start, prev);
  }

  render(): React.ReactNode {
    return (
      <g>
        {this.batches.map((b, i) => (
          <path key={i} d={b.d.join('')} fill={b.fill} />
        ))}
      </g>
    );
  }
}
