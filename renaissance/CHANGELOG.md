# TENKA · Renaissance 7 · Kiri Hollow

[Play](https://levitattooist-web.github.io/TENKA/renaissance.html?v=7) · [Previous release](https://levitattooist-web.github.io/TENKA/adventure.html?v=6) · [Art bible](ART.md) · [Game design](DESIGN.md) · [Technical roadmap](ROADMAP.md)

## December 24, 2026

**Release snapshot** — commit 1b66c2b4aa8984d00818fc78e26918b64d36fa38, main branch. V6 remains at its own URL. Renaissance first reads its new local save tenkaRenaissance_v2, then attempts to copy the old tenkaBeyondTheLantern_v1 if no new entry exists. Games progress separately after that. Home and drop records persist regardless of the old outdoor refresh. A malformed JSON save disables autosave instead of overwriting the record. Local saves stay with a particular browser and origin. Journal exports are backups. No cloud sync or import UI.

**Foundations** — Same Canvas engine, 60 Hz simulation and existing controls, no new packages at runtime. Cached depth-ordered vegetation, baked shadows, incremental screen-aligned fog stamps, frame reuse and viewport clipping. Added tufts, leaf drifts, tiny butterflies, swaying field stalks and new lantern compositions. The traveller wears an indigo tunic, red scarf and woven hat. Directional blade, bow, guard and run poses are layered on the licensed character. Smoothed waypoint following and prevented a secondary attack from striking a selected enemy twice. New title screen and responsive HUD. Touch exposes the held guard action. Combat controls are tucked away in the quiet rooms.

**Kiri Hollow** — Follow the stone lanterns up and right of camp. Tap a doorway or cross its threshold. The three residences use an enlarged cutaway on the same projected axes. A red threshold returns to the exterior. Room floor plans replace the outdoor map indoors. Each home has an independent sliding divider, a distinct furnishing layout, its own searched records, interior drops, and a return point. Visited doorways appear on the explored map. Journal preserves the ferry story. The hidden pattern unlocks a permanent four-slot sling at a carpenter’s bench for 42g, two linen and one iron. No other recipe or chapter requirement changed.

**Known limits** — Only these three buildings have cutaways. They are single-floor, unoccupied rooms, with hand-placed furniture and finite authored contents. Older camp buildings retain their v6 interactions. No working settlers, regional streaming, terrain heights, free settlement founding, seasonal cycle or new music in this release. Movement uses the original eight directions, combat layers and simulated arm/weapon gestures, without a new full-body weapon sprite pack. Some outdoor edge dressing remains non-solid. Ambient volume and effects vary by browser. iPad-sized Chromium touch emulation was tested, not physical iPadOS Safari, memory pressure or extended sessions.

## Validation

Run from the project root with Node, Playwright and Chromium. Set CHROMIUM_PATH if needed. Tests bind to loopback and use isolated browser contexts.

* **test-kiri-tap.cjs** — Set KIRI_WIDTH to 1024 or 1366. Touch inputs enter the three buildings, read the clue chain, move screens, search the tool shelf and hidden floor, exit and consult the journal. Reload twice. Verify exact inventory and no duplicates.
* **test-renaissance-loop.cjs** — Repeats the route with additional timber. Returns the goods to camp, sells valuables, builds the bench, pays for the sling, changes night and reloads. Checks closed dividers and approach routes to 30 interactive positions including doors and screens. Programmatic navigation and menu entry are used for the homecoming. No resources granted.
* **test-renaissance-legacy.cjs** — Imports an actual v6-format save, checks old progression and bag, taps and keyboard movement, build placement, drag relocation, trading, a night outing, late combat with controlled gear and enemy state, the chapter reward, reload, rollback and malformed save protection.

### Performance

Run node profile-renaissance.cjs adventure.html renaissance.html renaissance.html adventure.html adventure.html renaissance.html. Three runs per version, headless Chromium at 1440×900, auto quality, 3.4 seconds per scene, same post-load warm-up, enemies disabled. These are medians of run statistics for the synchronous drawWorld call in milliseconds. They do not measure total GPU, battery, startup or physical-device latency. The travel scene sends each version toward the same trail cache from camp using its shipped path following. Raw samples are in [frames.txt](frames.txt).

| Scene | v6 median | v7 median | v6 p95 | v7 p95 |
|---|---:|---:|---:|---:|
| Camp | 1.7 | 0.7 | 3.3 | 1.2 |
| Mist at the shrine at night | 2.2 | 1.4 | 3.6 | 2.2 |
| Woodland travel | 2.0 | 0.9 | 4.7 | 1.6 |

Both versions recorded 59–60 animation callbacks per second across these runs. The improvement is less work per frame. The comparison does not establish higher refresh rate.

## Next milestone

Convert the current cedar cabin into the first owned, furnishable cutaway. Connect its storage and a repairable work surface to the existing collection loop. Use this to validate furniture placement, doorway clearance, persistent ownership and relocation before hiring the first worker.
