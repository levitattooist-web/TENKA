# TENKA 12 · The Age of Ruin

[Play in your browser](https://levitattooist-web.github.io/TENKA/ruin.html?v=12) · [Continue a v11.1 journey](https://levitattooist-web.github.io/TENKA/living.html?v=11.1)

One of the old freight pumps is still turning. Someone tied an arrow to the gate pointing downriver.

## A first expedition

**New Game → Wanderer → Begin journey** works with no traits selected. The optional seed **22042** recreates the terrain in the screenshots. Tap the ground or use WASD. Tap an object to approach it. E interacts with the closest reachable object. Open the map with M, pinch or scroll to zoom and drag to pan.

Start with the bearing for Scout’s rest. Take the bow case contents and equip the cedar war bow and padded coat in Inventory. If you want to trade first, go west instead to Kiri Crossing. You can pitch your tent on dry, clear ground from your pack.

![The road east](screens/bridge.jpg)

At Broken Weir, the two Rakers can call to one another. Tap a foe to aim and tap a lit square to move. Firing from too close hurts your damage. Walk behind cover or save a point to guard after taking your shot. You can disengage. If you fall, the bundle with your lost goods stays where you went down.

| Action during combat | Keyboard |
| --- | --- |
| Attack or shoot | J or E |
| Next target | Tab |
| Change weapon | X |
| Guard | F |
| Treat | Q |
| Retreat | R |
| End turn | Enter or Space |

![An encounter at the yard](screens/skirmish.jpg)

## Something worth returning to

Open the freight box. Keep **two iron and both pieces of linen**. One piece helps Ren, a wounded joiner. The rest can become a house without chopping down a single tree. Recruit Ren and choose your own site. Open **Build → Home → Iron-braced hut**. Move the preview to open land and allow space for the entrance. Ren can also settle in a tent or a house you reclaim.

Choose **Settle Ren here** and leave a rice parcel. Each portion covers two working shifts. Salvage alternates iron and linen, with stone at permanent sites. Forage produces herbs and can add rice near a garden. A suitable workshop opens repair kits and arrow making. A full store or missing materials stops production. Read the work log before leaving.

![The first shelter](screens/indoors.jpg)

Read the ferry chart from your pack to add new leads. Open **Journal → Track home** to keep a bearing on Ren’s home or your closest shelter. Underground, follow the lamp back to daylight. Your surface bearing resumes on exit.

![Homecoming in the mist](screens/home.jpg)

## Save boundaries and scope

- This is a separate playable milestone. v12 uses local browser slots beginning with `tenka.ruin.12.`. The old district coordinates do not map to this terrain. Existing journeys remain on v11.1, checkpoint `be1e7e4a0c936e5d521f59bd5cbca4593696b3b0`.
- Keep the same browser, profile and site to continue. No cloud sync. Avoid private browsing for a long-term game. Journal contains a save export. Production follows game hours, including sleep and time spent elsewhere. Closing the browser pauses play.
- Overland travel is continuous. Homes, lofts and five underground works use short scene changes. Wilderness and minor sites vary by seed over a shared network of authored roads and major landmarks. Some structures and cave layouts repeat. The coordinate grid includes water, cliffs and a reserved underground strip.
- This release has one recruitable specialist. Ren follows and works. Squad combat, dynamic faction territories, an independent population and a supply-driven economy remain future work. Local trade prices reflect geography and skills.
- The next milestone should add a second expedition with a different tactical problem and a workshop choice, then test the long-term impact of the two work orders before adding more settlers.

## Build and regression notes

Serve the repository root as a static site. The entry point is `ruin.html`. Keep the shared art, sound and older scripts available. The exterior uses the existing 30° camera and 44 × 22 ground diamond. Character poses, lantern light, foliage, interiors and palette continue the [Living Frontier standard](../living/README.md). New terrain sheets share projected coordinates and a bounded cache. The active terrain window is 5 × 5 chunks of 16 × 16 cells each. Survey rows, chests, enemies, woods, structures and other changes are recorded separately from transient terrain.

Run these scripts from the repository root. Browser tests use Node, Playwright and Chromium. Set CHROMIUM_PATH to override the browser executable. Set TENKA_QA_DIR to an existing output folder for captures.

| Command | Scope checked |
| --- | --- |
| `node ruin/qa/homeward.cjs` | Seed 22042, no injected possessions or teleports. Accelerated travel ticks between decisions, touch actions, two Rakers, Ren, hut, shift, reload, emptied yard, tracked home, Cinder Shaft, keeper, matchlock and return to daylight. |
| `node ruin/qa/road.cjs` | Trait budget, conflicting choices, rotating and recovering a tent across reload, selling, buying and separate save slots. |
| `node ruin/qa/tactics.cjs` | Staged tactical orders, damage, retreat, finite ammunition, mid-turn resume, robbery and recovery. |
| `node ruin/qa/hearth.cjs` | Guarded recruitment, walking follower, settling, supplies, remote production, storage limits and relocation. |
| `node ruin/qa/doorways.cjs` | Staged doorstep approaches. Three buildings, repeated touch crossings, indoor reloads, keyboard exit, nonblank colour samples and continued animation. |
| `node ruin/qa/atlas.cjs` | Touch pan and zoom, fog, pin persistence, gathering, chart, underground map and exit. |
| `node ruin/qa/geography.cjs` | 36 seeds. Checked reachability of 504 major site instances, 108 doorsteps, 180 cave connections and world state on 36 streaming round trips. Peak 25 chunks. |
| `node ruin/qa/perf.cjs living.html ruin.html` | Headless desktop Chromium, 1440 × 900, 3.4 seconds per scene, enemies disabled. |

All eight scripts ran successfully in this build. The field route uses accelerated game updates and button presses. It does not establish human playtime or long-session balance. Additional subsystem tests isolate situations by setting positions or equipment. Browser touch tests use emulation. A physical iPad Pro and Safari still need testing.

| Sample | v11.1 fps | v12 fps | v12 p95 draw time |
| --- | ---: | ---: | ---: |
| Opening | 56 | 59 | 3.4 ms |
| Night | 52 | 60 | 5.6 ms |
| Travel | 37 | 60 | 5.5 ms |

The two builds use different environments. These short runs describe the sampled routes only. They do not measure long-distance streaming spikes, large settlements or device thermal limits.
