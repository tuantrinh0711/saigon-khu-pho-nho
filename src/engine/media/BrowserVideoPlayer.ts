export interface VideoSource {
  readonly url: string;
  readonly mimeType?: string;
}

export interface BrowserVideoPlayerOptions {
  readonly poster?: string;
  readonly muted?: boolean;
  readonly loop?: boolean;
  readonly timeoutMs?: number;
}

const HAVE_METADATA_READY_STATE = 1;

/** On-demand HTML video playback. No request starts until prepare() is called. */
export class BrowserVideoPlayer {
  readonly element: HTMLVideoElement;
  private readonly timeoutMs: number;
  private disposed = false;
  private finishPreparation: ((ready: boolean) => void) | null = null;

  constructor(options: BrowserVideoPlayerOptions = {}, createElement = () => document.createElement('video')) {
    this.element = createElement();
    this.element.preload = 'metadata';
    this.element.playsInline = true;
    this.element.muted = options.muted ?? false;
    this.element.loop = options.loop ?? false;
    if (options.poster) this.element.poster = options.poster;
    this.timeoutMs = options.timeoutMs ?? 15_000;
  }

  /** Adds browser-selectable format fallbacks and waits only for metadata, not the full file. */
  prepare(sources: readonly VideoSource[]): Promise<boolean> {
    if (this.disposed) return Promise.resolve(false);
    this.finishPreparation?.(false);
    this.element.pause();
    this.clearSources();
    this.element.removeAttribute('src');
    this.element.load();
    if (sources.length === 0) return Promise.resolve(false);
    for (const source of sources) {
      const element = this.element.ownerDocument.createElement('source');
      element.src = source.url;
      if (source.mimeType) element.type = source.mimeType;
      this.element.append(element);
    }

    return new Promise((resolve) => {
      let settled = false;
      let timeout: ReturnType<typeof setTimeout>;
      const finish = (ready: boolean): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        this.finishPreparation = null;
        this.element.removeEventListener('loadedmetadata', onReady);
        this.element.removeEventListener('error', onError);
        if (!ready) {
          this.element.pause();
          this.clearSources();
          this.element.removeAttribute('src');
          this.element.load();
        }
        resolve(ready);
      };
      const onReady = (): void => finish(true);
      const onError = (): void => finish(false);
      timeout = setTimeout(() => finish(false), this.timeoutMs);
      this.finishPreparation = finish;
      this.element.addEventListener('loadedmetadata', onReady, { once: true });
      this.element.addEventListener('error', onError, { once: true });
      this.element.load();
    });
  }

  /** Call from a player action; autoplay-policy failures are returned as false. */
  async play(): Promise<boolean> {
    if (this.disposed || this.element.readyState < HAVE_METADATA_READY_STATE) return false;
    try {
      await this.element.play();
      return true;
    } catch {
      return false;
    }
  }

  pause(): void {
    this.element.pause();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.finishPreparation?.(false);
    this.element.pause();
    this.clearSources();
    this.element.removeAttribute('src');
    this.element.load();
    this.element.remove();
  }

  private clearSources(): void {
    this.element.querySelectorAll('source').forEach((source) => source.remove());
  }
}
