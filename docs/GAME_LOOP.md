# Game Loop and Requirements

## Status

**Small first-playable slice approved; full game design remains pending.** The user chose a quiet street-corner exploration slice: walk through the Saigon corner, find and read one neighborhood notice, and complete the short walk. A skippable first-walk onboarding teaches movement and notice interaction inside this playable route; see `ONBOARDING.md`. Stay on the sidewalk; stepping into the road before reading is the recoverable failure state. The previous delivery game is retired. Do not restore its delivery, neighbor-helping, vehicle, relationship, or mission systems. The user also approved the painterly angled Saigon direction based on *Disco Elysium* camera/art references. See `VISUAL_QUALITY_AND_RENDERING.md`.

## Decisions to record before game implementation

- Player fantasy and role.
- Genre, target audience, and emotional tone.
- Player goal and meaningful failure/recovery states.
- Sources of pressure and the defining twist.
- Core verbs and the moment-to-moment/session loops.
- Single-player or online play; any persistent/shared state.
- Target browsers/devices and input methods.
- Visual/audio direction and accessibility/localization needs.

For this slice only, keyboard movement uses WASD/arrow keys and E reads the notice; Escape pauses, and the result panel offers retry or replay. These are prototype controls, not a complete input/platform support commitment. The full player identity, story, target audience, future loop, accessibility requirements, minimum device, and any persistent/online systems remain unapproved. Do not add combat, deliveries, economy, or other future mechanics by inference.

## Movement, animation, and collision inventory

No movement category is approved yet. When requirements arrive, list required locomotion, traversal, interaction/action animation, facial animation, mechanical motion, VFX motion, secondary motion, IK, and physics-driven reactions individually. For each, choose authored animation, a state machine/blend, procedural presentation, physics, or a simple non-animated interaction as appropriate.

Specify gameplay collision separately from visual meshes. Record blockers, interaction triggers, moving platforms/props, hit detection if applicable, collision groups, fast-motion sweeps, and relevant tests. Do not add combat or a physics engine by default.

## First playable definition

1. Start at the south-west end of the main sidewalk.
2. Walk along the sidewalk to the visually marked notice on the storefront flyer board.
3. When close enough, read the notice with E or the on-screen button. The result panel shows a neighborhood meeting notice and a completed state.
4. If the player steps into the street before reading it, show a plain-language failure and a retry action.
5. Escape or Pause opens a pause panel; Resume continues from the same position, and Start over returns to the start.

Movement uses a simple X/Z footprint and blocker circles for stools, crates, planters, and the alley crate. Static buildings and props remain rendering-only; the exploration rules decide walkable sidewalk/alley regions independently of render meshes. Walking motion uses a small procedural rounded character and leg/arm swing. There is no skeletal asset, combat, jump, vehicle, save, backend, audio, or controller/touch support in this slice. The notice is an authored prototype text, not a claim about a real neighborhood event.

Analytics is mapped in `ANALYTICS_AND_LOCALIZATION.md`: slice start, notice read with keyboard/pointer method, completion, road-boundary failure, pause/resume, and restart. Provider delivery still follows consent and production gates.
