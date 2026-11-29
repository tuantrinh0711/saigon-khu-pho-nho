# Three.js Game Foundation

A browser-game foundation built with Three.js, TypeScript, and Vite. The previous game implementation has been removed from the working tree. A painterly Saigon street-corner environment blockout now demonstrates the approved art direction; game mechanics and player requirements are still pending.

## Requirements

- Node.js 22.12+ (or 20.19+)
- npm

## Start

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Project structure

- `src/engine/`: renderer, scene lifecycle, input, game loop, animation, audio, and media boundaries.
- `src/game/`: game-state contracts and game-specific systems once requirements are approved.
- `src/assets/`: manifest and asynchronous asset loading.
- `src/networking/`: optional client transport contracts; no backend is enabled.
- `src/shared/`: language-independent shared contracts.
- `src/ui/`: player-facing status and future game screens.
- `src/localization/`: stable player-facing text keys and English fallback.
- `tests/`: unit and browser smoke tests.
- `docs/`: architecture, game-loop decisions, asset pipeline, audio/video audit, networking, feature workflow, AI instructions, and the saved secure-backend prompt in `docs/prompts/`.
- `docs/VISUAL_QUALITY_AND_RENDERING.md`: approved art direction, weighted rubric, UI guidance, provisional rendering profiles, validation plan, and evidence gaps.
- `docs/ANALYTICS_AND_LOCALIZATION.md`: production-only consent-based analytics, event taxonomy, provider setup limits, privacy boundaries, and localization workflow.

## Checks

```powershell
npm run typecheck
npm run test:unit
npm run test:e2e
npm run localization:validate
npm run build
```

For browser tests, install Playwright's Chromium once with `npx playwright install chromium`.

## Status

This is a visual blockout and Step 2 architecture work, not a finished game. The player fantasy, genre, mechanics, target platform details, and online requirements must be written in `docs/GAME_LOOP.md` before game-specific systems are added. See `docs/AI_INSTRUCTIONS.md` for implementation rules.
