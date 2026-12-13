import { describe, expect, it } from 'vitest';
import { Scene } from 'three';
import { StreetExploration } from '../../src/game/systems/StreetExploration';
import type { GameInput } from '../../src/game/systems/StreetExploration';

class FakeInput implements GameInput {
  readonly held = new Set<string>();
  readonly justPressed = new Set<string>();
  isPressed(code: string): boolean { return this.held.has(code); }
  consumePressed(code: string): boolean {
    if (!this.justPressed.has(code)) return false;
    this.justPressed.delete(code);
    return true;
  }
  press(code: string): void { this.held.add(code); this.justPressed.add(code); }
  release(code: string): void { this.held.delete(code); }
}

function tick(slice: StreetExploration, count: number, delta = 0.05): void {
  for (let i = 0; i < count; i += 1) slice.update(delta);
}

describe('StreetExploration', () => {
  it('walks to the notice, reads it once, and completes the short objective', () => {
    const input = new FakeInput();
    const events: string[] = [];
    const scene = new Scene();
    const slice = new StreetExploration(scene, input, { onSignal: (signal) => events.push(signal.type) });
    expect(slice.currentState).toBe('onboarding');
    slice.begin();
    input.press('KeyD');
    tick(slice, 36);
    input.release('KeyD');

    expect(slice.position.x).toBeGreaterThan(-3.8);
    expect(slice.interact('keyboard')).toBe(true);
    expect(slice.currentState).toBe('complete');
    expect(slice.interact('pointer')).toBe(false);
    expect(events).toEqual(['started', 'onboarding_started', 'onboarding_step_completed', 'onboarding_step_completed', 'notice_read', 'completed', 'onboarding_completed']);
    slice.dispose();
  });

  it('fails safely when the player steps into the road and retries from the start', () => {
    const input = new FakeInput();
    const scene = new Scene();
    const slice = new StreetExploration(scene, input);
    slice.begin();
    input.press('KeyS');
    tick(slice, 20);
    input.release('KeyS');
    expect(slice.currentState).toBe('failed');

    slice.restart();
    expect(slice.currentState).toBe('playing');
    expect(slice.position.x).toBeCloseTo(-8.4);
    expect(slice.position.z).toBeCloseTo(-3.45);
    slice.dispose();
  });

  it('pauses movement, resumes, and clamps a long frame to avoid a jump', () => {
    const input = new FakeInput();
    const scene = new Scene();
    const slice = new StreetExploration(scene, input);
    slice.begin();
    input.press('KeyD');
    tick(slice, 1, 0.8);
    const afterLongFrame = slice.position.x;
    expect(afterLongFrame).toBeCloseTo(-8.2675);

    slice.pause();
    tick(slice, 4);
    expect(slice.position.x).toBe(afterLongFrame);
    slice.resume();
    tick(slice, 1);
    expect(slice.position.x).toBeGreaterThan(afterLongFrame);
    slice.dispose();
  });

  it('allows a player to skip guidance and starts the same playable slice', () => {
    const input = new FakeInput();
    const scene = new Scene();
    const events: string[] = [];
    const slice = new StreetExploration(scene, input, { onSignal: (signal) => events.push(signal.type) });
    slice.begin(true);
    input.press('KeyD');
    tick(slice, 1);
    expect(slice.position.x).toBeGreaterThan(-8.4);
    expect(events).toEqual(['started', 'onboarding_skipped']);
    slice.dispose();
  });
});
