import { describe, expect, it, vi } from 'vitest';
import { AnalyticsClient } from '../../src/analytics/AnalyticsClient';
import type { AnalyticsPayload } from '../../src/analytics/AnalyticsEvents';
import type { AnalyticsProvider } from '../../src/analytics/AnalyticsClient';

function provider(): AnalyticsProvider & { events: AnalyticsPayload[]; enable: ReturnType<typeof vi.fn>; disable: ReturnType<typeof vi.fn> } {
  return {
    events: [],
    enable: vi.fn(),
    disable: vi.fn(),
    track(payload) { this.events.push(payload); },
  };
}

const event = { event_name: 'game.session_start', entry_point: 'direct_open' } as const;

describe('AnalyticsClient', () => {
  it('does not activate providers or send events outside production', () => {
    const sink = provider();
    const client = new AnalyticsClient({ production: false, appVersion: '1.2.3', locale: 'en', providers: [sink], newId: () => 'id' });

    client.setConsent(true);
    expect(client.available).toBe(false);
    expect(sink.enable).not.toHaveBeenCalled();
    expect(client.track(event)).toBe(false);
    expect(sink.events).toHaveLength(0);
  });

  it('records explicit development validation events locally without activating providers', () => {
    const sink = provider();
    const localEvents: AnalyticsPayload[] = [];
    const client = new AnalyticsClient({
      production: false,
      appVersion: 'dev-build',
      locale: 'en',
      providers: [sink],
      newId: () => 'local-id',
      developmentValidation: true,
      onDevelopmentEvent: (payload) => localEvents.push(payload),
    });
    expect(client.track(event)).toBe(true);
    expect(localEvents[0]).toMatchObject({ event_name: 'game.session_start', session_id: 'local-id' });
    expect(sink.enable).not.toHaveBeenCalled();
    expect(sink.events).toHaveLength(0);
  });

  it('creates a stable privacy-safe envelope only after opt-in', () => {
    const sink = provider();
    let id = 0;
    const client = new AnalyticsClient({
      production: true,
      appVersion: '0.1.0',
      locale: 'vi',
      providers: [sink],
      newId: () => `generated-${++id}`,
      now: () => new Date('2026-01-02T03:04:05.000Z'),
    });

    expect(client.track(event)).toBe(false);
    client.setConsent(true);
    expect(client.track(event)).toBe(true);
    expect(sink.events[0]).toMatchObject({
      ...event,
      event_id: 'generated-2',
      session_id: 'generated-1',
      occurred_at: '2026-01-02T03:04:05.000Z',
      schema_version: 1,
      app_version: '0.1.0',
      platform: 'web',
      locale: 'vi',
      input_method: 'unknown',
    });
  });

  it('deduplicates lifecycle events and stops sending after consent is revoked', () => {
    const sink = provider();
    const client = new AnalyticsClient({ production: true, appVersion: '1', locale: 'en', providers: [sink], newId: () => 'id' });
    client.setConsent(true);

    expect(client.trackOnce('session-start', event)).toBe(true);
    expect(client.trackOnce('session-start', event)).toBe(false);
    client.setConsent(false);
    expect(client.track(event)).toBe(false);
    expect(sink.disable).toHaveBeenCalledOnce();
    expect(sink.events).toHaveLength(1);
  });

  it('rejects unregistered events and isolates a failing provider', () => {
    const failing: AnalyticsProvider = { enable: vi.fn(), disable: vi.fn(), track: () => { throw new Error('offline'); } };
    const healthy = provider();
    const client = new AnalyticsClient({ production: true, appVersion: '1', locale: 'other', providers: [failing, healthy], newId: () => 'id' });
    client.setConsent(true);

    expect(client.track({ event_name: 'private.text' } as never)).toBe(false);
    expect(client.track(event)).toBe(true);
    expect(healthy.events).toHaveLength(1);
  });
});
