// SPDX-License-Identifier: AGPL-3.0-or-later

export interface AcousticProfile {
  surface?: 'marble' | 'courtyard' | 'stairs';
  /** How much daytime birdsong carries here, from 0 to 1. */
  openAir: number;
  reflections: number;
}

/** Steps feed two early reflections without feedback. */
export function createRoomAcoustics(ac: AudioContext, out: GainNode) {
  const reflections = ac.createBiquadFilter();
  reflections.type = 'lowpass';
  reflections.frequency.value = 1650;
  const taps = [[0.026, 0.8], [0.059, 0.4]].map(([seconds, level]) => {
    const delay = ac.createDelay(0.06);
    delay.delayTime.value = seconds;
    const gain = ac.createGain();
    gain.gain.value = level;
    reflections.connect(delay).connect(gain).connect(out);
    return { delay, gain };
  });

  return {
    reflections,
    dispose() {
      reflections.disconnect();
      for (const { delay, gain } of taps) {
        delay.disconnect();
        gain.disconnect();
      }
    },
  };
}
