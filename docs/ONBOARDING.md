# First Walk Onboarding

## Approved scope

This onboarding teaches only the current first-playable slice: walk along the sidewalk, find the marked neighborhood notice, and read it. It does not introduce the retired delivery game or imply that combat, vehicles, saving, or a larger mission loop exists.

## First-session flow

| Beat | Player sees and does | Teaching / feedback | Completion signal |
|---|---|---|---|
| Entry | The street scene and a short, skippable invitation | One brief sentence explains the sidewalk route, notice, and road boundary; the primary action starts play | `game.onboarding_started` after Begin |
| First movement | The player can immediately move with WASD or arrow keys | A two-line-or-shorter HUD hint calls out movement. The character and scene respond immediately; only accepted displacement counts as the first move | `first_move` once per run |
| Find target | The objective remains visible while the player walks toward the storefront | After the first move, the hint narrows to following the storefront. The existing gold notice marker and route lead attention | `notice_found` once when in interaction range |
| Early win | The nearby Read the notice action appears | The prompt names E and has a pointer button. Reading shows the authored meeting notice and completion panel | Existing notice/completion events plus `game.onboarding_completed` |
| Experienced player | Skip tips begins the same game at the same start position | No tutorial step events are sent after a skip; the ordinary objective and proximity prompt remain available | `game.onboarding_skipped` with a fixed reason enum |

The current slice targets a desktop browser with keyboard and pointer. There is no sign-in or store gate. Onboarding begins with one click and is designed to reach player-controlled movement immediately; the short route and notice read are the early win. There is no save system, so position and onboarding progress are not persisted. The first-session funnel can compute elapsed time from event timestamps, but this prototype has not been playtested with newcomers and no timing result is claimed.

## State, input, and recovery

`StreetExploration` owns the onboarding and exploration states. The HUD presents guidance but does not award progress. Before Begin or Skip, movement and interaction do not advance the game. Escape continues to open pause during play. Road-boundary failure stays recoverable with Try again; the notice remains the only success objective. After a retry, the player keeps the regular objective and can still use all controls. No tutorial-only collision shortcuts or animation-driven success checks were added.

There is no controller or touch input path in the approved slice. The intro buttons are keyboard-focusable and pointer-operable, have visible focus states, and respect the existing reduced-motion CSS preference. The game view is keyboard-focusable and receives focus when play begins or resumes, so gameplay keys are not trapped on the Pause button. Manual in-app browser checks confirmed that pressing D moves the character after both Begin and Resume without clicking the canvas. A browser regression test also checks focus and guided movement without a canvas click; Playwright's Chromium executable is unavailable in this environment, so the automated case still needs a runnable browser check. Localization remains English-only, and all added player-facing copy uses the existing locale resource. Replay is available through Explore again, which restarts the short walk; a dedicated tutorial replay setting is not present.

## Analytics funnel and privacy

Onboarding emits these allowlisted events through `AnalyticsClient` only:

- `game.onboarding_started` — fixed `flow_id`.
- `game.onboarding_step_completed` — fixed step IDs `first_move` and `notice_found`.
- `game.onboarding_completed` — sent after the notice is read on the guided path.
- `game.onboarding_skipped` — fixed `player_choice` reason.

Existing exploration, notice, pause/resume, failure, and retry events supply the rest of the path. Event timestamps can be used for time-to-first-move and completion. Events do not include player-entered text, identity, or coordinates. Provider delivery remains production-only, consent-gated, and failure-safe. Local review uses the development-only `?analytics-debug=1` view.

## Validation and limitations

Validate a newcomer path from intro through first move, notice discovery, read, and completion; validate Skip, a road-boundary failure and retry, and a returning player using Explore again. Browser test cases are authored for intro, guided completion, skip, retry, and pause/resume. They could not run in this environment because Playwright's Chromium executable is not installed. The in-app browser confirmed the intro and skip path. The current project supports only the desktop keyboard/pointer path and English copy. No newcomer study, control remapping, controller, touch, saved tutorial state, or duration benchmark has been completed.

## Changed implementation files

- `src/game/systems/StreetExploration.ts` — gated entry, guided first move, notice discovery, skip and completion signals.
- `src/game/GameApp.ts` — onboarding entry point.
- `src/ui/ExploreHUD.ts`, `index.html`, `src/styles.css` — game-styled intro and contextual prompts.
- `src/localization/locales/en.json` — localized onboarding copy.
- `src/analytics/AnalyticsEvents.ts`, `src/main.ts` — privacy-safe onboarding funnel events.
- `tests/unit/StreetExploration.test.ts`, `tests/unit/AnalyticsConsent.test.ts`, `tests/browser/bootstrap.spec.ts` — behavior and event validation.
