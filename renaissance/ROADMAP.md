# TENKA · Project Renaissance

## Starting point and recovery
The independent v6 game at ../adventure.html is frozen. Source commit cd1762aeb42114bf21bcbda9501b04f60b320568. Restore by opening that entry point. Renaissance has a separate entry and save slot. Reuse the packed v6 sprites and ambience in place. Keep this archive accessible until a player-approved migration replaces it.

## Audit before implementation
* Two plain scripts and two image banks. Canvas 2D, logical pixels, 44×22 projection, 60 Hz simulation. Preserve camera, touch targeting, weather, combat wind-ups and progression. No 3D engine required.
* The 46×42 tile district uses a deterministic woodland seed around authored crossings, camp, shrine, chest and opponent locations. A* avoids blocked diagonal corners. The northwest woodland can host three dwellings without changing a chest or spawn.
* Character sheets already provide eight headings, walk, idle and actions. V6 pauses between waypoints and paints a generic attack arc. Bring weapons and continuous strides to this same renderer.
* Dense props share a spatial index but get projected, cloned, sorted and tested again on every frame. Fog rebuilds from the entire explored dictionary. Cache scene work while retaining live lights, combat and animation. Benchmark with the same logical and CSS viewport.
* Existing inventory separates unsecured supplies and home storage. Death, returning, equipment, stash and trade are interdependent. Camp building uses a constrained grid, placement previews and stored costs. No simulated jobs or active resource harvesting yet.
* Existing expeditions intentionally replenish outdoor encounters at sleep. Do not attach indoor records to this reset. V6 localStorage version 1 has no room identity or inside coordinates. Add scene-aware migration. Watch for returning players inside a new wall.
* Existing HUD contains permanent keyboard help, duplicate labels and touch targets sized for desktop. Improve touch discovery and retain shortcut support.

## Milestones and gates
A. Frame pacing, visibility, tactile movement, considered art and touch UI. Check matched camp, shrine and traversal runs, controls, combat, building and old saves.
B. Kiri Hollow. Three homes, a shared room renderer, physical doors, persistent searches, a mystery and a useful craft. Validate by walking from camp, searching, saving mid-room, returning and sleeping.
C. A first working homestead. A legal claim on explored land, rotatable structures, safe relocation, a joiner, wages and a worked timber ledger. Require a two-day economy with visible expenses and no resource duplication before expanding the catalogue.
D. Survey the upstream valley. Stream region terrain, persist deltas and road links, test travel time, camp access, gated mines and the ferry mystery before adding further districts.
E. Grow from household to clan with trade, factions and advanced craft. Require regional budgets, off-screen work simulation and observed playtime before making long-play claims.
