# TENKA 13 · The Strange Province

[Play The Strange Province](https://levitattooist-web.github.io/TENKA/province.html?v=13) · [Open the previous version](https://levitattooist-web.github.io/TENKA/embers.html?v=12.1)

![A working bakery, mill, market and field at Mulberry, day two](screens/estate.jpg)

## The first bakery

Sen wants to attend his own funeral. Look for him by the gate or open Journal and select **Find Sen**. You can track the next person from the conversation. Finishing his errand makes an invitation available in your journal. You can build first, too.

1. In **Build → Hearth Shrine**, track the abandoned timber cart southeast of the gate. Hold on a stone glint or buy a spare carved stone through Order supplies. In a fresh game the cart and one additional stone cover materials for the shrine and the bread route. Keep a coin for seed.
2. Pitch your canvas tent in a clearing. Build the shrine nearby, name it and check that your tent is inside the gold boundary. One tent supplies one resident bed.
3. At the shrine open **Build → Bread**. Place a field, mill, bakery and market. The numbers on the plan show available stock over required stock. Tap a tile to preview, turn to mirror and confirm to spend. In the Village tab, drag a line for roads or walls. Place a gate over a wall section or on open ground. Use **Survey & edit** to move or dismantle a structure.
4. Try a batch yourself. Open each station from the Hearth in order. Four wheat become three flour, then five loaves. Sell the surplus at the stall. The reserve protects the last loaf by default. Compare income, tolls and wages in **Ledger**.
5. Use **Journal → Invite Sen**, choose the shrine and check **People → Bread route**. Leave a meal in Stock and 2g in your purse for the first four deliveries. Sen works between 06:00 and 20:00. Rest until dawn in a tent if it is late. Workers keep producing when you're away in the game. Closing the game pauses time.
6. Raise your shrine to Homestead for a wider boundary, more space for workers, a carpenter and more studies. Grow the timber business through lodge, sawpit and carpenter. Some studies accept rare finds or an expensive local experiment. There are six shrine ranks and eleven studies.

![Mill placement and territory](screens/mill13.jpg)

## People and discoveries

Four recruitable specialists have their own errands, choices, work bonuses and rumours. Look for Sen, Aki, Nao and Jinen. Five hidden letter caches and two new underground sites connect exploration to research. A full bag leaves outstanding quest rewards in your journal.

![Sen’s request](screens/sen.jpg)
![Office of Lost Hours](screens/office.jpg)

## Crafting

Open Craft from Inventory or press C. Search or filter the catalogue, favourite a pattern, pin supplies, inspect where to find a missing ingredient or queue several jobs. The queue uses the supplies available when you do the work. Settlement entries link to their physical workplaces. Stock belongs to the local shrine.

![Finding bread in the pattern book](screens/craft.jpg)

## Display and saves

Open **Journal → Display**. For a new iPad journey, use Safari’s Share menu, Add to Home Screen, and Open as Web App if offered. Launch from the TENKA icon. This mode uses a standalone window and requires a connection to launch. The browser owns native fullscreen permission and may end it. The game never repeatedly requests it.

Saves live in the current browser or app on this device. A Home Screen app may have separate storage. Continue an existing journey in the same browser and profile. Version 13 can copy a v12 or v12.1 journey in the same storage. The earlier entry points and saves remain separate. The Journal export is a backup, with no cross-device import in this release.

## Playtest record

All gameplay screenshots here are captures from Chromium. Tests use isolated browser profiles and a local HTTP server. From the repository root, with Node, Playwright and Chromium available, set CHROMIUM_PATH if needed and run individual scripts with `node province13/qa/bakery.cjs` and the corresponding filename below. TENKA_QA_DIR enables screenshot output for the scenario tests.

| Check | Result |
| --- | --- |
| bakery.cjs | Started seed 22042 with 0g. Completed Sen’s errand, reloaded midway, walked to the cart, set up a tent, founded Mulberry, bought stone and built all four workplaces. First manual sale yielded 15g after toll. Rested until dawn and earned 13g net from four automated jobs in eight game hours. Reloaded the estate. Path travel was advanced through the game update function. No added currency, materials or forced teleports. |
| industry.cjs | In a staged estate a level two bakery with Sen completed 15 jobs and earned 43g net over 48 game hours away. Checked supply failures, duplicate recruitment, wages, blocked demolition, read-only remote work, research, timber production, recovery and tablet layouts. |
| survey.cjs | Staged supplies. Preview cancellation, invalid site, four-section wall, gate collision, road drag, removal, rotation, relocation, zoom, pan, material costs and reload passed. |
| visitors.cjs | Four quests, dialogue alternatives, recruitment, housing checks, letter caches and overflow rewards. With VAULTS=1, staged at both new entrances with expedition gear. Traversal, Office archer fight, loot and underground reload passed. |
| geography.cjs and vaults.cjs | 36 seeds, 252 cave checks and 36 stream round trips with at most 25 chunks resident. Compared old landmarks and checked new vault routes and protected plots across 101 seeds. |
| recipes.cjs | 38 direct patterns and seven linked workplace entries. Tested search, pinning, favourites, dependencies, saved work queue, shared materials, overweight checks, technology and bakery handoff. |
| input.cjs, fullscreen.cjs, doorways.cjs | Fullscreen zoom and rotation, control recovery after forced exit, denial and unsupported API simulations, touch input, and repeated entry and exit for farmhouse, merchant house and inn. Real iPad Safari remains unverified. |
| homeward, belt, tactics, rewards, road, hearth, atlas, audio, migration | Regression runs passed, including combat, gear, cave return, homecoming, map, audio and preserving a v12.1 journey on opening the v13 copy. |

![First paid shift and market receipts](screens/profit.jpg)

### Performance and limits

One local headless Chromium run at 1440 × 900, seed 22042, 3.4 seconds per scene, v13 first. Run `node province13/qa/perf.cjs province.html embers.html`. These are short desktop samples with variable host load. They do not predict iPad performance.

| Scene | v13 FPS | v12.1 FPS |
| --- | ---: | ---: |
| Opening | 59 | 54 |
| Kiri in night mist | 45 | 48 |
| Road travel | 58 | 52 |

Production advances on half-hour game ticks. Workers appear and move locally. Output uses shared stock rather than a full cargo path simulation. Nearby roads speed work. New economic structures open station controls, while the older furnished houses retain their walkable interiors. Walls block movement and shots. Gates are open passages. All functional new workplaces, housing and storehouses can be upgraded. The late-game population cap and economy need long-session balancing.

Next test a multi-worker town under poor harvests, blocked routes and changing demand before adding new industries. Keep the bake-and-sell route viable with one worker.
