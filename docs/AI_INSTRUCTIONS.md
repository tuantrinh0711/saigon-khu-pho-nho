# AI Instructions

## Before changing code

- Read `README.md`, `ARCHITECTURE.md`, `GAME_LOOP.md`, and relevant feature docs.
- The old game concept is retired. Do not restore its characters, delivery loop, neighborhood, missions, assets, or name without a new approved requirement.
- The approved playable scope is limited to the short street-corner notice exploration in `GAME_LOOP.md`. Do not add the retired delivery game or infer the complete game design from this slice. Ask for or use approved requirements before adding more mechanics.
- Read `ONBOARDING.md` before changing the first-session flow. `StreetExploration` owns tutorial progression and `ExploreHUD` only presents it; keep teaching tied to the approved sidewalk-to-notice gameplay and preserve the skip path.
- Read `VISUAL_QUALITY_AND_RENDERING.md` before changing camera, visual assets, UI style, or rendering quality. The approved direction is painterly, angled Saigon street art inspired by the user's *Disco Elysium* references. Do not score missing game states or describe provisional budgets as measured support.
- Blender art-review reconstructions belong under `artwork/blender/` with their reproducible script under `tools/blender/`. Read the art guide first, preserve the game-wide direction, and keep review `.blend` files out of runtime until the user approves export/integration. Record actual render settings and don't claim Blender-only visuals are validated in Three.js.

## File ownership and dependencies

- `src/engine/`: reusable timing, rendering, input, scene lifecycle, animation/audio/media adapters, and diagnostics. Never import `src/game/` here.
- `src/game/`: game-specific states, entities, rules, and worlds; may depend on engine interfaces.
- `src/assets/`: manifest, asynchronous loaders, cache, and disposal.
- `src/networking/`: optional client transport; no backend is currently active.
- `src/shared/`: stable, language-independent protocol/data contracts safe to share.
- `src/ui/`: presentation only; never authority for game rules.
- `src/localization/`: player-visible text and stable locale keys.
- `src/analytics/`: typed, allowlisted event contract, consent, production-only provider adapters, and explicit local development validation. Gameplay must call `AnalyticsClient`; never call provider SDKs directly.
- `tests/unit/`, `tests/browser/`: unit tests and real-browser tests respectively.

Use PascalCase for classes/types/files that export a class, camelCase for functions/variables, and stable lower-case dotted IDs for player-facing text and network messages. Avoid giant files, hidden global state, direct `fetch()` calls inside game rules, and hard-coded player-facing strings.

For analytics, add event names/properties to `AnalyticsEvents.ts` first. Use only stable enums/bounded values and never pass raw text, credentials, account IDs, raw URLs/referrers, or developer exceptions. Provider requests must stay production-only, consent-gated, lazy, and failure-isolated. Validate locally with `?analytics-debug=1`; never add a development network analytics mode. Do not enable Clarity without owner confirmation that the audience/policy permits it. Do not implement Glitch tracking without its official in-game SDK/API contract. Follow `ANALYTICS_AND_LOCALIZATION.md` for event coverage and privacy constraints.

For localization, use stable keys and locale resources. Run `npm run localization:validate` after catalog changes. English is the only launch locale; do not claim another locale is supported until text, font coverage, expansion, directionality, formatting, and platform input behavior have been reviewed.

For media, register effect IDs and explicit fallback URLs in `src/assets/AssetManifest.ts`; request effects through `GameApp.getAudioService()`. Do not add global media preloads. Use `BrowserVideoPlayer` only for approved video playback and dispose it with its owner. Do not add game-specific sounds until their gameplay events are approved. The audio defaults (16 active voices and a 16 MiB decoded-buffer cache) are configuration starting points, not measured support claims; revise them only with representative profiling.

## Movement, collision, and animation

Audit the approved mechanics first. For the notice-walk slice, `StreetExploration` owns its X/Z walkable regions, simple obstacle footprint, state transitions, and interaction; `ExplorerCharacter` owns only visual procedural motion. Keep collision bodies and gameplay state independent of visual meshes. Update game state/collision before animation and rendering. Do not add combat, physics, vehicles, saving, or other mechanics unless a new requirement approves them.

## Validation and docs

Use the existing package scripts; do not replace the package manager or add a dependency without documenting why. For gameplay changes run typecheck, unit tests, browser tests, localization validation, and a production build when the local browser runner is available. Update existing docs rather than creating a competing source of truth. Report exactly which checks ran and their results; do not claim tests or measurements that were not verified. Quality profiles live centrally in `src/engine/rendering/QualityProfiles.ts`; new systems must consume budgets and provide meaning-preserving fallbacks before a profile is called supported.

For Blender-only authoring, run the documented `tools/blender/` script with Blender and visually inspect its saved render. This does not replace runtime checks or count as game-engine integration testing.
