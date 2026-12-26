# TENKA 12.1 · The Age of Ruin

[Play 12.1](https://levitattooist-web.github.io/TENKA/embers.html?v=12.1) · [Open the original v12](https://levitattooist-web.github.io/TENKA/ruin.html?v=12)

Continue in the same browser profile to copy a v12 journey into a separate 12.1 slot. Once copied, the old slot stays available from v12. Progress then diverges between the two. Storage is local to the browser. Export a backup through the Journal before clearing site data.

![The ferry crossing](screens/ruin-bridge.jpg)

## On the road

- Tap or click to walk past a tree or resource. Hold on touch, right-click with a mouse or use E nearby to interact. Doors, foes and chests still respond to a tap. Escape stops a route or dismisses a choice.
- Tap the current weapon name or its gold slot to edit the belt. Inventory lets you put a weapon, tonic, herb, bandage or flask in any of four slots. Empty slots fill with new weapons and remedies until your first edit. A depleted item keeps its place.
- Tap an assigned slot or press 1–4. In combat, switching weapons costs 1 AP and using supplies costs 2 AP. Reselecting a weapon is free. Edit the belt between encounters.
- Tap an enemy or press J to engage. X cycles weapons in combat. Check projected damage, steps and remaining AP. Hover to preview movement with a mouse. Guard with F, treat with Q, retreat with R and end a turn with Enter.
- The fullscreen button releases focus after use. Resizing follows the visible canvas and remembers indoor and outdoor zoom separately. The browser still controls native fullscreen.
- Journal → Audio has independent music, world, combat and interface levels. Preview any of seven original pieces. Out on the road, the score leaves stretches of quiet between cues.
- Three new caches hold gear with different reach, night damage and carrying capacity. Compare finds before equipping. After an expedition, check the homecoming report for deliveries, supplies used and stalled work. The Journal keeps a record.

![Packing a remedy](screens/belt-picker.jpg)
![A shot at the weir](screens/ruin-skirmish.jpg)
![Returning after a shift](screens/homecoming.jpg)

## Playtest notes

Screens are browser captures. The belt and homecoming shots use staged equipment and a simulated trip. The bridge and encounter shots come from the journey test.

- Ran the playable route on seed 22042. Walked to the scout cache, equipped the bow and coat, crossed the river, fought the weir guards, collected supplies, recruited Ren, returned and built a house, assigned work, went inside, saved, reloaded, descended the shaft and recovered a matchlock. The harness advances normal movement and combat ticks between decisions.
- Verified a real v12 journey, separate 12.1 copy, position and inventory, reload, and original v12 reopening. Also checked belt assignment, duplicate inputs, depleted items, AP, mid-turn loading, weapon wear, retreat, defeat and recovery.
- Tested screen rotation, delayed resize, zoom, 90 seconds idle in fullscreen, Enter during combat, mouse and touch gathering, interrupted gestures, and repeated indoor/outdoor crossings. Sampled canvas pixels and animation across thresholds in the farmhouse, inn and merchant house.
- Checked 36 seeds for the opening crossing, 108 doorsteps, 180 cave checks and stream round trips. Tested map fog, pins, camps, trading, the three unique drops and a 16-hour simulated homecoming.
- Confirmed decoded audio and nonzero output in Web Audio, terrain changes on a road and bridge, weather, campfire and water layers, cave transitions, impacts, preview playback, muting and saved levels.
- One 1440 × 900 headless Chromium benchmark measured 59 / 55 / 56 fps at spawn, at night and travelling. V12 varied from 50 / 40 / 50 to 59 / 57 / 58 across runs. Short samples with enemies disabled are a regression check. Host timing varies. No measured speedup is claimed.
- Desktop Chromium and emulated touch layouts from 390 to 1194 CSS pixels were used. Native iPad Safari, OS interruptions and device speaker balance still need hardware checks. Hover previews require a pointing device.

Run the scripts under `polish/qa` with Node, Playwright and Chromium from the repository root. For example, run `node polish/qa/homeward.cjs` for the journey, `TENKA_IDLE_MS=90000 node polish/qa/input.cjs` for the extended fullscreen check and `node polish/qa/perf.cjs ruin.html embers.html` for the frame samples. Test browser profiles are disposable. The scripts use local HTTP servers. Set `CHROMIUM_PATH` if using a custom browser executable.

## Credits and continuity

Retains TENKA's artwork and licensed Gridwright materials. The new score, atmospheric recordings and effects were created for this build using Sound and mixed with effects from the existing game. Music and environmental beds load on demand. The original game and all earlier entry points remain intact.
