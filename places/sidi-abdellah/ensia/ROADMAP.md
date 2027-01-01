# ENSIA release 2

The current room compresses distances and connections for play. Two floors are reported. The 80 cm tile size is provisional. Confirm a second known length in each survey before using tile counts. Do not extrapolate interiors from the exterior footprint.

## Evidence to collect

Obtain a redacted plan for each level or a continuous walkthrough connecting all public doors, landings and exits. Mark north, floor names, wall and opening widths, floor-to-floor heights and at least two common reference points across levels. Capture both sides of junctions. Record only public room labels, omit occupants and private details, and keep source footage outside the repository.

| Expansion | Specific evidence | Implementation and acceptance |
| --- | --- | --- |
| Walkable stairs and amphitheatre tiers | Count risers and measure rise, tread depth, landing widths, aisle rails and head clearance | Add walkable surfaces, ramps under visible steps, rail collision and headroom tests. Walk each aisle both ways without hovering, clipping or jumping. |
| Upper floor | Align stair cores, courtyard edges, overhangs and doorways between plans | Address rooms by building and level, reuse local coordinates, show the active floor on the map and cull the ceiling above the viewer. Test actors directly above each other. |
| Elevators, where confirmed | Verify stops, accessible sides, cabin dimensions and controls | Server owns calls, destination, capacity, door timing and passenger positions. Reject boarding during travel and recover disconnected riders at a safe landing. |
| Room numbering | Verify the public directory and each door label | Give each room a stable ID independent of its display name. Generate door signs, search and map labels from the same directory. |
| Individual labs | Per-lab door, equipment, bench and window layout | Instance common furniture, load unique equipment near the room and attach computer, light and seat IDs to the room. Test all aisles with occupied chairs. |
| Library reading rooms | Trace the library entrance to each reading area and record shelving and desk spacing | Stream shelf rows by area, check aisle clearance, provide seats, and reduce chatter at the boundary. |
| Prayer rooms | Confirm public entrances, permitted access, orientation and shoe storage | Use verified routes and thresholds, quiet acoustics and clear floor space. Keep unverified or private areas closed. |
| Scientific club rooms | Confirm room assignments, approved signage and typical equipment | Use configurable signs and furniture sets so a club can move without changing the room ID. |
| Faculty offices | Establish public corridor limits and obtain permission for interior references | Model public doors first, use generic office labels, gate private interiors on the server and keep them off public routes. |
| Continuous exterior transitions | Measure threshold heights, facade anchors and doorway directions on both sides | Transform position, velocity and heading between outdoor and indoor scales. Preload the destination, hide duplicate walls and keep collision active until the server confirms crossing. Test return trips and slow loads. |
| First-person view | Check eye heights standing, sitting and using stairs | Add near-plane control, hide the local head, disable third-person cutaways, use eye-level interaction checks and offer touch sensitivity and reduced motion. Test switching views in narrow spaces. |

## Engine work in order

1. Extend the shared room schema with level IDs, surface heights, clearance, portals and stable spawn and seat IDs. Keep a flat default for existing buildings. Generate collision, maps and a connected route graph from the same data.
2. Resolve support height at the fixed simulation step on server and client. Distinguish floor height from jumping. Validate slopes, landings, door state, elevation changes and falls. Include level, support and transition state in snapshots, prediction replay, save migration and reconnect.
3. Filter interaction reach, combat, seating, visibility, voice, NPC routes and friend directions by reachable level and portal. Test two clients on overlapping floors, simultaneous crossings and reconnect during transitions.
4. Stream the current room and visible neighbors. Share materials, instance repeated props, dispose unloaded chunks and profile the busiest doorway on a phone. Reduce hidden trim and distant foliage before removing landmarks. Check peak triangles, draw calls, textures, frame time and memory after repeated trips.
5. Pilot one stair and its upper landing before expanding the floor. Require a route from every public spawn to an exit, stable 20 Hz simulation, portrait map and camera checks, and a reference review for each new area.

## Gameplay backlog

- Student-life progression, schedules, social activities and quests remain deferred. Current passers-by and teaching gestures are ambient only.
- Minigames remain deferred, including lab challenges and classroom quizzes.
