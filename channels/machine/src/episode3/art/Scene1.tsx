import React from 'react';
import {OpeningShot} from './OpeningShot';
import {ChuckHero} from './ChuckHero';
import {GearFace} from './GearFace';

/**
 * Scene 1 (frames 0-105). The first 3 s are one real 3D set with three camera
 * setups and hard cuts at 15 and 30:
 *   0-14    wide 3/4, drill driving the bolt into the girder
 *   15-29   medium, punched in on the chuck and the threads
 *   30-89   close-up, bit and bolt turning as it sinks
 *   90-104  hero chuck on flat navy
 *   105     gearbox face (the measured 106 cut ends the scene)
 */
export const SCENE1_END = 106;

export const Scene1: React.FC<{frame: number}> = ({frame}) => {
  if (frame >= 105) {
    return <GearFace frame={frame} />;
  }
  if (frame >= 90) {
    return <ChuckHero frame={frame} />;
  }
  return <OpeningShot frame={frame} />;
};
