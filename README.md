# Three.js Game Foundation

A browser-game prototype built with Three.js, TypeScript, and Vite. Its first playable slice is a short street-corner exploration: walk to a posted neighborhood notice, read it, then finish or retry after stepping into the road.

## Requirements

- Node.js 22.12+ (or 20.19+)
- npm

## Start

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build`.

## Play the first slice

- Choose **Begin the walk** for short contextual movement guidance, or **Skip tips** to enter the same walk directly.
- Move along the sidewalk with **WASD** or the **arrow keys**.
- Approach the gold-marked neighborhood notice; press **E** or select **Read the notice**.
- **Escape** or **Pause** opens the pause panel. Use **Resume** or **Start over**.
- Stepping into the road before reading the notice ends the attempt; choose **Try again**.
- After reading the notice, choose **Explore again** to replay the walk.

This is a small keyboard-and-pointer prototype. It does not yet support controllers, touch, saving, or the retired delivery-game mechanics.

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
- `docs/ONBOARDING.md`: first-walk teaching flow, skip behavior, analytics funnel, and current validation limits.
- `docs/PLAYTEST_ANALYSIS_AND_ROADMAP.md`: evidence limits, a code-inspection input risk, and the prioritized plan for the next player study.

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

The current build implements the approved first playable street-corner exploration slice. The full game role, genre, story, future mechanics, target device range, and online requirements remain pending. See `docs/GAME_LOOP.md` before expanding gameplay and `docs/AI_INSTRUCTIONS.md` for project boundaries.
