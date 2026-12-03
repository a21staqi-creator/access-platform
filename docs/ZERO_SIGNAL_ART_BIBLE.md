# ZERO SIGNAL — Art Bible

## Visual identity
- Original ACCESS universe; no copied military insignia, maps, character likenesses, weapon silhouettes, UI layouts, or proprietary assets.
- Mood: grounded Iranian small-town atmosphere after a mysterious communications blackout.
- Palette: charcoal, dusty limestone, faded clay, oxidized metal, muted orchard green; ACCESS lime is reserved for navigation and signal readability.
- Rendering target: physically based materials, restrained bloom, cinematic exposure, readable silhouettes, fog used for depth rather than hiding missing geometry.

## Playable character: Field Explorer
- Original adult protagonist, neutral and practical field-researcher design.
- Full-body humanoid with a clean deformable topology, facial expression blendshapes, complete fingers, and a production-ready skeleton.
- Clothing: layered dark field jacket, weathered fabric trousers, reinforced boots, gloves, low-profile backpack, chest straps, radio pouch, wrist scanner and small fabric details.
- Surface work: fabric weave, stitching, worn edges, dust accumulation, subtle roughness variation, believable skin and hair materials.
- No real-world tactical insignia or functional weapon attachments.
- Required animation clips: idle, walk forward/backward, jog, start, stop, left/right turn, crouch, interact, inspect signal, stumble and recovery.
- Animation acceptance: stable foot contact, no visible sliding at normal speeds, correct root orientation, no mesh intersections at shoulders/knees.

## Supporting characters and autonomous entities
- Chapter one uses non-human autonomous signal drones as the primary moving hazards.
- Drone silhouettes must be original, readable at mobile resolution and visually distinct by behavior and emissive color.
- Future human NPCs require individual silhouettes, clothing variations, facial rigs and authored animation sets; no repeated identical crowd clones.

## Exploration equipment
- Spectral scanner: fictional handheld sensor/visor with a cyan scanning aperture and a readable pulse effect.
- Signal beacon: small deployable fictional navigation marker with ACCESS-lime status lighting.
- Pulse shield: abstract defensive energy field; no real-world weapon counterpart.
- All equipment is designed for discovery, navigation and readable gameplay feedback. No functional real-world weapon construction or operation detail.

## Baghestan environment
- Four modular districts: old quarter, residential lanes, market passage and orchard edge.
- Architecture inspired by the broad character of a small town in eastern Iran, without copying private homes or exact real-world floorplans.
- Buildings need open doorways, navigable interiors, partial collapsed roofs, room-to-room sightlines, debris, furniture silhouettes and collision volumes.
- Environment asset set: plaster and brick wall kits, roof fragments, door/window frames, street lamps, utility poles, abandoned civilian vehicles, orchard trees, signage and small interior props.
- Every asset needs source, license, author, version, texture sizes, triangle count, draw-call budget and mobile suitability recorded.

## UI / UX
- Landscape-first mobile web experience with third-person camera.
- Left analog movement control; right-side drag area for camera look; distinct contextual interaction control.
- HUD hierarchy: vitality/energy, objective, minimap, signal discovery count and equipment state.
- Menus use accessible contrast, large touch targets, safe-area spacing and consistent motion timings.
- Settings expose graphics quality and control sensitivity. Pause must stop simulation and audio, not merely cover the screen.

## Mobile performance budgets
- Target 30 FPS minimum on supported mid-range devices; aim for 60 FPS on higher-tier devices.
- Prefer texture atlases, compressed textures, instancing, merged static geometry, frustum/occlusion culling and district streaming.
- Avoid unbounded particle counts, expensive full-screen post effects and per-frame React state updates.
- Every imported GLB must be locally hosted, license-verified, rig-checked and tested on a real Android browser before acceptance.

## Acceptance checklist
- [ ] Licensed local hero character with full animation set.
- [ ] Character visual approval from actual in-game screenshots.
- [ ] All four districts have navigable interiors and working collision.
- [ ] Discovery points, prompts and mission progression work with touch and keyboard.
- [ ] No missing assets, runtime errors or console warnings in a full play session.
- [ ] Low, balanced and high graphics profiles verified on real devices.
- [ ] No production deployment until all checks pass.
