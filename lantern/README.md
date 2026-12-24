# TENKA 8 · The Paper Road

[Play](https://levitattooist-web.github.io/TENKA/lantern.html?v=8) · [Art bible](ART.md) · [Play v7](https://levitattooist-web.github.io/TENKA/renaissance.html?v=7) · [Recover the complete pre-upgrade tree](https://github.com/levitattooist-web/TENKA/tree/8493e711ef6e5984a8981e35764f1ae8cf8c569b)

## 24 December 2026

The release keeps the Canvas 2D renderer, movement and encounter rules, camp economy, gathering, equipment, chapter progression and save schema. The visual benchmark follows Lantern Camp, the abandoned ferry village, the woodcutter's road, two river crossings and the old shrine. Enter the reed cutter’s home, toll keeper's residence and inn through their doors. The other structures remain outdoor landmarks or existing camp facilities.

The new art includes a continuous terrain plate, independently sorted trees and fixtures, seasonal crowns, weathered thatch, tiled roofs, a planted garden around each cutaway, woven screens, a bronze bell, moving water, a hand-animated hearth, lamp strings and colour changes through the year. A local chart follows the traveller. The full map remains north-up. No extra regions, economic systems or story branches were added.

**Persistence.** On this site's origin the browser uses tenkaLantern_v3, with first-load fallback to tenkaRenaissance_v2 and then tenkaBeyondTheLantern_v1. Existing slots remain available. Progress diverges once you play either version. Saves are local to the same browser and device. Keep this slot across visual revisions. No cloud transfer.

## Verification

Run from the repository root with Node, Playwright and Chromium. Set CHROMIUM_PATH for a local executable. The atlas scripts are offline tools. Use a static HTTP server at the repository root to play locally.

| Script under lantern/qa | Verification |
| --- | --- |
| touch.cjs | Tap-only path from camp through all three homes, screens, journal, pattern and two reloads. Tested at widths 1024 and 1366 with touch emulation. |
| loop.cjs | Three homes, all 30 interaction points reachable, closed-screen blocking, sale of retrieved goods, bench and sling costs, rest, reload. |
| legacy.cjs | V6 importer, equipment, combat, trade, placement, relocation, night expedition, pedestal, corrupt-save protection. |
| upgrade.cjs | V7 indoor import, searched furniture, dropped rice, open screen, old slot untouched, four seasons, all 17 cutouts, expanded camp and reload. Uses a seeded test inventory. |
| poses.cjs | Eight headings compared to displacement, 1,216 pose draws, equipment swaps and 30 distinct inventory images. |
| album.cjs | Rendered screenshot fixtures. Moves the camera and player to authored locations and selects weather for comparison. Actual touch path runs independently. |
| frames.cjs | Run `node lantern/qa/frames.cjs renaissance.html lantern.html`. See [raw observations](qa/frames.txt). |

In one paired 1440 × 900 headless Chromium run, the three 3.4 second samples gave the following results. The test uses the same camera coordinates and disables live enemies for repeatability. FPS measures animation callbacks. The draw column measures JavaScript work issuing render commands, excluding GPU completion.

| Scene | V7 fps | V8 fps | V7 median draw | V8 median draw |
| --- | ---: | ---: | ---: | ---: |
| Camp | 59 | 60 | 0.7 ms | 1.1 ms |
| Night shrine, mist | 59 | 60 | 1.3 ms | 1.5 ms |
| Travelling | 59 | 57 | 1.0 ms | 1.3 ms |

The richer art costs some render time. The median frame interval stayed at 16.7 ms, with a few longer travel frames. No physical iPad Pro or sustained battery and thermal test was available. Large soft shadows are baked into the terrain. Seasonal changes are visual. Physical entry uses a separate cutaway. A follow-up fixes the edge of the interior vignette on portrait screens.

**Next milestone.** Profile a continuous trip from the crowded camp through the sliding screens and back across the river on iPad Safari. Check memory when changing seasons and tune large foreground occluders before committing to another district.
