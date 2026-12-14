export const C = {
  bgTop: '#151b24',
  bgBottom: '#06080b',
  panel: '#0d1117',
  line: '#1c2431',

  accent: '#ffb03a',
  accent2: '#5eead4',

  white: '#eef3f8',
  dim: '#818c9b',

  pcb: '#2b8f66',
  pcbSide: '#14402e',
  pcbDark: '#0f3325',

  pkgTop: '#808b9c',
  pkgRight: '#4d5665',
  pkgLeft: '#333b47',

  pin: '#e0a93f',
  pinDark: '#8f6a1e',

  die: '#232a34',
  dieHi: '#39424f',
  core: '#2fbf8a',
  coreOff: '#0f3b30',

  glow: '#5eead4',
} as const;

export type Mat = {hi: string; top: string; right: string; left: string; line: string};

/** Five-tone ramps: rim highlight, top, right, left, outline. */
export const M = {
  pcb: {hi: '#6fdba6', top: '#2f9a6d', right: '#1d6a4b', left: '#134430', line: '#06201a'},
  pkg: {hi: '#b9c4d2', top: '#8793a5', right: '#586273', left: '#394150', line: '#12161d'},
  lid: {hi: '#dbe2ec', top: '#a3adbb', right: '#667182', left: '#454d5c', line: '#12161d'},
  die: {hi: '#52627a', top: '#2e3747', right: '#212836', left: '#171c27', line: '#06080b'},
  core: {hi: '#2f8f74', top: '#0c2e26', right: '#0a2420', left: '#071a17', line: '#030b09'},
  gold: {hi: '#ffe08a', top: '#e0a93f', right: '#a77a24', left: '#6f4f15', line: '#2a1c06'},
  gate: {hi: '#ffffff', top: '#eafff6', right: '#2fbf8a', left: '#1b7d5b', line: '#06201a'},
  gateOff: {hi: '#8f9bab', top: '#5f6b7b', right: '#3d4654', left: '#2a303b', line: '#0a0c10'},
} satisfies Record<string, Mat>;

export const FONT = "'Silkscreen', monospace";
