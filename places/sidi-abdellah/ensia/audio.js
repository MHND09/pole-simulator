// SPDX-License-Identifier: AGPL-3.0-or-later

// Approximate sound mix for the playable layout. Bounds follow layout.js and floor.js.
const profiles = /** @type {const} */ ({
  hall: { surface: 'marble', openAir: 0, reflections: 0.32 },
  court: { surface: 'courtyard', openAir: 1, reflections: 0.04 },
  courtGallery: { surface: 'courtyard', openAir: 0.56, reflections: 0.14 },
  passage: { surface: 'marble', openAir: 0.28, reflections: 0.22 },
  stairs: { surface: 'stairs', openAir: 0, reflections: 0.28 },
  classroom: { openAir: 0, reflections: 0.17 },
  computerLab: { openAir: 0, reflections: 0.14 },
});

/**
 * Takes ENSIA room-local coordinates, with +z towards the entrance.
 * @param {number} x
 * @param {number} z
 */
export function ensiaAcoustics(x, z) {
  if (x >= -11 && x < 11 && z >= -16 && z < 12) {
    const covered = x < -7.35 || x >= 9.3 || Math.abs(z + 2) < 1 || z >= 10.8;
    return covered ? profiles.courtGallery : profiles.court;
  }
  if ((Math.abs(x) < 9.5 && z >= 12 && z < 17) ||
      (Math.abs(x) > 4.9 && Math.abs(x) < 9.2 && z >= -20 && z < -16)) {
    return profiles.passage;
  }
  if (x >= 11 && z >= -2 && z < 12) return profiles.classroom;
  if (x < -11 && z >= -16 && z < -2) return profiles.computerLab;

  // The avatar walks beside the amphitheatre steps on the flat aisles and rear landing.
  if ((Math.abs(Math.abs(x) - 8.45) < 1.2 && z >= -35.5 && z < -26.42) ||
      (Math.abs(x) < 8.85 && Math.abs(z + 26.42) < 0.5)) return profiles.stairs;

  return profiles.hall;
}
