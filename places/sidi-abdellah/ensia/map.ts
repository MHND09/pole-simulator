// SPDX-License-Identifier: AGPL-3.0-or-later

// Label anchors in the playable layout's local x/z coordinates (layout.js).
// The map reads boundaries and obstacles from the room used by the simulation.
export const ensiaMap = {
  door: 'ai',
  labels: [
    ['Amphitheatre', 0, -31],
    ['Gallery', 0, -20],
    ['Computer lab', -23, -9],
    ['Second court', 0, -9],
    ['Practical labs', -23, 5],
    ['First court', 0, 5],
    ['TD classroom', 23, 5],
    ['English labs', -23, 19],
    ['Second hall', 0, 19],
    ['Library hall', -23, 33],
    ['Entrance', 0, 34],
    ['Administration', 23, 33],
  ],
} as const;
