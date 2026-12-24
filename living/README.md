# TENKA 11 · The Living Frontier

[Play the Living Frontier](../living.html) · [Open edition 10](../frontier.html)

## A route to try

Choose a portrait, then spend up to your points allowance. A background changes the skills you remember, never your possessions. Wanderer can start immediately. Choose Woodcutter and Far sight for an easier first trip. All characters begin with four rice parcels, a tent and travel gear. Open Inventory → Character for skill ranks, wound care and blood settings.

Follow glints near Kiri or open the district map to approach resources. Gather one stone and one timber, then use Inventory → Woodcraft. Make a stone hatchet. Approach a trunk in the list or touch it near the base. Select a fall direction and chop. Walking away interrupts the work without healing the tree. Inspect the stump to collect or process its stock. A heavy trunk can be split on site. Return with a saw or fit a sawbench to a permanent workbench to improve recovery. Remove a stump to build there, or plant a seedling and allow seven days.

Build → Home offers a four-timber, one-stone hut. Leave space in front of the door. Tap it to walk in, then use Build inside. Furnish the room or improve the house to a residence and eventually a loft. Climb the stair run on foot. Put an object of up to 3 kg on the floor or on a suitable piece of furniture. Clear storage and displays before moving a piece. Search furniture in abandoned houses for salvage opportunities.

Take the north road from Kiri, follow three switchbacks and look for the cave mouth east of Bellflower Pass. A travelling lantern in your pack widens the pool of light underground. The other new roads run through Foxfire Glade and Heron Steps. Watch for boar lowering their heads. Sidestep a charge. Treat wounds with cloth, medicine or sustained rest.

## What changed

* All sixteen prior districts remain. Four new districts connect to the same trail graph. The game loads one district and can prepare two immutable terrain plates in a worker. OffscreenCanvas is optional. The existing renderer draws a cold entry synchronously if needed. District crossings still represent travel time. Outward keyboard movement at a post can cross directly. Touch uses the route card.
* The district atlas has surveyed terrain, height bands and cliff edges. Zoom by pinch, wheel or buttons. Drag to pan. The province chart is a schematic of known passes.
* Nine backgrounds, sixteen traits and nine practice skills affect carrying, awareness, gathering, construction, endurance, treatment, sales, damage and travel. Portraits identify past occupations. The field model remains the travelling ronin.
* The forest ledger keeps damage, deposits and replanting per stem. Hand-authored ornamental scenery, trees on owned land and cliff vegetation are excluded. A separate ledger tracks furniture and displays per storey. Local game saves are separate from v10. Continuing an old slot first creates a new v11 copy in the same browser profile and origin. Copies are independent. No cloud save or cross-device synchronisation.
* Fox and deer rigs use the character renderer. Short-lived tracks, an evasive response to noise, a territorial boar charge, tusk loot, blood settings and wounds add physical consequences. Large ecosystem and population simulation remain future work.

## Art and engineering standard

Retain the 30° orthographic projection and 44 × 22 ground diamond. Outside, a tile spans 1.40 m and one metre projects to about 22.22 pixels in plan. Vertical projection is scaled by cos(30°). The reference human is 1.70 m tall. Ascents subtract a shared foot height from the projected Y coordinate. Pointer inversion, fog, depth, collision and survey drawing must agree. Test both sides of every ascent. Wildlife uses the same metre-space rig convention, 16 headings, cached poses, grounded shadows and indigo edge tones. Canopy fades affect only the intervening crowns and nearest work site. Interiors use the existing separate projection with short cutovers. Exterior footprints remain more compact than simulated rooms.

Keep v10 files unchanged. The checkpoint is commit 4142f7a42276d8756dbcfd01b3ba6c8359ffcaa9. New scripts use the living prefix, with shared v10 province terrain, art, light, village routines, rig accessories, controls and audio loaded by living.html. Original portrait atlas crops, original field effects and game-specific art extend the existing Gridwright-based set. No external reference game assets are required.

## Verification

Run the scripts from the repository root with Node and Playwright. Set CHROMIUM_PATH for a local Chromium installation. Browser tests use disposable local servers and isolated save slots. Directory TENKA_QA_DIR is optional for screenshots.

| Script in living/qa | Scope and result |
| --- | --- |
| journey.cjs | Passed the four-district route from a zero-coin start, traits, tent rest, farmhouse search, packing, named home, second camp, separate stores, reload and return. Uses accelerated update ticks and navigation commands without granting materials. The first attempt was blocked at a dangerous building site. The verified site is further east. |
| forestry.cjs | Passed mobile controls, gathering, hatchet, interrupted cut, reload, fall, splitting, clearing and persistence. Later sawbench and planting checks use prepared supplies. |
| house.cjs | Passed touch placement, rotated table, jade display, upgrades, stairs, upper storage, browser reload, descent, salvage and district persistence. Supplies and upgrade currency were provided to isolate housing tests. |
| wilds.cjs | Passed 64 seeds × four new districts, checking routes to 30 authored anchors per seed. Projection checks on the first seed. |
| crossings.cjs | Passed the three ascents, four prewarmed crossings and a kiln seal taken once. The route advances the player controller with enemies and survival paused. Four worker cache hits. The test waits for preparation and does not time total latency. |
| character.cjs | Passed copying a real v10 slot with unchanged original bytes, overspending and conflict guards, new-game effects, atlas zoom, fleeing, a boar charge, treatment and reload. Uses controlled encounter positions. |
| frames.cjs | Run with frontier.html living.html and reverse order. 1440 × 900 desktop headless Chromium. Three 3.4-second windows per run, enemies disabled. FPS below are observations, not a device guarantee. |

| Run | Camp | Shrine | Travel |
| --- | ---: | ---: | ---: |
| v10 original baseline | 58 | 59 | 58 |
| v10 first comparison | 53 | 59 | 60 |
| v11 first comparison | 54 | 48 | 30 |
| v11 reverse order | 53 | 57 | 58 |
| v10 reverse order | 60 | 60 | 60 |

The busiest run included concurrent test work. Travel reached a 66.7 ms 95th percentile frame interval and returned to 16.8 ms in the reverse run. No overall frame-rate improvement is claimed. Test hardware was not an iPad. Cold terrain painting, first-use pose baking, and terrain shadows that remain after logging require further work. The tests cover overlapping sections of the requested journey, not a single uninterrupted survival playthrough.

## Next milestone

1. Measure cold and warmed crossings and sustained play in Safari on a physical iPad. Reduce single-frame spikes. Keep cached ground shadow masks separate from mutable trunks. Add adjoining terrain strips before widening the province again.
2. Prototype structural floors, supports, exterior wall segments and a continuous roof cutaway on one hillside parcel. Retain the three convenient prefab stages, stairs and furniture save format.
3. Extend hunting, working NPCs, regional threats and production after measuring the live timber and household economy. Current districts, prefab construction and authored caves are a limited first region, not a continent simulation.
