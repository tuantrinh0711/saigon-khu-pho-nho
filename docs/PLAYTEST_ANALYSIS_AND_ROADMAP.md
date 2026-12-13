# Playtest Evidence Review and Next Roadmap

## Status and evidence boundary

**This is a pre-playtest assessment, not an analysis of player results.** The supplied attachment contains the analysis instructions, but no session export, player event log, survey, recording, heat map, review, bug report, or performance trace was provided. The project search found game code, documentation, and tests, but no playtest dataset. Therefore, player counts, percentages, retention, churn causes, confusion rates, and performance distributions are **unknown**, not zero.

This review separates:

- **Verified from the project:** intended loop, implementation, event schema, documentation, and automated/manual checks previously reported.
- **Code-inspection risk:** a likely defect supported by the current event/input/focus code, but not yet confirmed with a player test.
- **Unknown:** anything requiring real participants, production analytics, or device profiling.

## Executive summary

1. **No player-health conclusion is supportable yet.** There are no playtest observations or telemetry results to estimate enjoyment, completion, confusion, retention, or churn.
2. **The product is a single short slice:** start at the sidewalk, walk to one neighborhood notice, read it, then finish or retry after entering the road. Replay repeats that same walk; a longer repeatable game loop, progression, economy, and retention system are not approved or implemented. See `GAME_LOOP.md`.
3. **A keyboard focus risk was found and addressed in the current worktree.** Play now focuses the keyboard-focusable game view instead of the Pause button, and browser movement cases no longer click the canvas first. The regression is covered by an authored browser assertion; it still needs a Playwright run because this environment lacks Playwright's Chromium executable.
4. **Onboarding is implemented but not validated with newcomers.** It has a skippable introduction, first-move hint, notice-finding hint, proximity read action, and an early win. Whether any beat is unclear, too slow, or ineffective is unknown. See `ONBOARDING.md`.
5. **Analytics is not currently a source of live player results.** The docs say provider IDs are blank and provider delivery is consent-gated. The development `?analytics-debug=1` panel is local-only, not sent to a provider, and holds at most 100 events in the page. Existing events can describe the basic funnel, but no sessions from players were supplied.

**Overall health:** not assessable from player evidence. The project has a coherent, testable first-playable scope, but it is not ready to make retention or enjoyment claims. The keyboard focus defect found during code review has been corrected; remaining pre-playtest gaps are real-player validation and a runnable Playwright browser.

## Evidence-based findings

| Area | Finding | Evidence | Confidence / limit |
|---|---|---|---|
| Intended gameplay | Walk the sidewalk, find and read the notice; stepping into the road before reading is the recoverable failure | `GAME_LOOP.md`; `StreetExploration` state transitions | High for intended/implemented rules; no player outcome data |
| Onboarding | Intro supports Begin and Skip; guided path advances on accepted movement and notice proximity | `ONBOARDING.md`; `StreetExploration.ts`; `ExploreHUD.ts` | High for implementation; newcomer effectiveness untested |
| Keyboard controls | Previously, Pause received focus on entering play, and gameplay keys from focused buttons were ignored. Current work focuses the keyboard-focusable game view instead | `ExploreHUD.setState`; `InputManager.onKeyDown`; `index.html`; browser movement test now omits the canvas click | Code fix and regression case added; automated browser verification pending Chromium |
| Analytics events | Start, onboarding beats, read, complete, fail, retry, pause and resume have typed event contracts | `AnalyticsEvents.ts`; `ANALYTICS_AND_LOCALIZATION.md` | High for schema/wiring; not evidence that any player generated them |
| Analytics availability | No provider IDs are configured; live collection is consent-gated. Local debug events are not transmitted or persisted | `ANALYTICS_AND_LOCALIZATION.md`; `AnalyticsClient.ts`; `DevelopmentAnalyticsView.ts` | High from project config/docs; no production dashboard was provided |
| Automated checks | Most recent reported run: TypeScript passed, 26 unit tests passed, locale validation passed, Vite build passed with a >500 KB bundle warning. Playwright could not launch because its Chromium executable was missing | Prior implementation validation recorded in this task history; current test config uses Playwright Chromium | Build/unit evidence only; current onboarding browser cases have not completed a Playwright run |
| Manual browser check | The in-app browser showed the introduction and Skip path; after the focus fix, D moved the character after Begin and after Resume without clicking the canvas | Current manual preview check | Confirms this input path only; no independent players, full guided timing, or Playwright run |
| Retention/economy | Day 1/7/30 retention, progression pacing, purchases and economy do not apply to this current slice or have no supporting data | `GAME_LOOP.md`; `ANALYTICS_AND_LOCALIZATION.md` | Not measurable/applicable now |
| Qualitative feedback | No player comments or survey answers were included | Supplied attachment is a prompt template only | No themes or frequency can be reported |

## Onboarding and core-loop assessment

### What is known

The guided sequence is: introduction → first accepted movement → find the marked notice → read it → completion. The Skip option enters the same walk. A road-boundary failure can be retried. Current analytics timestamps can measure elapsed time between events when an event stream is actually available.

### What is not known

- Whether new players notice or understand Begin, Skip, or the movement hint.
- Whether players move immediately, identify the safe sidewalk, notice the gold marker, or know when the read prompt is available.
- Whether the failure feels fair, whether retry is clear, or whether players want to replay.
- Whether shorter/longer sessions correlate with any specific beat.
- Whether players skip because they already understand the instructions or because the intro feels like friction.

No tutorial step can currently be called ineffective based on evidence. The keyboard focus risk is the only concrete usability issue identified by code inspection. Avoid redesigning route, objective, hints, or difficulty before collecting a baseline unless a regression test confirms the input issue.

## Friction and technical risk ranking

| Severity | Issue / risk | Likely cause and evidence | Affected players |
|---|---|---|---|
| Resolved in current worktree; automated check pending | Keyboard-only player could be unable to move after Begin/Resume until pointer clicks the canvas | HUD now focuses the `tabindex=0` game view; manual check confirmed D movement after Begin and Resume; regression assertion avoids a canvas click | Affected count unknown; Playwright regression has not run in this environment |
| High | Browser regression suite cannot be relied on in this environment | Playwright Chromium binary is missing; the last test attempt failed at browser launch | All automated browser checks in this environment; no player percentage |
| High | No real player funnel or survey data | No data file supplied/found; provider IDs blank and analytics requires opt-in | All player-outcome questions remain unanswered |
| Medium | Abandonment point cannot be precisely classified | `game.session_end` reports a coarse duration bucket, and events are consent/provider gated; no specific tutorial-exit event or reason exists | Unknown |
| Medium | Hardware/browser cohorts are too coarse for performance analysis | Current event envelope is web platform and does not collect a browser/device profile; performance profiling was not supplied | Unknown; measure manually in a privacy-respecting test sheet |
| Low for this slice | English-only and no touch/controller path | Documented prototype scope | Only relevant if testers are recruited outside the supported desktop keyboard/pointer audience |

There is no evidence of a crash, soft lock, broken progression, or performance problem in real play. Absence of reports is not proof those issues do not exist.

## Retention, progression, and qualitative feedback

Day 1/7/30 retention cannot be measured from the supplied materials. The current build has no persistent account or save-backed progression and is a short replayable slice. There is no economy, purchase, quest chain, or resource balance to analyze. Do not add retention mechanics to this slice based on assumptions.

There were no survey answers, reviews, or interview notes, so there are no repeated or isolated feedback themes to report and no player-statement/behavior comparison to make.

## Action-plan ranking

### High impact / low effort

- Correct the keyboard focus/input path and add a regression case for movement immediately after Begin and Resume, without a canvas click.
- Install/point Playwright at an available supported browser in the development environment; make the existing browser suite runnable before interpreting UI changes.
- Run a local event-sequence check with `?analytics-debug=1` and compare actual event order with the first-walk funnel. Do not treat these synthetic/local events as player analytics.
- Use a fixed build, facilitator script, and short observation sheet so each participant receives the same task and help level.
- Ask a few short post-task questions and record exact phrases without inferring frequency from one participant.

### High impact / high effort

- If the prototype continues beyond a small moderated study, choose an approved analytics provider, privacy notice, consent behavior, audience policy, and retention policy before enabling production collection. Glitch in-game ingestion remains unavailable without an official SDK/API contract.
- Add explicit onboarding prompt-shown and player-exit/abandonment signals only if the first study shows the existing events cannot answer a decision. Keep event names and properties allowlisted and privacy-safe.
- Establish a supported browser/device matrix and profile representative hardware only after target requirements are approved.

### Medium impact

- Compare first-time players with experienced players who choose Skip.
- Capture time to first movement, time to notice, completion/failure/retry, and pause/replay from event timestamps and observation notes.
- Check the same objective at the smallest supported desktop viewport and with the graphics choices intended for the study.
- Change one high-confidence friction point at a time, then repeat the same task and compare behavior.

### Low impact

- Add mobile, controller, localization, deeper progression, retention mechanics, or an economy only after the game scope and target audience approve them.
- Do not polish or expand areas that no longer block the approved short-walk task until evidence shows they affect comprehension or enjoyment.

## Prioritized roadmap: next playtest

Targets below are **proposed decision thresholds**, not observed results. A small usability study is directional and must not be presented as statistically representative. Start with five first-time desktop players if available; report raw counts (for example, 4/5), not precise population percentages. Add a few experienced players for the Skip path if practical.

| # | Priority / effort | Improvement or validation | Success metric for the next test | Evidence needed / question |
|---:|---|---|---|---|
| 1 | P0 · High impact / low effort · implemented and manually checked | Route focus to the game view after Begin/Resume and keep regression coverage without a canvas click | Manual preview: D moved after Begin and Resume; Playwright regression should pass for both without a canvas click | Automated browser run still pending Chromium; confirm with keyboard-only testers |
| 2 | P0 · High impact / low effort | Restore Playwright browser availability and run all current browser cases | All browser cases pass on the same build used for the study | Playwright report and browser console errors |
| 3 | P0 · High impact / low effort | Freeze the test build and record commit/build ID in the playtest sheet | Every participant uses the same build and scene | Build identifier; avoid mixing versions in analysis |
| 4 | P0 · High impact / low effort | Prepare a neutral moderator script and consented observation sheet | Every participant gets the same task without controls being verbally revealed | Record exact moment and wording of each request for help |
| 5 | P0 · High impact / low effort | Run five first-time sessions before changing game content | Proposed signal: at least 4/5 reach first movement and at least 4/5 read the notice without facilitator help | Raw counts and a short incident note per player; directional only |
| 6 | P0 · High impact / low effort | Validate local analytics funnel with the development debug view | Begin, first move, notice found, notice read/completion appear once and in expected order; Skip omits guided steps | Local event list from `?analytics-debug=1`; it is not a real-player dataset |
| 7 | P1 · High impact / low effort | Measure time to first accepted movement | Proposed target: 4/5 begin moving within 30 seconds of launch; report median and range | `game.onboarding_started` → first-move timestamp; note if input focus delayed it |
| 8 | P1 · High impact / low effort | Measure notice-finding time | Report start-to-notice time for each tester; identify whether any need a hint | First-move and `notice_found` timestamps; ask “What were you looking for?” only after the task |
| 9 | P1 · High impact / low effort | Validate early-win completion time | Proposed target: 4/5 finish the short walk within 2 minutes without rescue | `notice_found` → `game.onboarding_completed`; stopwatch if local analytics is unavailable |
| 10 | P1 · High impact / low effort | Observe road-boundary failures and retry | No tester mistakes the road for the safe route twice; every failure can be retried | `game.exploration_failed` / `game.exploration_restarted`; ask whether the boundary felt fair |
| 11 | P1 · High impact / low effort | Test Begin versus Skip with experienced players | Skip starts the same objective and does not block movement; compare raw task completion counts | `game.onboarding_skipped`; ask why they chose Skip |
| 12 | P1 · Medium effort | Check prompt visibility and notice interaction | Every tester can state the next action once near the notice; record keyboard versus pointer read | Existing `game.notice_read.interaction_method`; ask “What told you that you could read it?” |
| 13 | P1 · Medium effort | Observe pause, resume, restart and replay | No participant loses the current position on Resume; retry/replay starts at the documented start | Existing pause/resume/restarted events; note any unexpected focus or position changes |
| 14 | P1 · Medium effort | Record every help request and hesitation | A help request is tied to an exact beat; do not infer a game-wide rate from five participants | Observer timestamp and verbatim request; later group repeated issues across studies |
| 15 | P1 · Medium effort | Add an exit question set | At least 4/5 can describe goal, controls, and next action in their own words | Ask “What was your goal?”, “What felt unclear?”, “Would you replay this short walk?”; keep quotes attributed only to anonymous study IDs |
| 16 | P2 · Medium effort | Check supported desktop viewport sizes and quality choices | No clipped prompt/button and no blocked route at the agreed test resolutions | Resolution, quality setting, browser console, screenshots; do not claim untested devices |
| 17 | P2 · Medium effort | Gather a basic performance baseline during the same scene | No repeatable visible hitch or graphics failure across the chosen test devices | Record device/browser/resolution voluntarily in the study sheet; frame-time trace if available |
| 18 | P2 · Medium effort | Audit analytics consent and event privacy before any external collection | No provider request without configured IDs and accepted consent; no raw text/coordinates in events | Network inspection plus allowlist check; do not enable providers solely to get data faster |
| 19 | P2 · Medium effort | Group feedback into repeated themes after all sessions | A theme is called “repeated” only when multiple participants independently report or exhibit it | Theme count with denominator and confidence limits; keep isolated but severe blockers separate |
| 20 | P2 · Medium effort | Select one evidence-backed change and schedule a comparison pass | One changed variable is tested against the same task; report raw completion and timing deltas | Same script/build conditions; record what evidence would reverse the decision |

## How to analyze the next dataset

When real data is supplied, include build/version, platform/browser, resolution/quality where known, new versus returning cohort, acquisition source when consented/available, sample size, missing-event rate, and collection window. Report raw counts alongside percentages and avoid comparing cohorts with tiny denominators as if precise. Pair event funnels with observed behavior and participant comments. Separate direct observations from explanations and hypotheses.

Minimum useful export for this slice: anonymous session identifier, event name, event timestamp, app/build version, onboarding path (guided/skip), notice interaction method, exploration outcome, retry count, and coarse voluntarily recorded test environment. Do not include names, account IDs, typed text, raw URLs, or location coordinates. For now, the local debug panel is suitable only for validating one development session at a time; it has no export/persistence and sends nothing to an analytics service.

## Documentation and ownership

- `StreetExploration` remains the authority for movement, onboarding beats, notice interaction, and outcomes. `ExploreHUD` only presents state.
- `AnalyticsEvents.ts` remains the allowlist owner. Add an event there first if a later study demonstrates an instrumentation gap.
- `ANALYTICS_AND_LOCALIZATION.md` documents consent, provider boundaries, and event coverage; `ONBOARDING.md` documents the current teaching flow.
- This roadmap records hypotheses and proposed thresholds. Update findings only when actual playtest files or observed sessions are available. Do not rewrite hypotheses as results.

## Checks and limitations

No code changed and no tests were run for this documentation-only review. The evidence above uses the current project files and the previously reported checks; the browser automation limitation is recorded rather than treated as a player failure. No actual participant study, production dashboard, analytics export, retention cohort, economy, purchase, or hardware performance dataset was available.
