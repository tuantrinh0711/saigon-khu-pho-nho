# Architecture

## Current scope

This is a browser-based Three.js + TypeScript game using Vite. `BootstrapScene` builds the painterly Saigon corner and `StreetExploration` adds the first playable sidewalk-to-notice loop. There is no physics simulation, backend, save system, combat, or broad game-specific menu system.

## Layers and dependency direction

```text
main.ts -> game -> engine
                  assets
                  ui -> localization
                  networking -> shared
```

- **Engine (`src/engine`)** owns renderer creation, the frame loop, scene lifecycle, raw input, and presentation adapters including lazy Web Audio and on-demand browser video. It does not decide game rules.
- **Game (`src/game`)** owns game states, entities, worlds, and rules after the new game design is approved. Game code may depend on engine contracts; engine code must not import game modules.
- **Exploration slice (`src/game/systems/StreetExploration.ts`)** owns the onboarding gate, short walk objective, sidewalk/alley movement regions, simple blocker collision, notice interaction, pause, success, failure, and retry. `ExploreHUD` presents onboarding but does not own progression. `ExplorerCharacter` is a presentation-only procedural placeholder.
- **Assets (`src/assets`)** owns asset IDs, manifests, and asynchronous GLTF, texture, and audio decoding. Gameplay asks for logical asset IDs rather than constructing file URLs in systems. Decoded effect caching and voice concurrency belong to `WebAudioService`; HTML video source lifecycle belongs to the engine media adapter.
- **Networking (`src/networking`)** contains optional client interfaces only. No network service or backend is active.
- **Shared (`src/shared`)** holds language-independent schemas safe to share between clients and servers.
- **UI (`src/ui`)** presents state; it must not become the authority for game rules. Player text is resolved through stable localization keys.
- **Analytics (`src/analytics`)** owns the typed event contract, consent state, provider adapters, and local-only development inspector. Game/UI code calls `AnalyticsClient`, never provider SDKs. Providers are constructed only in production and only after valid public IDs are configured; consent is required before loading scripts. See `ANALYTICS_AND_LOCALIZATION.md` for event ownership and limits.
- **Tests (`tests`)** separates fast unit tests from browser smoke tests. Add network protocol tests only if an online design is approved.

## Frame and state ownership

`GameLoop` receives frame timestamps from Three.js `setAnimationLoop`, clamps unusually large frame deltas, updates the active scene, and renders once. Simulation, collision, and game state must update before presentation animation. The rendering adapter owns the canvas and resizing; game rules never read renderer internals.

`GameStateMachine` provides explicit state entry, update, exit, and allowed transitions. The current exploration slice has a small explicit state union in `StreetExploration`; do not grow it into the complete game state model until the full design is approved.

## Movement, animation, and collision audit

The exploration slice is approved; future game requirements remain pending. It has one rounded procedural character and ground-plane walking only. Do not assume vehicles, combat, jumping, hitboxes, or physics. For future mechanics, update `GAME_LOOP.md` and record for each required movement/action:

- Gameplay state and collision representation, independent of visual meshes.
- Authored clip, skeleton/morph, animation state machine, procedural motion, IK, or physics presentation needed.
- Who owns the state transition and how animation events trigger audio or visual effects without deciding game rules.
- Required collision layers, triggers, blocking shapes, moving objects, and frame-rate/tunneling tests.

Do not add a physics package until the approved movement and collision needs justify one.

## Renderer and compatibility

The initial renderer is `WebGLRenderer`, isolated behind `RendererFactory`. Before selecting WebGPU or adding custom shaders/post-processing, audit the pinned Three.js release and target-browser support. Keep capability handling and any backend choice in the rendering layer.

| Capability | Initial behavior | Follow-up |
|---|---|---|
| WebGL2 renderer | Required by the current bootstrap | Verify supported browser/device matrix from new requirements |
| Resize and DPR | Window resize; quality profile applies render scale and DPR cap | Profile representative screens and hardware |
| Context loss | Browser may lose the render context | Add readable pause/recovery flow before shipping a game |
| Quality tiers | Central Low/Balanced/High/Ultra budgets and Auto hysteresis; only render scale/DPR currently apply | Connect future content systems and validate all tiers on representative devices |

`QualityController` uses WebGL limits, screen pixel load, and measured frame-time windows; it does not select by user-agent. Player choice persists locally. Automatic switches use hysteresis and a critical-moment guard supplied by the game. Current bootstrap allows adaptation at any time because it has no critical gameplay state. See `VISUAL_QUALITY_AND_RENDERING.md` for budgets and limitations.

## UI and localization

The first slice includes a skippable onboarding panel, contextual movement hints, objective HUD, proximity read prompt, pause panel, and success/failure retry panels. `ExploreHUD` presents state; `StreetExploration` owns it. See `ONBOARDING.md` for the flow and limits. Give each future UI feature one responsibility and keep player-facing strings in locale resources.

The launch fallback locale is English. `src/localization/text.ts` owns locale preference, formatting, and a limited ICU-style message formatter. Do not treat it as full ICU MessageFormat. Run `npm run localization:validate` after catalog edits. Analytics receives only a coarse locale enum and stable untranslated event IDs.

## Analytics ownership

Game, UI, and website entry points emit typed events through `AnalyticsClient`; the client validates the event allowlist, applies production and consent gates, and isolates provider errors. Provider IDs are public configuration, not secrets. No analytics endpoint belongs in game rules. For a local event-order/payload check, use the explicit `?analytics-debug=1` development view; it has no network provider and is absent unless requested in the local URL. Analytics is best-effort and does not block the game loop. Glitch ingestion is not configured because no supported in-game SDK contract is available.

## Audio and video ownership

Gameplay requests short effects through `GameApp.getAudioService()` using manifest IDs; game rules must not instantiate Three.js audio nodes or embed media URLs. `WebAudioService` creates its camera listener only for the first valid effect request, tries declared fallback URLs, caches decoded effects within a bounded LRU budget, caps concurrent voices, and stops them on mute/disposal. Long-form music streaming is not implemented. `BrowserVideoPlayer` owns its `<video>` element and source lifecycle; prepare it only when needed, call `play()` from an appropriate player action, and dispose it with its owner. No audio or video assets are currently approved or registered.

## Online boundaries

The default architecture is offline. Add no accounts, persistence, multiplayer, economy, or server-authoritative rules until the new requirements call for them. If online play is approved, the server owns trusted state and authorization; the browser receives only public client configuration. Protocol IDs remain language-independent.
