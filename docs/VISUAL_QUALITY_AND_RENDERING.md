# Visual Quality and Rendering Guide

## Status and evidence

The user approved the visual direction and identified the first three supplied images as *Disco Elysium*. The Saigon shop/house images provide local architecture, the poster wall provides layered flyer detail, and the final alley/corner photo provides layout and prop reference. The poster-wall image was attached twice. Use these references for original art; do not copy game assets or signage.

The project has a procedural Saigon corner art blockout in `BootstrapScene`: painterly facade/flyer canvases, two shop fronts, an alley opening, curb/steps, street props, overhead wires, angled camera, and warm directional lighting. The first playable slice adds a small original rounded character with procedural arm/leg swing, a notice marker, walkable route, objective HUD, and pause/result panels. It is a prototype presentation, not an authored rig or final character asset. Performance measurements have not been collected. Profile values are provisional budget ceilings, not measured device results.

## Approved art direction

**A painterly, angled 3D view of a lived-in Saigon street corner: locally recognizable shophouses and alley details, dense but readable composition, and dramatic light and shadow inspired by *Disco Elysium*.**

Preserve the high oblique/isometric-like camera, painterly texture, selective linework, strong value groups, layered staging, and a clear eye path. Adapt those qualities to Saigon storefronts, shutters, awnings, balconies, overhead wires, air conditioners, stools, bicycles/scooters, doors, stacked goods, and Vietnamese signs where relevant to the approved game loop.

Use large readable building masses first, medium architectural features second, and sparse grime/flyers last. Let a warm light, sign, doorway, or character lead the eye. Keep routes, doors, characters, and interaction prompts clear. Meaningful text must be reviewed Vietnamese copy; never rely on generated gibberish.

The *Disco Elysium* references are darker and denser than the supplied Saigon house images. Borrow camera, painted treatment, value design, and narrative staging; do not transplant their post-industrial setting, props, palette, or grim tone literally. The last street reference is a photograph, so use it for spatial arrangement and lived-in objects, then render those in the approved painted style. Avoid uniform dirt, equal detail everywhere, noisy textures, flat unlit facades, and clutter across playable routes.

## Comparison reference

*Disco Elysium* is the approved visual-language reference. It is used to compare visible qualities such as camera, painterly treatment, value hierarchy, and staging. This guide does not assert that it represents an AAA production category or claim that this project has an AAA budget or scope. A separate AAA title can be added if the user wants a production-bar comparison.

## Scoring method

Score a named capture at its target resolution and gameplay distance. Use integer scores 1–10 and report confidence plus the exact screenshot/clip/timecode behind each finding.

| Score | Anchor |
|---|---|
| 1 | Missing, broken, or unreadable; visual intent is not apparent. |
| 5 | Functional and understandable, but generic, inconsistent, or visibly unfinished. |
| 8 | Clear, cohesive, deliberate, and polished at gameplay distance; only small defects distract. |
| 10 | Exceptional consistency and readability across motion, states, and target devices; no material weakness in the reviewed sample. |

Do not award a 10 for one attractive still when other critical states are absent. Common generated-asset risks below are checks, not claims about defects already seen in this project.

### Weighted rubric

| Category | Weight | What to measure / objective checks | Common generated-asset risks |
|---|---:|---|---|
| Camera and frame composition | 15% | Oblique camera, focal path, scale, framing, depth layers, route visibility. Check overlaps, subject bounds, route visibility, and one-second focal read. | Static poster composition hides playable space; inconsistent perspective; every element centered. |
| Environment identity and storytelling | 15% | Saigon-specific architecture, useful landmarks, functional street props, visual clues. Check if shop, home, doorway, alley, and route read without labels. | Generic or mixed-region architecture; repeated props; culturally vague details. |
| Form and silhouette | 10% | Building masses, doors, characters, props, separation at gameplay distance. Check grayscale thumbnails and reduced-size captures. | Weak proportions; props melt into walls; details replace readable shapes. |
| Painterly material and detail hierarchy | 12% | Brush/paper variation, edge treatment, primary/secondary/tertiary detail. Inspect tiling, texture frequency, and material boundaries at native and reduced size. | Smearing, obvious repeats, halos, every surface equally busy. |
| Lighting, color, and value design | 12% | Focal light, shadow groups, warm/cool balance, stable color identity. Check contrast, clipping, shadow direction, grayscale separation. | Muddy midtones, arbitrary bloom, conflicting lights, over-saturated accents. |
| Gameplay readability and affordance | 12% | Routes, interactables, prompts, actor, immediate objective. One-second check: focal subject, current state, available action, likely result. | Doors/targets buried by decor; ambiguous glows; prompt detached from object. |
| Animation, contact, and weight | 8% | Motion intent, foot/hand/prop contact, starts/stops, turn transitions. Review frame-by-frame for sliding, float, snap, penetration, timing. | First slice has procedural capsule limbs and swing only; contact fidelity needs screenshot/video review and is not representative of the final character. |
| Game UI and interaction states | 8% | Hierarchy, legibility, focus, button states, feedback, fit with game world. Check keyboard/controller navigation, target-distance reading, and every applicable state. | Objective, read-notice, pause, complete, and retry states now exist. No full game title/menu/settings flow or controller navigation. |
| Cohesion and technical image integrity | 8% | Agreement across model/material/light/effects/UI/camera; shimmer, aliasing, clipping, z-fighting, blur, pop-in, transparency. | One still showed a coherent palette and no obvious render error; motion and other profiles remain unreviewed. |

Use these category-specific anchors in addition to the shared 1/5/8/10 scale above:

| Category | 1 | 5 | 8 | 10 |
|---|---|---|---|---|
| Camera/composition | No focal path or play space is visible. | Subject is identifiable but framing/overlap obscures some play space. | Focal path and playable routes read immediately. | Composition remains intentional and readable across motion and states. |
| Environment/story | Generic or unreadable place. | Some Saigon cues, but repeated or disconnected. | Distinct local landmarks and lived-in details support navigation. | Highly specific place identity with every major detail serving play or story. |
| Form/silhouette | Important forms merge or proportions fail. | Main forms read, but clutter/scale errors distract. | Actors, doors, props, and buildings separate at play distance. | Expressive forms remain distinct through movement, overlap, and profile changes. |
| Painterly materials | Flat, broken, or noisy surfaces. | Some painted variation, applied uniformly. | Brush/detail hierarchy is cohesive and readable. | Rich, controlled surfaces preserve hierarchy from thumbnail to close view. |
| Lighting/color | Focal subject and values are lost. | Basic separation, inconsistent mood or contrast. | Controlled warm/cool/value groups support focus and navigation. | Nuanced, stable mood with excellent readability across all target conditions. |
| Gameplay readability | Player cannot identify action or result. | Labels compensate for unclear visual affordance. | Action, target, and likely result read quickly. | Critical states stay unmistakable under motion, effects, and dense information. |
| Animation/contact | Missing or visibly broken motion/contact. | Intent reads, but sliding/snaps/timing distract. | Grounded actions and transitions communicate weight and intent. | Expressive, exact contact and transitions stay polished in every relevant state. |
| UI/states | No hierarchy, access, or useful feedback. | Usable but generic/incomplete states. | Cohesive, accessible hierarchy with clear feedback and navigation. | Fast, clear, inclusive, and consistent across every required input/state. |
| Cohesion/integrity | Layers conflict or technical defects block play. | Mostly coherent with visible mismatches/defects. | Layers agree; defects are minor at target distance. | Cohesion and image stability hold across scenes, motion, and quality paths. |

### Current comparison score

| Category | Current project score | *Disco Elysium* | Gap / confidence |
|---|---:|---:|---|
| Camera/composition | 5/10 | 8/10 (reference stills) | 3 points; angled street reads, but the broad road dominates and the side wall interrupts the corner. Medium confidence. |
| Environment/storytelling | 5/10 | 9/10 (reference stills) | 4 points; local storefront cues exist, but the blockout is sparse and repetitive. Medium confidence. |
| Form/silhouette | 5/10 | 8/10 (reference stills) | 3 points; simple forms read, but lack the reference's expressive staging. Medium confidence. |
| Painterly material | 3/10 | 9/10 (reference stills) | 6 points; brush marks appear on road/facades, but it still reads as clean low-poly geometry. High confidence. |
| Lighting/color | 5/10 | 9/10 (reference stills) | 4 points; warm key light and shadows set mood, but atmospheric depth and tonal variation are limited. Medium confidence. |
| Gameplay readability | Not assessed | Not applicable to concept-only reference samples | Need playable route/interactions |
| Animation/contact | Not assessed | No motion reference provided | Need character/prop clip |
| UI/states | Not assessed | No approved UI reference provided | Need UI images and input scope |
| Cohesion/technical integrity | 5/10 | 8/10 (reference stills) | 3 points; palette is coherent and no obvious render error appears in one still, but motion/profiles are unreviewed. Low confidence. |

**Environment blockout score: 4.7/10** across the six visible categories above (weights renormalized over assessed categories). **Overall game visual readiness remains unscored** because no actor-led play, animation, interaction states, game UI, or success/failure states exist. Painterly material fidelity is the weakest visible category. The 8–9 reference scores rate only the supplied *Disco Elysium* stills as visual samples; they are not a score of the full game or an AAA production ranking. Scores measure presentation, not budget, team size, or content volume.

## Visual-state review matrix

| State | Status | Main review points |
|---|---|---|
| Quiet exploration | Manually reviewed in Chrome at 960×720, Ultra; explorer at start and objective HUD visible | Route, landmark, character scale, focal path |
| Dense/high-information street | Not built | Detail hierarchy, contrast, occlusion, frame budget |
| Core challenge/action | Read-notice completion and road-boundary failure manually verified in Chrome | Affordance, timing, target response, audio/VFX sync |
| Menu/shop/dialogue | Pause/resume/restart panels built; no full title/menu flow | Hierarchy, focus, safe area, text scale |
| Selection/progression | Mechanics pending | Selected/available/locked/affordable states if applicable |
| Success/failure/reward/loading/empty/recovery | Notice-read success, road failure, and retry manually verified; reward/loading/empty states not applicable or not built | Clear message and next action |
| Close character / wide environment | Procedural rounded explorer visible in the wide scene; no close character review | Face/silhouette/grounding; landmarks/routes/depth |

For future captures, record resolution, device, selected profile, camera distance, and motion state. If annotating, mark the focal path, competing focal points, occlusion, unclear state indicators, and highest-impact correction. Unprovided states remain unevaluated.

## Art implementation guide

### Scale, shape, palette, materials

- Set one world-unit convention before production; record player, door, curb/step, shop bay, and prop dimensions in asset briefs. Do not derive world scale from concept-art pixels.
- Build facades from readable planes and stepped silhouettes. Keep shutters, awnings, sign bands, balconies, AC units, wires, and flyer clusters modular.
- Start with warm aged plaster/paper, cool teal or blue-green shutters/shadows, concrete gray, dark wire/metal, and small warm sign/light accents. Verify contrast in scene lighting, not only as swatches.
- Layer broad value/color fields, hand-painted mid-frequency variation, then sparse close-up wear. Use grime to decorate forms, never hide weak forms.
- Prefer baked/vertex-painted broad variation and limited dynamic lights for gameplay focus. Do not use post-processing to fix unreadable values.

### Camera and staging

- Use a high oblique camera that sees playable floor, facade, and doorway. Tune angle/FOV against the player model and route width in blockout; avoid locking a number before gameplay review.
- Separate foreground/midground/background. Keep a clear movement path and avoid wires, posters, foliage, or props crossing the actor silhouette or prompts.
- Establish landmarks through roofline, awning, sign, color block, or light. Variation should communicate place/story, not simply fill pixels. Do not rely on color alone for navigation.

### Movement and animation inventory

`GAME_LOOP.md` still has no approved mechanics; no action is assumed. Fill this inventory after the game loop is confirmed:

| Category | Current status | Record when required |
|---|---|---|
| Locomotion, starts/stops, turns | Pending mechanics | Purpose, root/in-place choice, gaits, stride/foot plant, speed matching, terrain contacts |
| Steps, jumps, traversal | Pending mechanics | Takeoff/landing, curb/stair contact, recovery, collision owner, camera/audio timing |
| Interaction/action/dialogue/face | Pending mechanics | Hand/object contact, duration/cancel, facial/lip-sync need, subtitle/audio timing |
| Vehicles/mechanical motion | Not approved | Steering/suspension/wheel contact/braking/collision and cues |
| Secondary motion/IK/physics/VFX | Pending mechanics | Authored vs procedural vs physics, update rate/distance, cost, telegraph meaning |

Clips are authored inputs, not the runtime animation system. A runtime state machine owns selection, blend, playback rate, transitions, cancellation, root motion, IK, and event dispatch. Gameplay owns action validity and collision. Events may request audio/VFX/camera response but cannot grant actions. No clip, rig, or sync quality is currently verified.

### Naming, export, ownership, review

- Use stable semantic IDs and names such as `Facade.Shopfront.*`, `Prop.PosterWall.*`, and `Mat.Plaster.*`; follow `docs/ASSET_PIPELINE.md`.
- Export optimized GLB/glTF with named nodes/materials, intentional pivots, collision proxies separated from render meshes, and clips only when needed. Track source and license/attribution.
- Provide silhouette-preserving low-cost mesh/material variants. Reduce texture frequency, small decals, crowd density, and effects before removing doors, landmarks, prompts, or actor contrast.
- Review assets in gameplay camera and lowest supported profile, as thumbnail, grayscale, and motion. Dispose geometry/material/texture/animation resources through their owning scene/cache lifecycle.

## Game UI style guide

There is no approved UI reference or game UI flow yet. These are constraints until both exist:

- Keep the game-world focal point dominant. Use concise labels, one primary action per decision, progressive disclosure, and prompts attached to their object with an understandable result.
- Use the approved palette, painted shapes, local imagery, and restrained motion. The current quality selector is a temporary foundation control, not final game styling.
- Use typefaces with clear Vietnamese diacritics; set type and spacing scales and verify at target display distance and browser zoom.
- Pair ambiguous icons with text. Use semantic colors with shape/text cues so color is never the only signal.
- Provide at least 44 CSS-pixel touch controls, visible keyboard/controller focus, logical order, no focus traps, clear back/cancel, active-input glyphs, safe areas, localization room, contrast, keyboard support, reduced motion, and text alternatives for important indicators.
- Buttons need idle, hover, focus, pressed, disabled, selected, busy, error, and cooldown states where applicable. Transitions and sound/visual feedback should be short and purposeful.
- Do not ship raw browser styling, default engine widgets, tiny targets, equal-weight action rows, fake placeholder text, ambiguous symbols, dead-end focus, or developer errors on player surfaces.

The current quality selector is 40 CSS pixels high, keyboard-accessible with a visible focus ring, but is unverified at couch distance, on touch, or in localized builds. No current UI score is assigned without a screenshot.

## Player-readable output

Use concise plain language, established game terms, and a clear next action. Never expose exceptions, stack traces, JSON, database IDs, event/enum names, file paths, debug coordinates, raw HTTP codes, server internals, TODOs, or telemetry. Keep technical detail in developer logs. For failures explain what happened, whether progress is safe, and what to do next. Review success, failure, offline, loading, empty, permission, validation, timeout, save, reconnect, and recovery states once implemented. Current bootstrap refresh guidance has no context-loss recovery behind it yet.

## Three.js rendering quality paths

### Implemented

- `src/engine/rendering/QualityProfiles.ts` centrally defines Low, Balanced, High, Ultra budget ceilings for WebGL2, frame target, render scale/DPR, triangles/draw calls, LOD distances, density, texture/anisotropy, lights/shadows, decals/particles/transparency/reflections, animation/rig limits, memory, cache, streaming concurrency, and workers.
- `QualityController` uses WebGL limits and screen pixel load for a conservative Auto starting tier, then measured frame time. Three slow two-second windows step down one tier; eight sustained high-headroom windows step up. Hysteresis avoids rapid switching. It does not use user-agent detection.
- Players can choose Auto or a fixed tier. Choice persists in local storage and remains session-only if storage is unavailable.
- Automatic changes consult `canChangeQualityAutomatically`. The current foundation has no critical gameplay state and allows changes at any time; a real game must connect this guard to its state machine before shipping.
- Only render scale/DPR are currently applied to live rendering. Other fields are ceilings for future systems and do not mean those features exist. Do not call a profile fully supported until consuming systems and device captures are verified.
- Antialiasing and shader precision are fixed when the WebGL context is created and are currently enabled for all profiles. Post-processing is off for all profiles. Changing startup-only settings needs explicit renderer recreation or a post-processing implementation.

### Provisional profile ceilings

| Setting | Low | Balanced | High | Ultra |
|---|---:|---:|---:|---:|
| Target FPS | 30 | 45 | 60 | 60 |
| Render scale / DPR cap | 0.75 / 1.0 | 0.90 / 1.5 | 1.0 / 2.0 | 1.15 / 2.5 |
| Visible triangles / draw calls | 150k / 120 | 400k / 250 | 1m / 500 | 2m / 900 |
| Texture max / anisotropy | 512 / 1x | 1024 / 2x | 2048 / 8x | 4096 / 16x |
| Compressed texture variant | Basis ETC1S | Basis UASTC | Basis UASTC | Basis UASTC |
| Material complexity / normal + detail maps / environment map | Basic / no / no / 128 | Standard / yes / no / 256 | Layered / yes / yes / 512 | Advanced / yes / yes / 1024 |
| Dynamic lights / shadow casters / map | 1 / 0 / off | 2 / 1 / 512 | 4 / 2 / 1024 | 6 / 4 / 2048 |
| Shadow cascades / baked lighting | 0 / yes | 1 / yes | 2 / yes | 3 / no |
| Particles / transparent effects | 80 / 12 | 250 / 32 | 700 / 80 | 1400 / 160 |
| Skinned meshes / bones per rig | 4 / 64 | 8 / 96 | 16 / 128 | 28 / 160 |
| Animation update / blend layers / crowd update | 30 Hz / 1 / 10 Hz | 45 Hz / 2 / 20 Hz | 60 Hz / 3 / 30 Hz | 60 Hz / 4 / 60 Hz |
| Facial / lip-sync / IK / secondary-hair motion | Off / off / off / off | On / on / off / on | On / on / on / on | On / on / on / on |
| Asset ceiling | 256 MB | 512 MB | 1024 MB | 2048 MB |
| Texture / geometry / cache ceilings | 128 / 64 / 64 MB | 256 / 128 / 128 MB | 512 / 256 / 256 MB | 1024 / 512 / 512 MB |
| Preload / streaming radius | 64 MB / 60 units | 128 MB / 110 units | 256 MB / 180 units | 384 MB / 280 units |

Profiles also define terrain detail, object/vegetation density, three LOD distance thresholds, draw distance, decal/particle/transparent/reflection budgets, physics reactions, contact shadows, concurrent loads, and worker ceilings in `QualityProfiles.ts`. Basis variants are declared targets only; a KTX2/Basis transcoder and asset fallback loader are not installed or wired yet.

These are starting ceilings requiring profiling against a representative world/character set, not measured memory or frame guarantees.

### Fallback and parity

- LODs preserve silhouette, collision, route, landmark identity, and interaction target. Low may drop small decals, not a door or path cue.
- Material fallbacks preserve broad color/value identity; animation falls back by lowering crowd update, secondary motion, facial detail, and distant IK before action timing/contact. VFX lowers particles/transparency/reflections before telegraph shape/timing and target response.
- Ultra adds presentation detail only; it cannot reveal gameplay information unavailable on Low.
- Dispose replaced resources, cap residency, preload likely next area, and provide readable context/memory recovery messages. Asset fallbacks, streaming, context-loss recovery, and per-system budgets are not yet implemented.

### Validation plan

On representative low/mid/high devices, capture cold start, quiet play, dense/high-motion play, menus, transparency, shadows, animation-heavy scenes, background/resume, resize/orientation, context loss, and live profile changes. Record browser/device/resolution/profile, frame-time percentiles, GPU/CPU if available, calls/triangles, and texture/asset memory. Compare same-camera images across profiles. Verify input, collision, routes, localization, accessibility, saves/network authority, and meaning remain intact. Unsupported context/backend paths need a readable fallback instead of blank canvas/raw errors.

One rendered Chrome screenshot was reviewed at 1440×900 and one narrow 390×844 viewport was checked. The quality selector was set to High and persisted after reload. No device-performance traces, physical-device checks, or full gameplay captures were collected. Mobile/tablet performance support and the final minimum device remain unconfirmed.

## Prioritized improvement plan

### Quick wins

1. Capture the blockout with the quality selector hidden; ensure no control covers the focal object.
2. Confirm primary device/browser and capture all four profiles there.
3. Block out one Saigon corner with a landmark, storefront, alley mouth, and clear route.

### High-impact revisions

1. Create original modular Saigon facades and painterly material variants.
2. Add the approved character/interaction loop and review silhouette, contact, transitions, and prompts in motion.
3. Connect every profile budget to a consuming subsystem and implement meaning-preserving fallback assets/materials/animation/effects.
4. Design actual HUD/menus from approved UI references; test all states at intended display distance and input methods.

### Specialist work

- Environment/concept artist: palette, facade kit, signage/poster system, material tiers.
- Character/animation specialist: rig, clips, contact, transitions, facial work after mechanics are approved.
- Technical artist: profile/device measurement, LOD/material fallbacks, streaming and memory, comparable captures.

## Ownership, extension, and troubleshooting

Quality data/adaptation live in `src/engine/rendering/`. `GameApp` owns controller lifecycle; `GameLoop` reports frame timing; game systems may consume budgets but must not make renderer state authoritative for rules. Player labels/messages live in `src/localization/locales/`. When adding a subsystem, wire it to the profile, document fallback/resource ownership, and validate low/high in gameplay camera. For quality issues record selected mode, device/browser, resolution and capture; inspect active tier and timing, confirm the subsystem consumes its budget, then compare fallback assets. Do not raise budgets based on one device.

## Blender review reconstruction

The user did not have a source `.blend` file. On 2026-11-29, the existing procedural `BootstrapScene` and this art guide were used to build a separate, original Blender review scene; it is a reconstruction, not an edit or conversion of the Three.js scene. It is deliberately kept outside the game runtime until approved and optimized for export.

| Review artifact | Location | Notes |
|---|---|---|
| Editable Blender scene | `artwork/blender/saigon_corner_refined.blend` | Blender 5.3 scene, high-oblique orthographic camera, 348 objects / 339 meshes, 21 materials. Collections separate architecture, street/route, props, signs/posters, and lighting/camera. |
| Review render | `artwork/blender/saigon_corner_review.png` | Cycles, 1440×1000, 24 samples, denoising. A review still, not a runtime or device-performance capture. |
| Rebuild script | `tools/blender/build_saigon_corner.py` | Recreates the scene and render using only Blender built-ins; run `blender --background --python tools/blender/build_saigon_corner.py` from the project root. Output goes to `artwork/blender/`. |

The reconstruction improves shop/house mass separation, Vietnamese shop labels, striped awnings, layered flyers, upper shutters and balcony rhythm, the alley-side door/shutters, curb/sidewalk route, scooter silhouette, overhead lines, and a warm/cool light split. Procedural noise and bump add restrained surface breakup; the model remains stylized 3D rather than hand-painted texture art. No source geometry or authored animation was available. The environment is static, so locomotion, traversal, interaction, facial, mechanical, secondary, VFX, and physics animation requirements are not covered. Player/gameplay distance can only be approximated by this environment camera while the character and mechanics remain unapproved.

### Rubric re-grade for the Blender still

Scores are provisional visual review scores against the same integer rubric, based only on the named render above. There is no approved target score in the supplied task.

| Category | Before (documented browser blockout) | Blender review still | Reason / confidence |
|---|---:|---:|---|
| Camera and composition | 5/10 | 6/10 | Clear high oblique view and route; the road/blank right return wall still take substantial frame area. Medium. |
| Environment identity and storytelling | 5/10 | 7/10 | Tạp hóa, cà phê, hẻm, shutters, flyers, stools and scooter establish a more specific street corner; the playable slice adds one procedural placeholder traveler but no authored environmental story. Medium. |
| Form and silhouette | 5/10 | 6/10 | Shopfronts, alley opening and scooter separate clearly; many props still use simple primitive forms. Medium. |
| Painterly material/detail hierarchy | 3/10 | 6/10 | Subtle mottling and roughness separate broad surfaces, with controlled detail density; still reads as a stylized 3D blockout rather than a painted illustration. Medium. |
| Lighting, color, and value design | 5/10 | 7/10 | Teal/terracotta/ochre palette and cool alley shadow establish focal separation; a final character focal light is not possible yet. Medium. |
| Cohesion and technical image integrity | 5/10 | 7/10 | Consistent named materials, light direction, bevel scale, and scene grouping; geometry is not optimized or validated in the game engine. Medium. |
| Gameplay readability / animation / UI | Not assessed | Not assessed | The Blender render is a still of the environment and does not show the runtime explorer, its interaction, animation, or UI. |

The six assessed environment categories rise from the previously documented **4.7/10** weighted blockout score to approximately **6.5/10** on this Blender still (weights renormalized over those same categories). This is not a score for the game as a whole and does not establish a production target. The image and score should be reviewed again after the player role, routes, and interaction loop are approved.

### Authoring and integration limits

- Rebuild is deterministic in scene structure but uses Blender-generated geometry/material nodes; final image appearance may vary with Blender version, render device, and color-management settings.
- The first render exposed a localized Blender node-name issue; the script now selects shader/output nodes by node type. It also emits a non-blocking Blender 5.3 warning about an unavailable optional bundled Grease Pencil brush thumbnail.
- The scene contains 339 separate mesh objects and is for review. Before runtime integration, group/merge static geometry where useful, preserve readable object/material boundaries, create collision separately, export glTF/GLB, and check draw calls, file size, texture memory, lighting parity, and camera composition in Three.js.
- No character, rig, animation clips, gameplay collision, UV-authored texture set, LOD, or game manifest entry was created. Do not claim any movement or runtime support from this Blender scene.
- To troubleshoot a blank render, open the scene's active camera and confirm Cycles, material node links, camera assignment, and render output path. Rebuild with the command above if a material or object has been manually altered.

The `.blend` remains a review artifact, not an approved replacement for `BootstrapScene` and not yet integrated into the game.

## Files, checks, limitations

This guide, profile selector/controller, procedural environment blockout, first-playable exploration slice, and separate Blender review reconstruction are the current implementation. Budgets are estimates pending profiling. The browser game does not load the Blender scene; the runtime explorer is procedurally built in Three.js. There is no skeletal asset, combat, streaming, full menu system, or context-loss recovery.

Validation record:

- `pnpm install --lockfile=false` installed the dependencies already declared in `package.json`; no lockfile or dependency version was changed. `npm` is unavailable in this shell, so the existing npm scripts were invoked through `pnpm` where possible.
- `pnpm run typecheck` passed.
- `pnpm run test:unit` passed: 2 files, 4 tests.
- `pnpm exec vite build` passed with a warning that the minified JavaScript chunk is above 500 kB.
- Manual Playwright with the installed Chrome channel rendered the WebGL2 scene at 1440×900 and 390×844, changed Graphics quality to High, and verified the choice persisted after reload. No app errors were logged; software WebGL emitted readback-performance warnings during screenshot capture. Screenshots were saved outside the repository at `%TEMP%\saigon-step4-desktop.png` and `%TEMP%\saigon-step4-mobile.png`.
- `pnpm run test:e2e` could not launch because Playwright's Chromium executable is absent. `pnpm exec playwright install chromium` was blocked with a filesystem permission error writing to `%LOCALAPPDATA%\ms-playwright`; the manual Chrome check was used instead.
- Blender 5.3.0 ran `blender --background --python tools/blender/build_saigon_corner.py`; it saved `artwork/blender/saigon_corner_refined.blend` and rendered `artwork/blender/saigon_corner_review.png` at 1440×1000, Cycles 24 samples with denoising. The render took approximately 2 minutes 24 seconds in this environment. An optional Grease Pencil brush-thumbnail path warning was emitted; it did not prevent saving or rendering. This is a Blender render check only, not a Three.js export or performance test.
- The saved Blender scene was reopened in a second Blender 5.3.0 window for review. No game tests were rerun because runtime code was not changed.
- The first playable slice was loaded at `http://127.0.0.1:5173/` in Chrome at a 960×720 viewport with Ultra quality selected. The explorer appeared in the street scene; keyboard movement revealed the notice prompt; E displayed the completed notice panel; Pause/Resume worked; walking into the road displayed the failure/retry panel. No browser console errors were returned. This is a manual functional check, not a device/performance profile or automated Playwright run.
- No physical-device or performance profiling was performed.

### Current visual optimization pass

- The supplied final-polish prompt describes a functionally complete, multi-platform game, but the approved project scope is still one desktop-browser street-corner slice. Full AAA polish, multi-device comparisons, blind reviews, localization coverage, and measured Low/Ultra budgets are blocked by missing game states, target-device evidence, and performance captures. Do not report them as completed.
- A current browser capture showed the intended angled Saigon corner and readable notice objective, but the courier remains a small procedural placeholder and the scene is a geometric blockout rather than final painterly asset work. This pass did not claim a rubric score or blind-comparison win from a single capture.
- Code inspection confirmed the quality controller changes renderer pixel ratio/render scale; profile fields for geometry, effects, animation, memory, and other detail are not yet consumed by runtime systems. Updated the player-facing quality help and automatic-adjustment messages to describe rendering resolution only.
- No device performance measurements were collected. Profile values remain provisional planning ceilings.
- Checks for this pass: `pnpm run typecheck`, `pnpm run test:unit` (26 tests), and `pnpm run localization:validate` passed. `pnpm exec vite build` passed with the existing >500 kB bundle warning. `pnpm run build` could not invoke its internal `npm` command because npm is unavailable in this shell. `pnpm run test:e2e` could not launch any of its five cases because the Playwright Chromium executable is missing. The updated help text was confirmed in the running browser; no before/after performance or blind-review claim is made.
