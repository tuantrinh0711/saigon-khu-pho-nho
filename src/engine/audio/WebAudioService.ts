import { Audio as ThreeAudio, AudioListener, PositionalAudio, Vector3 } from 'three';
import type { AudioAssetDefinition, AssetDefinition } from '../../assets/AssetManifest';
import type { AudioService, PlayEffectOptions, SoundId } from './AudioService';

export interface AudioBufferLoader {
  loadAudio(url: string): Promise<AudioBuffer>;
}

export interface AudioVoice {
  readonly position: Vector3;
  isPlaying: boolean;
  onEnded: () => void;
  setBuffer(buffer: AudioBuffer): void;
  setLoop(loop: boolean): void;
  setVolume(volume: number): void;
  setRefDistance?(referenceDistance: number): this;
  setMaxDistance?(maximumDistance: number): this;
  play(): this | undefined;
  stop(): this | undefined;
  disconnect(): this | undefined;
}

export interface AudioRuntime {
  resume(): Promise<void>;
  setMasterVolume(volume: number): void;
  createVoice(spatial: boolean): AudioVoice;
  dispose(): void;
}

/** Three.js audio adapter. The listener follows the active camera. */
export class ThreeAudioRuntime implements AudioRuntime {
  constructor(private readonly listener: AudioListener, private readonly camera: { remove(child: AudioListener): unknown }) {}

  resume(): Promise<void> {
    return this.listener.context.resume();
  }

  setMasterVolume(volume: number): void {
    this.listener.setMasterVolume(volume);
  }

  createVoice(spatial: boolean): AudioVoice {
    return spatial ? new PositionalAudio(this.listener) : new ThreeAudio(this.listener);
  }

  dispose(): void {
    this.listener.gain.disconnect();
    this.camera.remove(this.listener);
  }
}

interface ActiveVoice {
  readonly id: SoundId;
  readonly node: AudioVoice;
  readonly priority: number;
  readonly startedAt: number;
}

interface CachedBuffer {
  readonly buffer: AudioBuffer;
  readonly bytes: number;
}

export interface WebAudioServiceOptions {
  readonly maxVoices?: number;
  readonly maxCachedBytes?: number;
  readonly referenceDistance?: number;
  readonly maximumDistance?: number;
}

/** Lazy, manifest-driven sound effects with bounded decoded memory and voice concurrency. */
export class WebAudioService implements AudioService {
  private readonly definitions = new Map<SoundId, AudioAssetDefinition>();
  private readonly activeVoices = new Set<ActiveVoice>();
  private readonly cachedBuffers = new Map<SoundId, CachedBuffer>();
  private readonly pendingBuffers = new Map<SoundId, Promise<AudioBuffer>>();
  private readonly resolvedUrls = new Map<SoundId, string>();
  private readonly failedAssets = new Set<SoundId>();
  private readonly maxVoices: number;
  private readonly maxCachedBytes: number;
  private readonly referenceDistance: number;
  private readonly maximumDistance: number;
  private runtime: AudioRuntime | null = null;
  private cacheBytes = 0;
  private muted = false;
  private disposed = false;

  constructor(
    private readonly createRuntime: () => AudioRuntime,
    private readonly loader: AudioBufferLoader,
    definitions: readonly AssetDefinition[],
    options: WebAudioServiceOptions = {},
  ) {
    this.maxVoices = Math.max(1, options.maxVoices ?? 16);
    this.maxCachedBytes = Math.max(0, options.maxCachedBytes ?? 16 * 1024 * 1024);
    this.referenceDistance = options.referenceDistance ?? 4;
    this.maximumDistance = options.maximumDistance ?? 32;
    definitions.forEach((definition) => {
      if (definition.kind === 'audio') this.definitions.set(definition.id, definition);
    });
  }

  /** Called directly by a player/game action so AudioContext.resume() remains gesture initiated. */
  playEffect(id: SoundId, options: PlayEffectOptions = {}): void {
    const definition = this.definitions.get(id);
    if (!definition || this.muted || this.disposed || this.failedAssets.has(id)) return;

    const activeForSound = [...this.activeVoices].filter((voice) => voice.id === id).length;
    if (activeForSound >= Math.max(1, definition.maxConcurrent ?? 4)) return;

    let runtime: AudioRuntime;
    try {
      runtime = this.runtime ??= this.createRuntime();
    } catch (error) {
      this.warn('Browser audio is unavailable; continuing without sound.', error);
      return;
    }
    // Start the resume request synchronously from this call, before asynchronous asset loading.
    const resume = runtime.resume().then(() => true).catch((error: unknown) => {
      this.warn('Browser audio could not be activated; continuing without sound.', error);
      return false;
    });
    const buffer = this.loadBuffer(definition);
    void Promise.all([resume, buffer]).then(([resumed, decoded]) => {
      if (!resumed || this.disposed || this.muted) return;
      const node = this.obtainVoice(runtime, id, options.priority ?? definition.priority ?? 0, options.position !== undefined);
      if (!node) return;

      const position = options.position;
      node.setBuffer(decoded);
      node.setLoop(definition.loop ?? false);
      node.setVolume(Math.max(0, Math.min(1, (definition.gain ?? 1) * (options.volume ?? 1))));
      if (position) {
        node.position.set(position[0], position[1], position[2]);
        node.setRefDistance?.(this.referenceDistance);
        node.setMaxDistance?.(this.maximumDistance);
      }

      const active: ActiveVoice = {
        id,
        node,
        priority: options.priority ?? definition.priority ?? 0,
        startedAt: performance.now(),
      };
      const originalOnEnded = node.onEnded.bind(node);
      node.onEnded = () => {
        originalOnEnded();
        this.activeVoices.delete(active);
        node.disconnect();
      };
      this.activeVoices.add(active);
      try {
        node.play();
      } catch (error) {
        this.activeVoices.delete(active);
        node.disconnect();
        this.warn(`Could not play audio asset "${id}".`, error);
      }
    }).catch((error: unknown) => this.warn(`Could not load audio asset "${id}".`, error));
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.runtime?.setMasterVolume(muted ? 0 : 1);
    if (muted) this.stopAllVoices();
  }

  stopEffect(id: SoundId): void {
    [...this.activeVoices].filter((voice) => voice.id === id).forEach((voice) => this.stopVoice(voice));
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopAllVoices();
    this.runtime?.dispose();
    this.runtime = null;
    this.cachedBuffers.clear();
    this.pendingBuffers.clear();
    this.resolvedUrls.clear();
    this.failedAssets.clear();
    this.cacheBytes = 0;
  }

  private obtainVoice(runtime: AudioRuntime, id: SoundId, priority: number, spatial: boolean): AudioVoice | null {
    if (this.activeVoices.size >= this.maxVoices) {
      const lowest = [...this.activeVoices].sort((a, b) => a.priority - b.priority || a.startedAt - b.startedAt)[0];
      if (!lowest || priority <= lowest.priority) return null;
      this.stopVoice(lowest);
    }

    const definition = this.definitions.get(id);
    if (!definition) return null;
    const currentCount = [...this.activeVoices].filter((voice) => voice.id === id).length;
    if (currentCount >= Math.max(1, definition.maxConcurrent ?? 4)) return null;
    return runtime.createVoice(spatial);
  }

  private stopVoice(active: ActiveVoice): void {
    this.activeVoices.delete(active);
    try {
      active.node.stop();
      active.node.disconnect();
    } catch (error) {
      this.warn(`Could not stop audio asset "${active.id}".`, error);
    }
  }

  private stopAllVoices(): void {
    [...this.activeVoices].forEach((voice) => this.stopVoice(voice));
  }

  private loadBuffer(definition: AudioAssetDefinition): Promise<AudioBuffer> {
    const cached = this.cachedBuffers.get(definition.id);
    if (cached) {
      this.cachedBuffers.delete(definition.id);
      this.cachedBuffers.set(definition.id, cached);
      return Promise.resolve(cached.buffer);
    }
    const pending = this.pendingBuffers.get(definition.id);
    if (pending) return pending;

    const preferred = this.resolvedUrls.get(definition.id);
    const urls = [preferred, definition.url, ...(definition.fallbackUrls ?? [])]
      .filter((url, index, values): url is string => Boolean(url) && values.indexOf(url) === index);
    const load = this.tryUrls(definition.id, urls).then((buffer) => {
      const bytes = buffer.length * buffer.numberOfChannels * 4;
      if (!this.disposed && bytes <= this.maxCachedBytes) this.cacheBuffer(definition.id, buffer, bytes);
      return buffer;
    }).finally(() => this.pendingBuffers.delete(definition.id));
    this.pendingBuffers.set(definition.id, load);
    return load;
  }

  private async tryUrls(id: SoundId, urls: readonly string[]): Promise<AudioBuffer> {
    let lastError: unknown;
    for (const url of urls) {
      try {
        const buffer = await this.loader.loadAudio(url);
        this.resolvedUrls.set(id, url);
        return buffer;
      } catch (error) {
        lastError = error;
      }
    }
    this.failedAssets.add(id);
    throw lastError ?? new Error('No audio source URL is configured.');
  }

  private cacheBuffer(id: SoundId, buffer: AudioBuffer, bytes: number): void {
    while (this.cacheBytes + bytes > this.maxCachedBytes) {
      const oldest = this.cachedBuffers.entries().next().value as [SoundId, CachedBuffer] | undefined;
      if (!oldest) return;
      this.cachedBuffers.delete(oldest[0]);
      this.cacheBytes -= oldest[1].bytes;
    }
    this.cachedBuffers.set(id, { buffer, bytes });
    this.cacheBytes += bytes;
  }

  private warn(message: string, error: unknown): void {
    if (import.meta.env.DEV) console.warn(message, error);
  }
}
