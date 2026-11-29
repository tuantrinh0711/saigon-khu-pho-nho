import { describe, expect, it, vi } from 'vitest';
import { Vector3 } from 'three';
import type { AssetDefinition } from '../../src/assets/AssetManifest';
import type { AudioRuntime, AudioVoice } from '../../src/engine/audio/WebAudioService';
import { WebAudioService } from '../../src/engine/audio/WebAudioService';

class FakeVoice implements AudioVoice {
  readonly position = new Vector3();
  isPlaying = false;
  onEnded = (): void => { this.isPlaying = false; };
  buffer: AudioBuffer | null = null;
  stop = vi.fn(() => { this.isPlaying = false; return this; });
  disconnect = vi.fn(() => this);
  setBuffer(buffer: AudioBuffer): this { this.buffer = buffer; return this; }
  setLoop(): this { return this; }
  setVolume(): this { return this; }
  setPosition(): this { return this; }
  play(): this { this.isPlaying = true; return this; }
}

class FakeRuntime implements AudioRuntime {
  readonly voices: FakeVoice[] = [];
  readonly resume = vi.fn(async () => {});
  readonly setMasterVolume = vi.fn();
  readonly dispose = vi.fn();
  createVoice(): AudioVoice {
    const voice = new FakeVoice();
    this.voices.push(voice);
    return voice;
  }
}

function fakeBuffer(length = 256): AudioBuffer {
  return { length, numberOfChannels: 1 } as AudioBuffer;
}

const assets: readonly AssetDefinition[] = [
  { id: 'effect.step', kind: 'audio', url: '/audio/step.opus', fallbackUrls: ['/audio/step.mp3'], maxConcurrent: 1 },
  { id: 'effect.confirm', kind: 'audio', url: '/audio/confirm.opus', priority: 2 },
];

describe('WebAudioService', () => {
  it('tries configured format fallbacks and reuses a bounded decoded buffer cache', async () => {
    const runtime = new FakeRuntime();
    const loader = { loadAudio: vi.fn(async (url: string) => {
      if (url.endsWith('.opus')) throw new Error('decode failed');
      return fakeBuffer();
    }) };
    const service = new WebAudioService(() => runtime, loader, assets);

    service.playEffect('effect.step');
    await vi.waitFor(() => expect(runtime.voices).toHaveLength(1));
    runtime.voices[0]?.onEnded();
    service.playEffect('effect.step');
    await vi.waitFor(() => expect(runtime.voices).toHaveLength(2));

    expect(loader.loadAudio.mock.calls.map(([url]) => url)).toEqual(['/audio/step.opus', '/audio/step.mp3']);
    expect(runtime.resume).toHaveBeenCalledTimes(2);
    service.dispose();
  });

  it('enforces per-sound concurrency and stops active voices when muted', async () => {
    const runtime = new FakeRuntime();
    const loader = { loadAudio: vi.fn(async () => fakeBuffer()) };
    const service = new WebAudioService(() => runtime, loader, assets, { maxVoices: 2 });

    service.playEffect('effect.step');
    service.playEffect('effect.step');
    await vi.waitFor(() => expect(runtime.voices).toHaveLength(1));
    expect(runtime.voices[0]?.isPlaying).toBe(true);

    service.setMuted(true);
    expect(runtime.voices[0]?.stop).toHaveBeenCalledOnce();
    expect(runtime.setMasterVolume).toHaveBeenCalledWith(0);
    service.playEffect('effect.confirm');
    expect(runtime.voices).toHaveLength(1);
    service.dispose();
  });

  it('does not create an audio runtime for unknown assets or after disposal', () => {
    const createRuntime = vi.fn(() => new FakeRuntime());
    const service = new WebAudioService(createRuntime, { loadAudio: vi.fn() }, assets);

    service.playEffect('missing');
    service.dispose();
    service.playEffect('effect.step');

    expect(createRuntime).not.toHaveBeenCalled();
  });
});
