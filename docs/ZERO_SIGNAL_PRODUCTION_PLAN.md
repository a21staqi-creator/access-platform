# ZERO SIGNAL — Production Development Plan

## Release policy

This branch is development-only. Do not merge to `main`, trigger a production Pages deployment, or publish a preview URL as a finished game until every release gate below passes. The current production game remains untouched.

## Product target

A mobile-first, landscape, third-person exploration game embedded in ACCESS. The target is a polished, original experience inspired by the production values and interaction clarity of premium console/mobile games, without copying proprietary code, maps, character assets, UI artwork, animations, or branding.

## Current baseline findings

- The game is concentrated in `src/components/game/AccessGameExperience.tsx` (single large component).
- The current scene is mostly procedural primitive geometry; it is not a finished realistic environment.
- A remote GLB is loaded from a third-party URL. This is a runtime dependency and must be replaced with a licensed, versioned, locally hosted asset with fallback handling.
- The current rigged-character path only attempts to find idle and walk clips. It has no verified run/turn/stop/foot-IK blend tree.
- The world is a single generated street with repeated block buildings, basic debris, cars, and a small orchard; it is not a geographically accurate or detailed Baghestan reconstruction.
- Mobile movement currently uses directional buttons rather than a production virtual joystick; pointer look and UI touch need a unified input layer.
- No local GLB/GLTF/FBX or PBR texture pack was found in the repository search.
- The current build script is Vite; this document does not claim that a build or device test has been run.

## Target architecture

```
src/components/game/
  core/          Game lifecycle, scene ownership, asset registry, quality profiles
  character/     Rig adapter, locomotion state machine, animation blending, foot placement
  camera/        Third-person orbit/follow, collision avoidance, camera smoothing
  input/         Virtual joystick, look pad, action mapping, pointer capture
  world/         Baghestan districts, streamed chunks, interiors, interactables
  rendering/     PBR material setup, lighting, shadows, post-processing profiles
  gameplay/      Exploration objectives, collectibles, journal, mission state
  ui/            Lobby, HUD, minimap, inventory, map, settings
  diagnostics/   FPS, frame-time, memory and asset-load telemetry
```

## Delivery phases and acceptance gates

### Gate 0 — Stability and baseline
- Preserve the existing production route and main branch.
- Establish deterministic scene teardown, resize handling, input cleanup, and asset error reporting.
- Record baseline bundle size, first-load time, FPS, and memory on target mobile devices.

### Gate 1 — Character quality (must pass before map expansion)
- Use a licensed, locally hosted humanoid GLB with a verified skeleton and consistent scale/orientation.
- Include idle, walk, jog/run, start, stop, turn-in-place, and directional locomotion clips.
- Blend clips by velocity and direction; avoid abrupt resets and foot sliding.
- Validate root-motion policy, ground contact, shadows, clothing materials, and camera framing.
- Provide a graceful loading state and a clear fallback if the model fails.

### Gate 2 — Third-person camera and touch controls
- Camera orbit/look area must not conflict with UI controls.
- Left thumb virtual joystick with dead zone and analog movement.
- Right thumb look pad with pointer capture and sensitivity settings.
- Camera collision/obstruction handling, smooth follow, recenter, and safe touch cancellation.
- Landscape prompt, fullscreen best-effort behavior, and accessible exit/pause.

### Gate 3 — Rendering and mobile quality profiles
- PBR materials with authored base-color, normal, roughness, and AO maps where available.
- Baked/static lighting for distant architecture; selective dynamic shadows near the player.
- Color grading and restrained post-processing, not expensive effects by default.
- Device tiers: low, balanced, high; dynamic resolution and pixel-ratio caps.
- LOD, frustum culling, instancing, texture compression, and chunk-based disposal.

### Gate 4 — Baghestan exploration world
- Build an original, fictionalized Baghestan-inspired map from modular, licensed assets.
- Distinct districts: entrance road, residential lanes, old center, orchard edge, public buildings, and desert outskirts.
- Enterable buildings with interiors, readable landmarks, navigation loops, and exploration points.
- Use streamed world chunks; do not instantiate the entire world at once.
- Do not claim geographic accuracy without verified map references and permission.

### Gate 5 — UI and gameplay systems
- Cohesive lobby, character selection, equipment selection, minimap, world map, journal, inventory, mission tracker, settings, and pause.
- Original ACCESS visual identity and responsive landscape layout.
- Exploration-first interactions, scanning, evidence collection, environmental puzzles, and progression.
- Avoid fake buttons: every visible control must have a working action or be clearly marked unavailable.

### Gate 6 — Release candidate validation
- TypeScript check and production Vite build pass.
- No console errors, missing assets, or unhandled promise rejections.
- Test on at least one lower-tier Android device and one modern Android device.
- Target stable 30 FPS on low/balanced and 50–60 FPS on high where hardware allows; report actual results, not promises.
- Verify landscape, touch input, pause/resume, exit, reload, asset failure fallback, and memory cleanup.
- Visual review of actual screenshots/video from devices.
- Only after all gates pass: create a release candidate and ask for approval before production deployment.

## Asset policy

Do not substitute primitive geometry or generated flat images for a rigged 3D character or a modular environment. Each external asset must have a recorded source, license, version, file size, texture dimensions, and mobile suitability. Prefer locally hosted, compressed GLB assets and KTX2/Basis textures.

## Definition of done

A successful CI build alone is not visual approval. No production publication until the character, camera, environment, interface, mobile performance, and all release checks have been physically/visually validated.
