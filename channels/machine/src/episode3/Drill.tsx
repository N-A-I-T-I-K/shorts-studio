import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Hud} from '../template/Hud';
import {Banner} from '../template/Banner';
import {PAL} from '../template/theme';
import {
  DURATION_IN_FRAMES,
  END_CARD_FROM,
  END_CARD_POP,
  FLASHES,
  FLASH_FRAMES,
  HOT_FLASHES,
  HOT_FLASH_FRAMES,
  beatAt,
  glitchAt,
  pillAt,
  rpmAt,
} from './chapters';
import {Scene1, SCENE1_END} from './art/Scene1';
import {MotorCutaway, SCENE2_END} from './art/MotorCutaway';
import {Scene3, SCENE3_END} from './art/Scene3';
import {Scene4, SCENE4_END} from './art/Scene4';
import {Scene5, SCENE5_END} from './art/Scene5';
import {Scene6, SCENE6_END} from './art/Scene6';
import {Scene7, SCENE7_END} from './art/Scene7';
import {Scene8} from './art/Scene8';

/**
 * Episode 3 skeleton: audio, navy backdrop, persistent HUD, chapter banners and
 * the hard white cuts. No machine art yet — scenes 1-8 fill the space between
 * the HUD and the banner.
 */

const HANDLE = '@ENGINEEREDWITHIN1';

/** Equaliser fill. It never empties: the reference keeps ~10 bars lit at 15 rpm. */
const eqLevel = (rpm: number): number => Math.min(1, 0.7 + 0.3 * Math.pow(rpm / 15360, 0.22));

export const Drill: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = beatAt(frame);
  const pill = pillAt(frame);
  const rpm = rpmAt(frame);
  const flashing =
    FLASHES.some((at) => frame >= at && frame < at + FLASH_FRAMES) ||
    HOT_FLASHES.some((at) => frame >= at && frame < at + HOT_FLASH_FRAMES) ||
    frame === END_CARD_POP;

  return (
    <AbsoluteFill style={{background: PAL.navy, overflow: 'hidden'}}>
      {/* Baked glow is allowed in Ep3: one soft pool of light from upper-left. */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(760px 620px at 26% 18%, rgba(70, 96, 160, 0.35), transparent 70%)`,
        }}
      />

      <Audio src={staticFile('music/drill.mp3')} />

      {frame < SCENE1_END ? <Scene1 frame={frame} /> : null}
      {frame >= SCENE1_END && frame < SCENE2_END ? <MotorCutaway frame={frame} /> : null}
      {frame >= SCENE2_END && frame < SCENE3_END ? <Scene3 frame={frame} /> : null}
      {frame >= SCENE3_END && frame < SCENE4_END ? <Scene4 frame={frame} /> : null}
      {frame >= SCENE4_END && frame < SCENE5_END ? <Scene5 frame={frame} /> : null}
      {frame >= SCENE5_END && frame < SCENE6_END ? <Scene6 frame={frame} /> : null}
      {frame >= SCENE6_END && frame < SCENE7_END ? <Scene7 frame={frame} /> : null}
      {frame >= END_CARD_FROM ? <Scene8 frame={frame} /> : null}

      <Hud
        frame={frame}
        speed={pill.label}
        faster={pill.faster}
        rpm={rpm}
        level={eqLevel(rpm)}
        glitch={glitchAt(frame)}
        handle={HANDLE}
      />

      <Banner
        title={beat.title}
        sub={beat.sub}
        badge={beat.badge}
        spinZero={frame >= 762 && frame < SCENE7_END}
      />

      {/* Reference flash is a glow inside the artwork: max 139/255 whole-frame
          luma, never a white frame. A 0.45 veil over the art lands there. */}
      {flashing ? <AbsoluteFill style={{background: PAL.white, opacity: 0.45}} /> : null}
    </AbsoluteFill>
  );
};

/** Re-exported so Root stays a one-line import. */
export const DRILL_DURATION = DURATION_IN_FRAMES;
