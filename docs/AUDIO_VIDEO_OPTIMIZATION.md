# Audio and Video Delivery Audit

**Status:** Step 5 audit and minimal Three.js media foundation implemented. No media files were added because no game audio/video assets or gameplay events are approved yet.
**Audit scope:** Current Three.js browser foundation and the approved painterly Saigon street-corner blockout. The new game's player role, mechanics, session length, and minimum device are still pending in `GAME_LOOP.md`.

## Executive summary

The project still has no shipped/imported audio or video assets and no player actions that need sound. Step 5 now adds a lazy Three.js `WebAudioService` for manifest-defined effects and a lazy HTML video helper. Audio decode fallbacks, pending-load de-duplication, a 16 MiB default decoded-buffer LRU budget, a 16-voice default global cap, a per-asset concurrency cap, priority-based voice replacement, mute/stop/disposal, and development-only diagnostics are implemented. Video sources are loaded only when `prepare()` is called, and the player exposes success/failure rather than surfacing raw browser errors. The asset manifest remains empty, so none of these paths request media during ordinary play. The scene's procedural canvas textures are visual assets, not audio/video files.

The implementation keeps the existing asset manifest and `AssetLoader` as the entry point for discrete effects, with HTML media playback separated for long-form video. Long-form music streaming is not implemented because there is no music or approved requirement. No delivery, vehicle, combat, or other retired game mechanics were added.

## Current architecture

| Area | Verified implementation |
|---|---|
| Framework | Three.js 0.187.0, TypeScript 7.0.2, Vite 8.3.8, npm scripts. The app is a browser game foundation; it is not a native desktop build. |
| Intended platform | PC/browser is the documented project target. WebGL2 is required by the bootstrap. A prior visual check recorded Chrome at desktop and narrow viewport sizes, but this is not a browser/device support matrix. |
| Other platforms | iOS, Android, Safari, Firefox, Edge, native Windows/macOS/Linux packages, and consoles are not declared or validated as supported. A desktop browser may run on those operating systems, but that is not platform validation. |
| Audio service | `src/engine/audio/AudioService.ts` defines `playEffect`, `stopEffect`, mute, and disposal. `WebAudioService` resolves audio IDs from the manifest, resumes the context on a direct play call, supports optional 3D position, and applies per-effect gain/loop/priority/concurrency settings. `GameApp` exposes it through `getAudioService()`; no current gameplay system calls it. |
| Asset loading | `src/assets/AssetLoader.ts` wraps asynchronous GLTF, texture, and `AudioLoader` calls. `WebAudioService` coalesces concurrent loads by asset ID and caches decoded short effects within a configurable LRU memory budget. |
| Asset registry | `src/assets/AssetManifest.ts` supports `gltf`, `texture`, and `audio`; it remains empty. Audio definitions can specify ordered fallback URLs, gain, loop, priority, and max concurrent instances. No video manifest kind is added because native HTML `<video>` source selection owns video formats. |
| Video playback | `src/engine/media/BrowserVideoPlayer.ts` creates a metadata-preload HTML video element, selects among provided source alternatives, supports play/pause, and clears sources and element resources on disposal. It is not instantiated by the current game. |
| Scene | `BootstrapScene` creates its environment in code and procedural canvas textures. It disposes scene geometry, materials, and canvas textures when the scene is disposed. No media playback or media disposal is involved. |
| Loading and caching | There is no global preload. Audio effects load on first play and try configured fallback URLs after failure. Successful decoded buffers use an LRU cache capped at 16 MiB by default; individual buffers larger than the cap are not cached. Video loads metadata on explicit `prepare()` and relies on browser source selection. There is no long-form music streaming manager or media loading screen. |
| CDN/static delivery | Vite is configured for local development/testing only in `vite.config.ts`; no production host, CDN, object store, or deployment configuration is present in the inspected repo. |
| HTTP cache/versioning | No cache headers, service worker, or asset URL version policy is configured in this repo. Vite's build defaults can fingerprint imported assets when bundling, but there are currently no imported media assets and no production server policy to verify. |
| Tests/profiling | Unit coverage now verifies effect fallback, decoded-buffer reuse, per-effect concurrency, mute stopping, and lazy runtime creation. No browser media tests, codec matrix, voice profiling, media download measurement, or physical-device validation exists. |

## Current problems

| Problem | Evidence and impact | Smallest follow-up |
|---|---|---|
| No approved media content or complete game loop | The manifest is empty and `GAME_LOOP.md` leaves player role, mechanics, session length, and device floor pending. There are no real assets against which to judge loudness, codecs, categories, or delivery. | Approve the first playable loop and audio direction, then commission/select licensed files and record metadata. Silence remains the correct current behavior. |
| No production delivery policy | No deployment host/CDN, cache headers, byte-range policy, service worker, immutable URL/hash policy, or browser/device support matrix is present. | Configure cache/CORS/ranges only after choosing the host and target browser matrix. |
| Effects-only decode path | `AudioLoader` downloads and decodes the entire resource to `AudioBuffer`. It is appropriate for short effects, not long music; no music stream/mixer exists. | Keep current architecture for short effects. Add a separate media-element stream owner only if approved long tracks require it. |
| No duplicate-event policy in gameplay | Pending decode requests are coalesced, but accepted playback calls can still overlap up to the configured limits; there are no gameplay cooldowns or event de-duplication because no sound events exist. | Debounce/reuse at the gameplay owner for repetitive events after events are approved; do not add a global suppressor by default. |
| Voice admission ordering can steal an unrelated sound | The global cap/priority replacement runs before the per-asset cap check, so a late-resolving request can evict another voice and then be rejected by the per-asset cap. | Check per-asset capacity before global replacement, or reserve voice slots before asynchronous loads resolve. |
| No pooling or advanced spatial management | Each accepted voice creates a new Three.js `Audio`/`PositionalAudio`; there is no pool, culling, virtualization, or occlusion. Current 16-global/4-per-asset caps are unprofiled defaults. | Keep dynamic allocation until measured overlap justifies a pool; tune limits from representative gameplay profiling. |
| Dispose does not cancel in-flight downloads | `loadAudio()` cannot be aborted. A request resolving after disposal can still write resolved/failure URL maps, although cache insertion/playback are guarded. | Ignore post-dispose map writes or add cancellable loader ownership when scene changes start requesting assets. |
| Video helper has no product integration or UI | `BrowserVideoPlayer` is not instantiated; it returns a boolean for prepare/play and expects the caller to own poster/error/player controls. | Add UI and accessibility states only when a cinematic/in-world video is approved. |
| No player-facing media recovery states | There are no current media UI states; decode errors only produce development diagnostics and browser playback rejection returns `false`. | For a future player-visible feature, provide plain-language retry/fallback guidance without exposing raw errors. Do not create unused UI now. |
| No runtime media validation | Existing unit tests cover service logic, but no real-browser codec/autoplay/network test, device profile, transfer measurement, or voice-mix profiling exists. | Install/run Playwright Chromium and test on the approved browser/device set once actual media is registered. |

The separate Blender review `.blend` and PNG render added to `artwork/blender/` contain no audio/video and do not change this inventory or the runtime media pipeline.

### Loading, playback, and lifecycle findings

- `loadAudio(url)` calls Three.js `AudioLoader.loadAsync(url)`. AudioLoader retrieves a whole resource and decodes it to an `AudioBuffer` using browser Web Audio facilities; this is asynchronous download/decode, not progressive music streaming.
- `GameApp` owns `WebAudioService` lifecycle. It creates the `AudioListener` lazily on the first known sound request, attaches it to the camera, and removes it on disposal. Current gameplay does not request any sound, so ordinary startup creates no AudioContext and loads no media.
- Effect playback creates a Three.js `Audio` or `PositionalAudio` node per accepted voice. The default global limit is 16; per-asset concurrency defaults to 4. When full, a lower-priority oldest voice can be replaced. Playback nodes are not pooled because no workload/profile currently justifies retaining them.
- Voice admission checks the global voice cap before checking the requested asset's per-asset cap. If an asynchronous load resolves after that asset reaches its cap, the global check can stop an unrelated lower-priority voice before the per-asset check rejects the new voice. Reorder the checks (or reserve voice slots) before enabling overlapping production audio.
- Audio failures try explicitly configured alternate URLs once in order. The successful source URL is remembered for the session; after every variant fails, that asset ID is marked failed for the rest of the session to avoid repeated requests. Errors are logged only in Vite development builds.
- `BrowserVideoPlayer` selects among provided `<source>` variants and waits for metadata only. `play()` reports false on missing metadata or browser playback rejection; the caller owns player-facing fallback/UI. Disposing clears sources and removes the element.
- There is no separate sync media-loading path. The game scene is created synchronously from procedural geometry and canvas drawing; it does not wait for media.
- No files with audio/video media extensions were found in the game asset tree. There is no `public/` asset directory in the current working tree. The asset manifest is empty.
- Since no media files exist, compression, sample rate, bit depth, mono/stereo, duration, genre, dialogue, ambience, or voice counts cannot be inventoried. No existing short effects, long-form audio, music, dialogue, cinematic, or sound categories are verified.
- `AssetLoader` itself does not cache; decoded-effect cache ownership is in `WebAudioService`. `AudioBuffer` memory is released by dropping LRU references or disposing the service. Long tracks are not handled by this buffer cache.
- In-flight `loadAudio()` work is not abortable. After service disposal, a completing `tryUrls()` may still write a resolved URL or failed-asset marker even though the cache write is guarded and playback is suppressed. This is low impact for the current empty manifest; consider a disposed check or abort support when scene changes begin requesting assets.
- No occlusion, virtualization, automatic distance culling, music mixer, spatial room simulation, or audio LOD is implemented. The service supports positional distance attenuation when the caller supplies a position.

## Audio asset inventory

| Inventory item | Result |
|---|---|
| Imported audio files | None found |
| Formats / compression | None to report |
| Mono / stereo | None to report |
| Short effects / long-form assets | None to report |
| Music / dialogue / ambience / UI / combat / environment | None exists in the project |
| Download size / decoded memory | 0 bytes of imported game audio; 0 bytes of decoded game audio at runtime in the current code |
| Source and license records | No audio asset records exist |

## Proposed sound-effects map

The only approved game content available for this audit is a still, painterly Saigon corner blockout with storefronts, an alley, posters, overhead wires, street furniture, and a scooter prop. Player movement, interaction, traffic simulation, time of day, narrative, and session structure are explicitly pending. The following rows are proposals only, not existing assets or approved gameplay requirements.

| Sound or family | Gameplay event and trigger | Player information conveyed | 2D/3D | Surface/state variants | Variation / anti-repetition | Priority | Concurrency | Distance / occlusion / virtualization | Sync | Source / loading | Owner | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Soft neighborhood street bed | Entering the street scene; optional while the scene is active | Establishes a lived-in urban location; conveys no objective | 3D ambience bed or stereo scene bed; choose one after listening tests | No time/weather state approved | Several quiet layers (distant traffic, voices, birds) with independent low-level variation; long loop or seamless beds; avoid prominent repeated horns | Optional, low | 1 bed per scene; layers separately capped | Fixed mix for stereo bed, or modest 3D radius and occlusion only if positional sources are added | No gameplay sync | Commission/original field recording; stream from media element only if long; otherwise decode a short loop after user gesture | Future audio scene service | Optional proposal; do not implement until tone and audio direction are approved |
| Intentional silence | No event; default current blockout | Keeps attention on the visual scene and avoids invented tone | N/A | N/A | N/A | Required current behavior | 0 | N/A | N/A | No asset | Current scene | Required now; no audio currently plays |

### Deferred sound families

These categories are often relevant to a finished game but are not justified by the approved blockout. The list is a design gate, not a claim that these sounds belong in the game:

- Locomotion, surfaces, starts/stops, jumping, landing, climbing, exertion, clothing, and impacts: defer until a player and movement states are approved.
- Doors, steps, shop interaction, pickups, inventory, machines, and object physics: defer until those interactions are approved.
- Scooter/vehicle engine, acceleration, braking, collision, and travel: a scooter is only set dressing; defer until vehicle gameplay is approved.
- UI, objectives, tutorials, progression, dialogue, economy, combat, abilities, victory/failure, and save feedback: no corresponding game loop or UI is approved. Combat sounds are especially unsupported by current design.
- Wildlife, weather, traffic honks, crowds, and location ambiences: optional environmental candidates only; establish tone and loudness before commissioning. Silence may be preferable to a busy generic loop.

There are no verified redundant sounds or reusable recorded sound families. Reuse can be considered after an actual library exists; avoid reusing a distinctive one-shot so often that repetition is apparent.

## Proposed music and adaptive-score map

No music file, title screen, menu, session length, narrative beat, safe-area rule, difficulty state, or combat state is present or approved. Do not infer a full score from the environment illustration.

No music cue is approved by the current design. The optional ambience suggestion is not music and is listed only to make that distinction explicit. The full cue schema below records why the likely score families remain deferred rather than inventing gameplay states:

| Music cue or family | Gameplay purpose / state | Length, intro, outro, loop points | Stems, intensity, horizontal/vertical transitions | Trigger, exit, bar/beat sync, stingers | Dialogue ducking, variation, repetition | Loading / streaming / fallback | Platform considerations | Status |
|---|---|---|---|---|---|---|---|---|
| Title / menu | No title/menu flow is approved; purpose unknown | Undetermined; define after menu dwell time and exit flow are known | No stems/intensity states or transitions defined | No trigger/exit rules, beat/bar sync, or stingers defined | No dialogue policy or repetition plan | Select after duration/format decision; fallback to silence | Browser autoplay requires a user gesture; validate codecs on approved browsers | Deferred |
| Exploration / location themes | No playable session/location rules approved; could support place identity | Undetermined until session length and location cadence are known | No arrangements, intensity stems, or transitions defined | No scene triggers/exit rules, sync, or location stingers defined | Alternates/rest periods and dialogue ducking unknown | Decide short decoded cue vs streaming from actual duration; fallback to ambience or silence | Validate background-tab behavior, memory, and chosen browser codecs | Deferred |
| Tension / combat / boss / puzzle | Those states and mechanics are not approved | Undetermined; no loop, intro, or outro can be specified | No intensity tiers/stems/transitions defined | No trigger, exit, sync, or stinger rules defined | Ducking and repetition unknown | No strategy until state and track duration are approved | No platform-specific requirement known; do not assume combat exists | Deferred |
| Dialogue / discovery / reward / victory / failure / credits | No narrative/progression states are approved | Undetermined; one-shot vs loop is unknown | No score layers/transitions defined | No event, beat/bar sync, or transition stinger rules defined | Dialogue ducking and variation need actual narrative/session design | No strategy until assets and playback conditions are approved | Validate gesture, interruption, and resume behavior on target browsers | Deferred |

For any future long-running exploration music, plan alternate arrangements, state-driven stems, rest/silence periods, and non-musical ambience so one short loop does not dominate an extended session. Decide per cue whether it needs a seamless loop, one-shot, adaptive layered score, location theme, short stinger, ambience, or deliberate silence only after the matching game state is approved. Do not add combat or a boss cue unless those mechanics enter the approved design.

## Video asset inventory and delivery

| Inventory item | Result |
|---|---|
| Video files, HTML video elements, `VideoTexture`, cinematic player | None found |
| Formats, codec, resolution, duration, size | None to report |
| Delivery path / cache / fallback | None implemented |
| Loading UI or offline fallback | No media-specific UI; not applicable while there are no video assets |

There is currently no product need for video. If a cinematic or in-world display is later approved, use MP4/H.264 as a broad browser fallback and evaluate WebM/VP9 or AV1 as optional smaller variants against actual target browsers/devices. Keep a poster image and a non-video fallback. Prefer regular `<video>` playback for cinematics; use `VideoTexture` only when the video must appear on a 3D surface. Avoid decoding a full-resolution video texture on a static prop.

## Implementation limits and tuning guidance

### Formats and compression

- Keep lossless WAV/AIFF as editable source material outside the runtime delivery folder; do not ship large uncompressed PCM unless an authored requirement demands it.
- For short effects, audition compressed exports at the actual in-game level. Use Opus and/or AAC variants when supported by the chosen browser matrix; retain an MP3 fallback if testing shows a needed browser cannot decode the selected encoding. Do not decide from extension alone: validate by decoding actual files in target browsers.
- For long music, favor a streaming-friendly compressed format and HTML media playback instead of decoding the whole track into an `AudioBuffer`. Keep loop points and gapless behavior in the authoring/export contract; verify loop seams after encoding.
- For a future video, encode a tested H.264 MP4 fallback plus optional WebM/AV1 versions only where target support and file-size benefit are measured. Supply a poster and captions/subtitles if there is dialogue.

### Loading, cache, and versioning

- Continue to register discrete assets by stable manifest ID. Extend definitions with category, codec/variant, duration, channel count, approximate byte size, loading class, and attribution as appropriate.
- Load only short, immediately needed effects before their first trigger. Load scene-specific ambience/music on entering the relevant scene and release it when leaving. Do not block the visual blockout on optional audio/video.
- Start or resume Web Audio from a clear user gesture; browsers may suspend audio contexts before interaction. If audio is unavailable or decoding fails, continue in silence and surface only a concise player-readable setting/status where useful. Keep technical detail in development logs.
- Use long-lived decoded `AudioBuffer` caching only for short reusable effects, with explicit ownership and disposal when scenes/cache entries are released. Do not cache every variation indefinitely.
- For long-form music/video, use media elements with `preload="metadata"` before playback and begin fetching the content only when needed. Provide a play/pause and mute path if it is user-facing.
- In production, serve content-hashed immutable media URLs with `Cache-Control: public, max-age=31536000, immutable`; serve HTML/manifest entry points with revalidation/no-cache policy. Configure this on the actual host/CDN, not in Vite dev configuration. Avoid changing media behind a stable immutable URL.
- Use HTTPS on production pages, correct `Content-Type`, byte-range support for seekable long-form media, and CDN origin/CORS headers if media is hosted on another origin. Confirm deployment behavior before claiming these features.

### Memory, pooling, voices, and 3D behavior

- Use a small pool of reusable playback objects for frequently triggered overlapping effects only if profiling shows allocation churn. Pooling is not valuable when there are no sounds; do not pre-create a large pool.
- Set an initial voice budget after gameplay profiling. A conservative starting experiment for a small browser scene is 16 total effect voices (e.g. 8 high-priority, 6 ambient, 2 UI) with per-family caps and a priority-based steal/ignore policy. This is a tunable starting point, not measured support. Music should have its own one-or-two stream limit.
- Suppress duplicate events at the gameplay owner where possible; for repeated footsteps/ambience use event spacing and deterministic variation rather than global audio hacks.
- Use positional audio only for sounds whose location helps the player. Start with distance attenuation and a scene-specific max distance; add occlusion only if obstacles materially affect mix and CPU cost is measured. Virtualize or stop inaudible ambience rather than keeping unbounded voices.
- A decoded audio buffer's approximate raw memory is `durationSeconds × sampleRate × channelCount × 4 bytes`. Example: a 3-minute stereo buffer at 48 kHz is about 66 MiB before implementation overhead. This is why long music should generally stream; this is an estimate, not a project measurement.

### Platform differences and failure handling

- First approve a browser/device matrix for the PC target (at minimum the actual Chrome/Edge/Firefox versions intended for release). Validate Web Audio gesture/resume, codecs, autoplay policy, background-tab behavior, output changes, and memory on representative hardware.
- If mobile web becomes a target, separately validate Safari/iOS and Chrome/Android, touch UI, suspended/resumed contexts, and stricter memory/network constraints. Do not infer support from responsive rendering.
- Native OS and console support requires a native wrapper/port and separate media/platform validation; none exists now.
- Missing/corrupt/unsupported media should not crash the game or expose raw browser exceptions. Continue with silence, fallback variant, or poster image; log a development diagnostic and show a useful player-facing message only when the player needs to act.
- No loading, error, offline, reconnect, or recovery media state can be verified because no media is currently loaded and the visual blockout has no media UI. A future implementation should test success, decode failure, unsupported format, slow/offline load, cancellation/scene exit, mute, and recovery from suspended audio context.

## Expected size, memory, and cost

There is no current media payload to optimize: imported audio/video download and decoded media memory are both 0 in the current app. The implementation adds no startup download. Therefore the absolute expected download-size and memory improvements are **not measurable/applicable** until media is added. The new default cache ceiling of 16 MiB applies only after effects are played; 16 is a voice cap, not a measured target for the current blockout.

Once source files exist, record a baseline per asset and total: bytes transferred cold and warm, decode/first-play latency, decoded memory estimate, peak simultaneous voices, CPU/frame-time impact, and video decode/GPU cost. Compare candidate encodes at matched perceived loudness and visual quality. Compression reduces transfer size but can add decode CPU and encoding artifacts. Streaming reduces peak decoded memory but adds buffering/network sensitivity and can complicate gapless loops. Video decode can materially increase CPU/GPU, battery, bandwidth, and memory cost.

## Baseline measurement procedure

No media performance benchmark was run because the project has no media assets or sound-triggering gameplay. Unit tests now cover format fallback, decoded-buffer reuse, per-effect concurrency, mute stopping, and lazy runtime creation. Existing browser smoke tests do not exercise media playback; they could not run because the Playwright Chromium executable is not installed.

When media is introduced, capture a reproducible baseline:

1. Record commit, browser/version, OS/device model, audio output, viewport, network profile, and whether cache is cold or warm.
2. In browser DevTools Network, filter media requests; record transferred bytes, cache status, content type, request timing, range requests, and failures. Save the production build/hosting configuration with the result.
3. Record time from scene entry to decode-ready and first audible sample. Test first play after a user gesture, reload, scene re-entry, mute/unmute, background/resume, and offline/failed fetch.
4. Use Performance/Memory tooling to capture quiet playback and peak overlap. Record frame-time percentiles and CPU while effects/music are active. For Web Audio, record duration/sample rate/channels and estimate decoded buffer memory with the formula above.
5. For video, record resolution, codec, frame rate, transfer bytes, startup time, dropped frames, seek behavior, and CPU/GPU/memory cost. Compare poster fallback and reduced-resolution variants.
6. Repeat each case at least three times on each target device and report median plus range. Keep the same build, scene, settings, and network conditions between candidates.

## Remaining implementation plan

1. Approve the game loop, sound direction, target browser/device matrix, and first sound events in `GAME_LOOP.md`; this is required before wiring gameplay events or choosing assets.
2. Add approved licensed assets and metadata to `AssetManifest.ts`; record codec, channels, duration, size, source/license, and actual fallback variants.
3. Add long-form streaming only if approved music requires it; keep it separate from the decoded effect cache. Add a video manifest/owner only if project needs reusable video content beyond the current helper.
4. Profile real simultaneous playback before adding object pooling, per-category mixers, occlusion, virtualization, or changing the 16 MiB/16-voice defaults.
5. Configure immutable caching, CDN/range requests, and CORS in the real deployment host once that host is selected.
6. Add browser media tests after Chromium is installed and run codec, gesture, failure, tab-background, and disposal checks on the approved target browsers/devices.

## Documentation and provenance

- This audit distinguishes verified current behavior from recommendations. No sound, music, video, measurement, codec support, or completed optimization is claimed unless explicitly listed under current architecture/inventory.
- Re-audited on 2026-11-29 after adding the separate Blender art-review reconstruction: `assetManifest` remains empty and no audio/video files were found. The art scene and render do not affect media loading, startup transfer, or decoded media memory.
- Code-level follow-ups identified by this re-audit: check per-asset voice capacity before any global voice steal; prevent disposed in-flight requests from mutating URL/failure state. These are documented recommendations only; this task did not change runtime code.
- Tests/checks run for Step 5: TypeScript typecheck passed; Vitest unit suite passed (4 files, 10 tests); strict typecheck of the two new media unit-test files passed; Vite production build passed with the >500 kB main-chunk warning. Playwright browser tests were attempted but could not launch because the Playwright Chromium executable is not installed. The shell does not expose `npm`, so the checks used the installed Node runtime and local package entry points directly. No profiler or codec/device test ran.
- Current architecture source of truth remains `docs/ARCHITECTURE.md`; asset ownership workflow remains `docs/ASSET_PIPELINE.md`; game approval status remains `docs/GAME_LOOP.md`. This report is the detailed audio/video audit requested by the task.
- Files changed: `src/assets/AssetManifest.ts`, `src/engine/audio/AudioService.ts`, new `src/engine/audio/WebAudioService.ts`, new `src/engine/media/BrowserVideoPlayer.ts`, `src/game/GameApp.ts`, and new tests `tests/unit/WebAudioService.test.ts` and `tests/unit/BrowserVideoPlayer.test.ts`.
- Documentation created/updated: `docs/AUDIO_VIDEO_OPTIMIZATION.md`, `docs/ASSET_PIPELINE.md`, `docs/ARCHITECTURE.md`, `docs/AI_INSTRUCTIONS.md`, and `README.md`.
- No media files were added; download, memory, CPU, codec compatibility, and voice-mix improvements remain unmeasured.
