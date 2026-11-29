import { describe, expect, it, vi } from 'vitest';
import { BrowserVideoPlayer } from '../../src/engine/media/BrowserVideoPlayer';

class FakeVideo extends EventTarget {
  preload = '';
  playsInline = false;
  muted = false;
  loop = false;
  poster = '';
  readyState = 0;
  sources: Array<{ src: string; type: string; remove: () => void }> = [];
  readonly ownerDocument = {
    createElement: () => {
      const source = {
        src: '',
        type: '',
        remove: () => { this.sources = this.sources.filter((candidate) => candidate !== source); },
      };
      this.sources.push(source);
      return source;
    },
  } as unknown as Document;
  readonly pause = vi.fn();
  readonly load = vi.fn();
  readonly play = vi.fn(async () => {});
  readonly removeAttribute = vi.fn();
  readonly remove = vi.fn();

  append(): void {}
  querySelectorAll(): NodeListOf<HTMLSourceElement> { return this.sources as unknown as NodeListOf<HTMLSourceElement>; }
}

describe('BrowserVideoPlayer', () => {
  it('waits for metadata, plays on request, and releases source elements', async () => {
    const element = new FakeVideo();
    const player = new BrowserVideoPlayer({}, () => element as unknown as HTMLVideoElement);

    expect(element.preload).toBe('metadata');
    expect(element.load).not.toHaveBeenCalled();
    const prepared = player.prepare([
      { url: '/movie.mp4', mimeType: 'video/mp4' },
      { url: '/movie.webm', mimeType: 'video/webm' },
    ]);
    expect(element.sources.map((source) => source.src)).toEqual(['/movie.mp4', '/movie.webm']);
    element.readyState = 1;
    element.dispatchEvent(new Event('loadedmetadata'));

    await expect(prepared).resolves.toBe(true);
    await expect(player.play()).resolves.toBe(true);
    expect(element.play).toHaveBeenCalledOnce();

    player.dispose();
    expect(element.sources).toHaveLength(0);
    expect(element.pause).toHaveBeenCalledTimes(2);
    expect(element.remove).toHaveBeenCalledOnce();
  });

  it('returns a safe failure on media errors and removes failed sources', async () => {
    const element = new FakeVideo();
    const player = new BrowserVideoPlayer({ timeoutMs: 100 }, () => element as unknown as HTMLVideoElement);
    const prepared = player.prepare([{ url: '/bad.mp4', mimeType: 'video/mp4' }]);
    element.dispatchEvent(new Event('error'));

    await expect(prepared).resolves.toBe(false);
    expect(element.sources).toHaveLength(0);
    expect(await player.play()).toBe(false);
    player.dispose();
  });

  it('cancels a pending preparation when asked to prepare an empty source list', async () => {
    const element = new FakeVideo();
    const player = new BrowserVideoPlayer({}, () => element as unknown as HTMLVideoElement);
    const pending = player.prepare([{ url: '/movie.mp4' }]);

    await expect(player.prepare([])).resolves.toBe(false);
    await expect(pending).resolves.toBe(false);
    expect(element.sources).toHaveLength(0);
    player.dispose();
  });
});
