export type SoundId = string;

export interface PlayEffectOptions {
  readonly volume?: number;
  readonly priority?: number;
  /** Omit for a non-positional 2D sound. */
  readonly position?: readonly [number, number, number];
}

/** Keep audio calls independent from game rules and the audio backend. */
export interface AudioService {
  playEffect(id: SoundId, options?: PlayEffectOptions): void;
  stopEffect(id: SoundId): void;
  setMuted(muted: boolean): void;
  dispose(): void;
}
