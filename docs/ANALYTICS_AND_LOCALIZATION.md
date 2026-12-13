# Production Analytics and Localization

## Current implementation

Analytics is an optional browser client. `Vite PROD` must be true, at least one valid public provider ID must be configured, and the player must choose Accept before a provider script is requested. Reject is the initial state. The choice is stored in local storage; if storage is unavailable, the choice lasts only for the page. No analytics SDK runs in development or preview builds made with Vite's development mode.

Only allowlisted event names and properties in `src/analytics/AnalyticsEvents.ts` can be sent. Payloads use a random page-scoped session ID, timestamp, schema version, app version, coarse locale, and web platform. No account/user ID, typed text, IP-derived location, raw URL, referrer, or exception text is attached. Campaign attribution accepts only bounded, normalized `utm_source`, `utm_medium`, and `utm_campaign` values. Events are buffered in memory only while an opted-in provider script loads, up to 32 events; failures drop the buffer. Nothing is stored for offline replay.

For local validation only, run the development server and open it with `?analytics-debug=1`. The on-screen inspector records event order and the exact allowlisted payload locally, retains at most 100 entries, and has no provider because development builds cannot construct providers. Without this explicit query flag, development events are neither recorded nor sent. Do not use real player data in this view.

Consent is opt-in and scripts load lazily. Google Analytics receives a denied consent default before configuration, manual page views only, and advertising/Signals disabled. Clarity uses Consent API V2 and records only the fixed event name from the app event. Revocation stops app events and sends denied consent. A provider script already loaded in the browser cannot be unloaded; Microsoft documents limited cookieless processing under denied consent in some regions, so validate the deployed behavior and regional requirements before enabling Clarity. The consent panel copy is in `src/localization/locales/en.json`.

Clarity is disabled unless `VITE_CLARITY_TARGET_AGE_ELIGIBLE=true`. Microsoft says Clarity must not be used on sites or apps targeting users under 18; confirm the product audience and policy before setting this flag. Do not enable session replay on screens that could expose private content. Add masking rules if future screens contain personal data.

## Provider configuration

Copy `.env.example` to an untracked local `.env` and fill in public IDs only. Client IDs are not secrets. Do not commit real environment files, API keys, access tokens, or credentials. A blank or invalid ID means that provider is not constructed, and no consent UI is shown when no provider is configured. Production deployments need the same variables in their hosting environment.

Google Analytics and Microsoft Clarity are implemented behind `AnalyticsProvider`; both are inactive in the current project because IDs are blank. The Glitch publisher analytics page describes dashboard/web analytics and onboarding but does not publish a supported in-game event SDK or event ingestion contract. No endpoint has been guessed and no user data is sent to Glitch. Add a Glitch adapter only after the publisher supplies official SDK/API documentation, authentication requirements, and a privacy/data-processing description. Avoid fingerprint-based attribution.

## Event taxonomy and current coverage

| Area | Stable event names | Core properties | Current status |
|---|---|---|---|
| Website / entry | `site.page_view`, `site.conversion` | fixed `page_type`; conversion `conversion_type`; optional sanitized campaign fields | Page view on opt-in; conversion reserved until a real conversion exists |
| Onboarding / menus | `game.onboarding_started`, `game.onboarding_step_completed`, `game.onboarding_completed`, `game.onboarding_skipped`, `game.menu_opened`, `game.menu_action` | fixed flow ID, step ID, skip reason; menu/action enums reserved | First-walk start, first-move and notice-found beats, completion, and skip are wired. No general menu analytics flow exists. |
| Game session / exits | `game.session_start`, `game.session_end`, `game.bootstrap_failed`, `game.runtime_error` | enumerated entry/failure kind; duration bucket; error category | Start/end and generic initialization failure wired; runtime errors deferred |
| Performance / settings | `game.graphics_quality_changed`, `game.graphics_quality_adapted` | quality tier enum | Wired; no frame-level or device fingerprint data |
| First-playable slice | `game.exploration_started`, `game.notice_read`, `game.exploration_completed`, `game.exploration_failed`, `game.exploration_restarted`, `game.exploration_paused`, `game.exploration_resumed` | fixed slice/objective/notice IDs; interaction method; failure reason; prior state | Wired at slice entry, accepted interaction, outcome transition, pause/resume, and retry. Values are enums; no location coordinates or free-form data |
| Loading / stability | `game.asset_load_failed`, `game.runtime_error` | asset category / error category enums only | Deferred: connect after gameplay asset catalog and recovery behavior exist |
| Future gameplay / challenges | `game.movement_used`, `game.interaction_completed`, `game.objective_completed`, `game.objective_failed`, `game.death`, `game.combat_action`, `game.challenge_completed`, `game.challenge_failed`, `game.retry` | action/objective/challenge enums, outcome enum, coarse duration | Except the separate first-playable events above, deferred: no broad player loop, combat, death, or additional challenges are implemented |
| Quests / progression | `game.quest_started`, `game.quest_completed`, `game.quest_failed`, `game.progression_unlocked`, `game.achievement_unlocked` | quest/progression/achievement enums, outcome enum | Deferred: no quest or progression requirements exist |
| Economy / purchases | `game.reward_granted`, `game.currency_changed`, `game.purchase_started`, `game.purchase_completed`, `game.purchase_failed` | reward/currency/item enums, bounded quantity, outcome enum; never payment details | Deferred: no economy, store, or monetization requirements exist |
| Save / sync | `game.save_completed`, `game.save_failed`, `game.sync_failed` | storage mode and failure category enums | Deferred: no save system or backend is active |
| Accessibility / localization | `game.accessibility_setting_changed`, `game.locale_changed` | setting or locale enum | Deferred: only English ships and no accessibility settings UI exists |
| Monetization | `site.conversion` | explicit conversion enum | Deferred: no monetization requirements exist |

When implementing deferred events, add them to the typed allowlist first. Track outcomes at stable game-state transitions, not from per-frame updates. Use enumerations and bounded buckets; never put free-form player text or identifiers into properties. Keep the schema versioned and review any schema change for privacy.

## Localization foundation

`src/localization/text.ts` exposes stable keys, an English fallback, persisted locale preference, Intl number/date/currency formatting, and a small ICU-style message formatter (`argument`, `number`, `date`, `time`, `select`, `plural`, `selectordinal`). This is a deliberately limited formatter, not a complete ICU MessageFormat implementation. English is the only approved launch locale; unsupported locales fall back to English. `setLocale` provides the preference API for a future settings screen. `pseudoLocalize` helps check text expansion during UI work. Document layout direction per locale; use logical CSS properties and avoid hard-coded left/right assumptions before adding RTL languages.

Add translated JSON files under `src/localization/locales/`, keeping exactly the English key set. Run `npm run localization:validate` to detect missing or extra resource keys. This first validation command checks locale key parity; it does not yet detect unused keys in code. Review interpolation, plural categories, expansion, accessibility labels, fonts/glyph coverage, line breaking, subtitles/audio variants, IME behavior for future text entry, and RTL/bidirectional layout in the actual UI before claiming a locale is supported. Player-facing source text belongs in locale JSON; internal IDs and gameplay rules stay language-independent.

The current first-walk tutorial flow and its limits are documented in `ONBOARDING.md`. The pre-playtest evidence review and instrumentation plan are in `PLAYTEST_ANALYSIS_AND_ROADMAP.md`; it contains no player results because no raw playtest dataset has been supplied.

## Release checks and evidence gaps

- Keep provider IDs empty until the project owner has selected providers and approved the deployed privacy notice, audience age, retention, consent wording, and relevant regions.
- Verify production and development builds in browser network tools: no provider request before acceptance; no provider request in development; opt-in sends only allowlisted events; reject sends none; revoke blocks subsequent app events.
- Test opt-in, reject, revoke, storage denial, blocked scripts, ad blockers, and regional consent behavior. Test GA and Clarity dashboards with their debug/diagnostic tooling.
- In particular, verify Clarity Consent V2 behavior for the deployment's regions. The provider may process limited cookieless signals after denial; document the actual configuration in the privacy notice.
- Glitch in-game ingestion remains blocked on official integration instructions. There is no user-specific Glitch ID or credential in this repository.
- Gameplay event coverage cannot be completed until the new game requirements define playable actions, objectives, progression, save behavior, and success/failure states.
