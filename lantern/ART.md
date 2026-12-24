# TENKA · Art bible 08
## The Paper Road

Kiri Hollow was a ferry village. Its last passengers are gone. From a distance the lamps invite the traveller in. At the door, the abandoned handcart and overgrown grain make the welcome feel wrong. A tiny paper boat ties the garden, the screens and the inn together. Use the same approach elsewhere. Give each place an occupation, a material, a single colour that calls to the eye and one interrupted task.

[Play the reference region](https://levitattooist-web.github.io/TENKA/lantern.html?v=8) · [Release and QA](README.md) · [Prior art direction](../renaissance/ART.md)

## Camera and pixel scale

The game uses an orthographic 2:1 diamond, equivalent to 45° azimuth and 30° elevation. Project a step along X to (+22,+11) and along Y to (−22,+11) native pixels. Keep uprights vertical and long horizontal edges on this grid. The camera origin sits at 50% of the screen width and 52% of its height. Translate relative to the camera before rounding to a pixel. Keep simulation coordinates continuous.

Use a 44 × 22 ground diamond. Outdoors the usual ratio is two CSS pixels per art pixel. Under 700 CSS pixels wide the ratio is 1.4 with a minimum canvas of 350 × 260. Indoors, fit a nominal 552 × 370 shot, bounded to 1.15–2.85×. Snap final blits. Allow smooth sampling for mist, transitions and continuous illumination. Put texture in small clusters and break a contour at a change of material.

| Subject | Native target | Registration |
| --- | --- | --- |
| Traveller and NPC pose | 64 × 64 cell, about 42 px to the hat | Feet at (32,46). Guardian uses 1.17×. |
| Handheld item | 32 × 32 icon | Keep a readable silhouette at 16 px. Reuse the painting on the ground. |
| Lantern on a cord | 12 × 19 including tassel | Top centre on the rope. Dim over the traveller. |
| Trees | 160 × 160 work cell, cropped once | Root at (80,143) before cropping. Scale around the trunk. |
| Village buildings | 5 × 4 world cells | Farmhouse anchor (111,134), merchant (112,142), inn (112,152) on cropped bases. |
| Cutaway | 11 × 9 floor plan at the same pixel scale | Entry (6.5,8.5). Use the additional floor space for movement and legible furnishings. |

## Story and materials

**Lantern Camp.** Keep a clear line from the indigo tent to the fire and along the pale north-east bend. The crane crest and vermilion parasol separate personal property from the travelling merchant. New roofs can shorten the foreground crowns. Retain the solid tree at its old root.

**Reed cutter.** Reed-coloured bindings, worn mat joins, a cold kettle, work sacks, family bedding. Break the thatch ridge and leave moss at the damp foot. Keep the letter visible against a quiet table.

**Toll keeper.** Closer-set tile ridges and regular timber bays. Deep blue cloth, brass, an orderly ledger, closed drawers and a coffer. Let the warmth through one square of paper at a time.

**Inn.** Its deeper roof and three lights identify it from the lane. The supper setting, guest book and repeated quilts suggest the size of the missing party. Match the ferry motif across the partition. Protect the route to the loose tatami.

**River and sanctuary.** Separate the cool shallows from the path with grey gravel, susuki and low bamboo. Leave both bridge decks open. The vermilion shrine, cherry branches, bronze bell and broken torii rhythm frame the guardian. Preserve negative space around the windup circle.

## Palette and light

| Role | Swatches | Use |
| --- | --- | --- |
| Soft black and indigo | #0C1C3D · #122132 · #182637 | Night depth, UI, deep eaves |
| Cedar and moss | #233929 · #48634C · #A2A74A | Overlapping crowns, wet bank and grass tips |
| Earth and timber | #402F24 · #906442 · #B9AA89 | Cut end grain, ruts, bleached thresholds |
| Brass and rice paper | #D5A854 · #E6C88E · #FFF0C9 | Touch controls and tiny highlights |
| Fire and vermilion | #A42B20 · #EC5932 · #FFDD83 | Hot core with a darker rim, festival paper |
| River and moon | #397484 · #85BCBD · #AFC9E7 | Slow ripples, distant air and reflected light |

Cast soft, broken shadows down and right from a high upper-left key. Add a second short dark contact at every heavy base. The ground plate contains static canopy and foundation shadows. The hearth, smoke, lantern pools, haze, roof occlusion and window lighting respond at runtime. Keep highlights local. A screen of uniform orange will flatten the village. At night cut holes in the indigo veil, then add the coloured spill. Apply screen-space darkness beyond all edges, including tall portrait devices.

Start in autumn. Every five expedition days advance through winter, spring, summer and back to autumn. Use the existing day counter. The quarter changes foliage, light, garden planting and winter roof caps. Snow replaces winter rain visually. The paths stay readable and the rivers stay open. Preserve the existing day and night selection, weather state, trade rules and reward tables.

## Movement, drawing order and collision

Choose the direction from displacement. The clockwise frame sequence in screen coordinates runs S, SW, W, NW, N, NE, E, SE. Use four idle cells at 6 Hz, eight walking cells at 10 Hz nominal and six running cells at 12 Hz nominal. Use the distance phase in silk.js for locomotion. Keep the foot planted as the scarf lags. Pose the visible weapon separately so a blade can cross from behind the body into the strike. Check all headings after a change. Attach the same icon to a found object, its drop and its inventory row.

Sort by world X + Y from the feet, merging fixed and moving draws. Dim overlapping tree crowns, roofs, furniture, cords and the appropriate sliding-screen segment locally. The display footprint never defines collision. Let the existing tile mask, door threshold, furniture cells, nine partition segments, open state and camp rules govern traversal. A building opens a separate cutaway with a short transition. Save the room ID, search state, screen position and loose goods. Preserve IDs even if a cupboard is repainted.

## Asset organisation and review

- **lantern/art/watershed.js** holds the plan for the continuous ground. Run `node lantern/art/print.cjs` to export the 2820 × 1412 WebP at origin (1366,222). Reprint after changing a bank, footprint or route.
- **lantern/art/carve.js** and **plate.js** supply building and furniture poses. Run `node lantern/art/press.cjs` to pack joinery.js. Each base key supports an open patch and houses also carry night, combined and frost variants. The renderer composites these before applying fade.
- **relics.js** holds 17 aligned WebP cutouts. The three original generated RGBA sheets are in the art direction conversation. The build consumes only the reduced sprites. The crop, alpha and anchor recipe is `node lantern/art/bind.cjs landmarks.png fittings.png workshops.png`, using ImageMagick and three 1254 × 1254 inputs in that order.
- **grove.js** draws the seasonal library and bronze bell. Vary silhouette before tint. Cache per type, variation, scale and season. **silk.js** supplies poses, equipment, items, chests and freight. **afterglow.js** places the additional scenery, lights, smoke, fire, chart and water detail.
- Name new world accents `ink_<noun>` and match the noun to its atlas record. Use clear, stable lower-case identifiers for gameplay. Keep material-specific overlays separate from action and save data. Existing Gridwright assets remain part of the environmental and sound banks. Never import frames from references.
- Review the actual camp, lane, three rooms, shrine and crossing at day, night and in rain or snow. Walk from behind a building into a door. Check the narrow portrait frame after rotating from landscape, then visit a crowded camp. A beautiful still fails review if it hides a target, obscures the traveller or changes the route.
