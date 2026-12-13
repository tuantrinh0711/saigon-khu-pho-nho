import type { Scene } from 'three';
import { ExplorerCharacter } from '../player/ExplorerCharacter';

export type ExplorationState = 'onboarding' | 'playing' | 'paused' | 'complete' | 'failed';
export type InteractionMethod = 'keyboard' | 'pointer';
export type ExplorationSignal =
  | { readonly type: 'started' }
  | { readonly type: 'notice_read'; readonly input: InteractionMethod }
  | { readonly type: 'completed' }
  | { readonly type: 'failed'; readonly reason: 'road_boundary' }
  | { readonly type: 'restarted'; readonly previous: 'complete' | 'failed' | 'paused' }
  | { readonly type: 'paused' }
  | { readonly type: 'resumed' }
  | { readonly type: 'onboarding_started' }
  | { readonly type: 'onboarding_step_completed'; readonly step: 'first_move' | 'notice_found' }
  | { readonly type: 'onboarding_completed' }
  | { readonly type: 'onboarding_skipped' };

export interface GameInput {
  isPressed(code: string): boolean;
  consumePressed(code: string): boolean;
}

export interface ExplorationCallbacks {
  readonly onStateChange?: (state: ExplorationState) => void;
  readonly onNoticeAvailability?: (available: boolean) => void;
  readonly onSignal?: (signal: ExplorationSignal) => void;
}

const START = { x: -8.4, z: -3.45 };
const NOTICE = { x: -2.23, z: -3.3 };
const NOTICE_RADIUS = 1.55;
const MOVE_SPEED = 2.65;
const PLAYER_RADIUS = 0.23;
const BLOCKERS = [
  { x: -6.4, z: -2.62, radius: 0.5 },
  { x: -5.2, z: -2.64, radius: 0.5 },
  { x: -4.0, z: -2.62, radius: 0.5 },
  { x: 1.9, z: -2.72, radius: 0.58 },
  { x: -0.7, z: -2.6, radius: 0.49 },
  { x: 3.25, z: -2.55, radius: 0.49 },
  { x: 4.75, z: -4.03, radius: 0.55 },
];

/** Small, self-contained rules for the first street-corner exploration slice. */
export class StreetExploration {
  readonly character = new ExplorerCharacter();
  private state: ExplorationState = 'onboarding';
  private nearNotice = false;
  private firstMoveRecorded = false;
  private noticeFoundRecorded = false;
  private onboardingSkipped = false;

  constructor(
    private readonly scene: Scene,
    private readonly input: GameInput,
    private readonly callbacks: ExplorationCallbacks = {},
  ) {
    this.character.root.position.set(START.x, 0, START.z);
    this.character.root.rotation.y = Math.PI;
    this.scene.add(this.character.root);
    this.callbacks.onStateChange?.('onboarding');
    this.callbacks.onNoticeAvailability?.(false);
  }

  get currentState(): ExplorationState { return this.state; }
  get position(): Readonly<{ x: number; z: number }> {
    return { x: this.character.root.position.x, z: this.character.root.position.z };
  }

  begin(skipGuidance = false): void {
    if (this.state !== 'onboarding') return;
    this.onboardingSkipped = skipGuidance;
    this.setState('playing');
    this.callbacks.onSignal?.({ type: 'started' });
    if (skipGuidance) this.callbacks.onSignal?.({ type: 'onboarding_skipped' });
    else this.callbacks.onSignal?.({ type: 'onboarding_started' });
  }

  update(deltaSeconds: number): void {
    const delta = Math.min(Math.max(0, deltaSeconds), 0.05);
    if (this.input.consumePressed('Escape')) {
      if (this.state === 'playing') this.pause();
      else if (this.state === 'paused') this.resume();
    }
    if ((this.state === 'complete' || this.state === 'failed') && this.input.consumePressed('KeyR')) {
      this.restart();
    }
    if (this.state !== 'playing') {
      this.character.update(delta, false);
      return;
    }

    if (this.input.consumePressed('KeyE')) this.interact('keyboard');
    if (this.state !== 'playing') {
      this.character.update(delta, false);
      return;
    }
    let dx = Number(this.input.isPressed('KeyD') || this.input.isPressed('ArrowRight'))
      - Number(this.input.isPressed('KeyA') || this.input.isPressed('ArrowLeft'));
    let dz = Number(this.input.isPressed('KeyS') || this.input.isPressed('ArrowDown'))
      - Number(this.input.isPressed('KeyW') || this.input.isPressed('ArrowUp'));
    const magnitude = Math.hypot(dx, dz);
    const moving = magnitude > 0;
    if (moving) {
      dx /= magnitude;
      dz /= magnitude;
      const x = this.character.root.position.x;
      const z = this.character.root.position.z;
      const nextZ = z + dz * MOVE_SPEED * delta;
      if (nextZ > -1.82) {
        this.failAtRoadEdge();
      } else {
        if (this.canOccupy(x + dx * MOVE_SPEED * delta, z)) this.character.root.position.x = x + dx * MOVE_SPEED * delta;
        if (this.canOccupy(this.character.root.position.x, nextZ)) this.character.root.position.z = nextZ;
      }
      if (this.state === 'playing') this.character.root.rotation.y = Math.atan2(dx, dz);
      if (!this.firstMoveRecorded && this.state === 'playing'
        && (this.character.root.position.x !== x || this.character.root.position.z !== z)) {
        this.firstMoveRecorded = true;
        if (!this.onboardingSkipped) this.callbacks.onSignal?.({ type: 'onboarding_step_completed', step: 'first_move' });
      }
    }
    this.character.update(delta, moving && this.state === 'playing');
    this.updateNoticeAvailability();
  }

  interact(method: InteractionMethod): boolean {
    if (this.state !== 'playing' || !this.nearNotice) return false;
    this.setState('complete');
    this.callbacks.onSignal?.({ type: 'notice_read', input: method });
    this.callbacks.onSignal?.({ type: 'completed' });
    if (!this.onboardingSkipped) this.callbacks.onSignal?.({ type: 'onboarding_completed' });
    return true;
  }

  pause(): void {
    if (this.state !== 'playing') return;
    this.setState('paused');
    this.callbacks.onSignal?.({ type: 'paused' });
  }

  resume(): void {
    if (this.state !== 'paused') return;
    this.setState('playing');
    this.callbacks.onSignal?.({ type: 'resumed' });
  }

  restart(): void {
    if (this.state === 'playing' || this.state === 'onboarding') return;
    const previous = this.state;
    this.character.root.position.set(START.x, 0, START.z);
    this.character.root.rotation.y = Math.PI;
    this.setState('playing');
    this.updateNoticeAvailability();
    this.callbacks.onSignal?.({ type: 'restarted', previous });
  }

  dispose(): void {
    this.scene.remove(this.character.root);
    this.character.dispose();
  }

  private updateNoticeAvailability(): void {
    const x = this.character.root.position.x - NOTICE.x;
    const z = this.character.root.position.z - NOTICE.z;
    const next = Math.hypot(x, z) <= NOTICE_RADIUS;
    if (next === this.nearNotice) return;
    this.nearNotice = next;
    this.callbacks.onNoticeAvailability?.(next);
    if (next && !this.noticeFoundRecorded) {
      this.noticeFoundRecorded = true;
      if (!this.onboardingSkipped) this.callbacks.onSignal?.({ type: 'onboarding_step_completed', step: 'notice_found' });
    }
  }

  private failAtRoadEdge(): void {
    this.setState('failed');
    this.callbacks.onSignal?.({ type: 'failed', reason: 'road_boundary' });
  }

  private setState(next: ExplorationState): void {
    if (this.state === next) return;
    this.state = next;
    this.callbacks.onStateChange?.(next);
    if (next !== 'playing' && this.nearNotice) {
      this.nearNotice = false;
      this.callbacks.onNoticeAvailability?.(false);
    }
  }

  private canOccupy(x: number, z: number): boolean {
    const onSidewalk = x >= -11.7 && x <= 4.15 && z >= -4.28 && z <= -1.82;
    const inAlley = x >= 4.15 && x <= 6.45 && z >= -12.5 && z <= -3.2;
    if (!onSidewalk && !inAlley) return false;
    return !BLOCKERS.some((blocker) => Math.hypot(x - blocker.x, z - blocker.z) < blocker.radius + PLAYER_RADIUS);
  }
}
