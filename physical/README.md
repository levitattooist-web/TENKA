# TENKA 09   /   Physical Presence

[Play v9](https://levitattooist-web.github.io/TENKA/physical.html?v=9) · [Return to v8](https://levitattooist-web.github.io/TENKA/lantern.html?v=8) · [Scale and art bible](ART.md) · [Test timings](qa/frames.txt)

Light the fire, tap the pace control and zoom in under the map. Follow the stone lamps up and right to the thatched house. Pass the visitor at the door, try the paper screen, then bring the contents of the tool shelf back to camp. A carpenter visits a working bench by day. Other visitors use the smithy and stall.

## Release and rollback

Version 8 is preserved at commit f0a0c2d7a80d26365e25bfaa5ad8758950784f67. Every version 9 path is additional. The original terrain, vegetation, interface components and authorised Gridwright assets remain shared and unchanged. Run from the repository root over HTTP. The entry point is physical.html.

The game reads tenkaPhysical_v4 first. If there is no v9 save, it reads tenkaLantern_v3, then tenkaRenaissance_v2 or tenkaBeyondTheLantern_v1 on the same browser origin. A new save goes to the v9 key only. There is no cloud sync or write-back. Avoid simultaneous v9 sessions. A damaged save inhibits autosaving. Feet and room drops can be nudged to legal positions when furniture has become solid.

## Audit and changes

- V8 had a single painted actor frame for many jobs, fixed time cadence, loose equipment offsets and a static merchant. The new orthographic articulated model bakes visible poses on demand, including the player, three enemy types and fourteen visitor roles. Adults have different statures and costumes. Gear follows wrist, back or belt anchors. Movement uses measured stride, braking, turn anticipation, swept collisions and a stamina cost for sprinting. Sneaking shortens hostile detection range.
- The original camera mixed scales at low and high zoom. We kept the 2:1 grid, hand-painted watershed and game rules. The two projection calibrations, lighting conventions and exceptions are in the art bible. Recut buildings, higher lintels, rescaled furniture, interior shadows, animated partitions and denser solid furnishings share the original save coordinates. Converted four transparent workshop sprites for both preview and final construction. Reviewed the existing icon and ground item library and retained its thirty supported entries.
- Living Kiri has a daytime rotation of seven callers plus the farmer and fisher. A trader and watchman work the camp. Three additional daytime guests depend on the bench, smithy and stall. Routes change when structures move. Conversations react to discoveries. Shifts and travel restart on load. Visitors do not impose additional wages or generate duplicate income.
- The camera follows in close view. Tap minus or plus under the map, or use the keyboard minus or equals keys. The pace button cycles jog, sprint, walk and sneak. Hold Shift, R or C respectively for the last three. WASD moves, E interacts, J attacks, F guards and Space dodges.

## Verification

The QA scripts run from the repository root with Node, Playwright and Chromium. Set CHROMIUM_PATH for a custom browser. Use TENKA_QA_DIR to choose a folder for captures. Run timed tests separately.

| Matched desktop scenes at 1440 × 900 | v8 fps | v9 fps | v8 draw median / p95 ms | v9 draw median / p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Camp | 60 | 60 | 0.9 / 1.4 | 1.0 / 3.2 |
| Shrine in mist | 59 | 60 | 1.2 / 1.8 | 1.4 / 2.8 |
| Travel | 60 | 60 | 1.0 / 2.6 | 1.2 / 3.4 |

Run node physical/qa/frames.cjs lantern.html physical.html for three 3.4-second samples per build. We disabled active enemies in both for a reproducible route. V9 keeps its residents. Earlier runs returned 59–60 fps in both builds. One frame per second is within the observed variation. The renderer does more work on new poses. The table measures CPU time inside drawWorld and frame callback cadence, excluding display latency.

The separate load.cjs run at 1194 × 834 with touch enabled took six seconds per scene. A developed camp with seven visible visitors rendered at 60 fps with 3.6 ms p95 draw time. The rainy night merchant cutaway returned 60 fps with 0.5 ms p95 draw time. These are Chromium results on the development host. Safari, battery use and sustained hardware performance still need a physical iPad check.

- motion.cjs tests eight reversals, stride, stamina, contact, doors, the four paces, 30 drop and icon branches, and 150 rig samples. A reversal settles within eight simulation ticks at 60 Hz.
- rooms.cjs checks 328 floor routes, 77 blocked cases, 50 interaction states, saved positions and nine camera combinations.
- life.cjs tests conversations, rotating callers, day and night occupancy and routing. Set TENKA_LIFE_LAYOUTS=100 for 240,000 simulation steps with eight visitors.
- touch.cjs and loop.cjs exercise Kiri on touch screens, including all three homes, the pattern, trading, crafting, resting and repeated reloads. legacy.cjs and upgrade.cjs exercise older saves, corrupt-save handling, construction, combat, seasonal rendering and chapter completion.
- album.cjs, field.cjs and poses.cjs capture the world, close views and the wardrobe. film.cjs records the game canvas at a fixed 30 fps using staged weather, locations and equipment. Its playback rate is independent of the benchmark.

## Scope and next milestone

This pass covers the existing valley and the three Kiri interiors. The rig uses rigid procedural joints with finite pose samples. It has no cloth solver or fully planted terrain IK. Rest and sleep use related kneeling poses. Mining and chopping have pose support only. The inn loft, other enterable buildings, recruited employees and offscreen industry are future work.

Next, test the hottest scene on actual iPad Safari. Prototype one persistent carpenter shift from shelter to supply store to bench, with a visible input, output, wage and a saved work state. Validate item conservation and save migration before adding more occupations.
