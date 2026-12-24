# TENKA 10 • The Wanderer’s Frontier

Play [The Wanderer’s Frontier](../frontier.html). Use New Game to start with a wicker pack, canvas shelter, bedroll, knife, wraps, flint, water and four rice parcels. A six-digit numeric seed is optional. Start another book under Journal → New Game / Load. Keep the same browser and origin to resume. An export is an archival JSON snapshot. There is no import UI.

## The first day

Tap glints for materials. In Build, pitch a tent, rotate it, tap a nearby clearing and confirm. Walk up to a shelter to store supplies or sleep. Packing retrieves the contents if there is room. With a spare trail chest, leave a cache instead. A cedar hut costs four timber and one stone. Inside an unoccupied house use Build to see the restoration cost. Worn equipment is protected from transfer. Drink from Inventory and refill at a freshwater glint. Use Map to locate a pass and walk to its flag. Confirming the crossing spends several game hours.

## Architecture and visual standard

Kiri and all equipment introduced before this release retain their v9 camera, skeleton, pixel scale and lighting. The shared art is loaded from existing project paths. Road sprites have per-image ground origins in art/bake.cjs, with a runtime atlas in frontier-art.js. Additional regional art is embedded in province.js. No third-party game assets were replicated.

Each of 16 districts uses the 46 by 42 local grid and shared 44 by 22 pixel diamond. The atlas indexes districts in row-major order. A crossing records the old district, switches the active terrain, clears local lighting, fog and interaction caches and enters at the opposing pass. Only the active district’s terrain and actors run. Kiri uses the existing plate. Other districts combine authored routes and landmarks with seed-specific foliage and resource positions. Recompute crops and deposits on access by game day.

Save keys start with tenka.frontier.10. Each new journey gets its own suffix. The current district is recorded before serialisation, so the JSON carries its arrays once. Player position, inventory, gear, calendar, map notes and atlas travel with the player. Stored items, buildings, room records, dropped objects, enemies, harvests and fog stay in the district. The old physical.html and its save key are untouched. The recovery point is commit b316dd22588c739799198132988eeba6127cbe2c.

## Release checks

Run the scripts in qa from repository root with Node, Playwright and Chromium. The non-browser route check uses Node alone. Set TENKA_QA_DIR to an existing folder for captures where supported.

- journey.cjs plays seed 371 via game navigation and interaction functions with accelerated fixed ticks and touch input. It gathers supplies, crosses Cedar Sea, finds the concession, loots the logger’s box, sleeps, explores a cottage, packs up, builds Heron House and stores cloth, leaves a tent and ration at Moon Basin, reloads and retrieves the cloth. The searched cupboard stays empty. A second book leaves both the first book and a v9 sentinel intact. No inventory or position injection.
- camp.cjs tests touch placement, naming, rest and storage across a real reload. Separate supplied-resource fixtures test higher tiers, restoration and garden rules.
- atlas.cjs tests gathering, travel planning, custom text, chart discovery and regeneration. routes.cjs checked 8,208 endpoints across 810 seeded layouts. provinces.cjs rendered all 15 additions and checked 115 pathfinding destinations using controlled viewpoints. It checks routes and decoded artwork, not a manual playthrough of each.
- frames.cjs physical.html frontier.html compares the same three 1440 × 900 scenes in headless Chromium. Camp, night shrine and travel measured 55 / 60 / 59 fps for v9 and 60 / 60 / 58 fps for this build in one paired run. Median frame interval was 16.7 ms across all six samples. These short tests exclude loading. They do not establish a general speedup or physical iPad performance. Terrain baking in a separate loaded run took 126–1,056 ms per new district. The frame check excludes pass transitions.

## Next milestone

Prewarm the selected pass during its confirmation panel and measure actual iPad memory pressure and crossing latency. Add a furnished walk-in hut upgrade with storage mapped to its physical cupboard. Develop the sealed mine as a playable underground route after that. The current map connects districts by passes. Huts and tents are usable from outside. The remaining long-term plans include transport animals, wage-based logistics, faction ownership, major estates and fortifications.
