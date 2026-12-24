# TENKA   /   09   ·   Physical Presence
## Scale and art bible

Kiri was a crossing before the river moved. Keep the empty rooms quiet. Let a farmer bent over the crop, a traveller at the gate or a cup left beside the accounts tell the player who has been here. The hero’s straw hat and persimmon scarf should still read against both a blue night and a pale shoji.

### Camera contract

- Fixed orthographic view, 45° yaw about world up, 30° elevation. Positive world X goes down-right and positive world Y down-left. One coordinate step draws 22 native pixels across and 11 down. A whole diamond measures 44 × 22. Local render coordinates start at the actor’s feet.
- The length of a level plan vector before foreshortening is 31.113 native pixels per tile. Divide by metres per tile to get horizontal pixels per metre. Multiply by cos 30° for the upright scale. See SCALE in physical-world.js. In body.js, local positive Y is forward and positive Z points up. The horizontal and depth axes rotate about the vertical centreline.
- Outdoors, one step in map coordinates equals 1.40 m. A vertical metre is 19.246 px. Indoors each step equals about 0.929 m and a vertical metre is 29 px. Both the renderer and the distance counter use this calibration. A single tile is never a unit of human height.
- At normal landscape size the exterior canvas usually displays each sample at 2 CSS px. Zoom changes the sampled viewport, preserving both axes. Outdoor factors are 0.76, 1, 1.28 and 1.5. Cutaways first fit the room, then offer 1.28 and 1.5 with clamped tracking. The pointer is mapped back from the actual canvas bounds. Avoid smoothing at final presentation.

### Human ruler

| Anchor | Physical target | Game reference |
| --- | --- | --- |
| Adult | 1.70 m before headwear | About 33 px outside and 49 inside. Adult presets range from 1.56 to 1.79 m. The guardian is supernatural at 1.98 m. |
| Entry | 1.97 m | 38 exterior pixels clear above the sill, with the avatar rising up the approach steps |
| Sliding screen | 1.93 m | 56 indoor pixels, with an animated pocket opening |
| Ceiling | 2.35–2.52 m | Tall interior rear walls, low cutaway at the near edge |
| Tatami, futon | Adult bedding about 1.92 × 0.92 m | 46 × 22 axis pixels before the diamond transform |
| Low table | 0.31 m | Top about 9 indoor pixels off the floor |
| Storage | 1.10–1.45 m for tall pieces | About 32–42 indoor pixels plus projected depth |
| Work surface | 0.7–0.9 m | Bench contact at waist or below, distinct from a dining table |
| Cedar | Tall stand up to about 10.8 m in projection | Authored crowns, with compressed foreground trees for visibility |

Use this ruler for new models. The three legacy 5 × 4 exterior footprints have 11 × 9 playable interiors. At these scales the legacy cutaways give roughly 46–49% extra linear room. Retain their saved walkable addresses. Future foundations should be derived from the same metre plan on both sides of the door. The inn’s upper storey is a roofline feature only.

### Shape, light and colour

Maintain the v8 texture standard in [The Paper Road](../lantern/ART.md). Preserve ink #211e29 in crevices, night indigo #142131, faded blue #355983, rice paper #ffeac0, brass #eeb75c, red lacquer #983930 and the traveller’s vermilion #d5472e. Reserve gilding for catches of light on fittings, guard plates and the Lantern Testament. Break flat edges with a clasp, frayed cloth, tile or worn plank. Avoid saturated outlines around interactive objects.

Read light from upper left on the screen. Put contact darkness directly under soles, bins, legs and sills. Shear a dark, low-opacity copy of the pose across the ground in daylight. At night keep contact shadows and allow the shared lantern veil to determine the local temperature. The common scene pass applies mist, weather and seasonal grading to the traveller and world together. Tall foreground foliage recedes over a nearby silhouette. Keep the walkable trunk and the root of its shadow stationary.

### Actor and frame contract

- body.js holds the shared joints, tapered bone meshes, layered garment lofts, headwear, accessories and hand sockets. Each role has stature, coat, trousers, obi, headwear, tool, shoulder factor and optional skin tone. Carry new gear through the existing item identifiers. Do not put model or atlas data into saves.
- Heading zero looks down the screen, then southwest, west, northwest, north, northeast, east and southeast. Turn continuously in simulation and sample sixteen directions. One gait cycle is two steps. Derive phase from successful displacement, including wall slides. Stride lengths are 1.06 m creeping, 1.42 walking, 2.25 jogging and 2.95 sprinting.
- Idle has six phase samples. Mobile cycles have sixteen. A timed gesture has up to eleven samples. Start actions facing the point of use. Sample a grounded ankle during stance, then lift it during recovery. Keep equipment at the wrist, belt or shoulder. Layer the free hand separately. A striking hand and a casting hand should never use the same pose.
- Orthographic triangles resolve against a float depth buffer at twice native sampling on each axis. Work areas are 96 × 90 outdoors and 144 × 136 indoors before supersampling. Trim transparent margins and preserve the offset back to both feet. The atlas holds up to 640 poses and reuses two scratch surfaces. Coarse distant simulation runs without baking hidden villagers.
- Static world sprites and moving actors share the same ascending X + Y order. Sort by grounded base, never by image bounds. Indoor fittings use the walkable object index and the sliding partition uses individual panels. Foliage cutaway affects draw opacity only.
- Name new role and item keys in lower case. Environment masters and export scripts belong under physical/art. Store useful anchor fractions with each transparent plate. Keep named installation sprites in physical-tools.js and pre-cut architectural patches in physical-joinery.js. The build preview and placed object must share the same drawing path.

### Acceptance checks

Run the pose contact sheet, then walk south, reverse into the camera’s far axis and take a corner. Test each side of a cupboard, the side of a closed partition, both ends of an open screen, a merchant at dusk, a planted building, and a tall tree directly between traveller and camera. Repeat in both tablet orientations. Compare travel frame tails as well as average frame rate. A different screen crop alone is insufficient evidence of corrected scale.
