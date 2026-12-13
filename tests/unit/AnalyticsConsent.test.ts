import { describe, expect, it } from 'vitest';
import { AnalyticsConsent } from '../../src/analytics/AnalyticsConsent';
import { sanitizeCampaignValue, isAnalyticsEvent } from '../../src/analytics/AnalyticsEvents';
import { createWebAnalyticsProviders } from '../../src/analytics/WebAnalyticsProviders';

class MemoryStorage {
  private readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
}

describe('analytics consent and schema', () => {
  it('defaults to unset and persists explicit accept/reject choices', () => {
    const storage = new MemoryStorage();
    const consent = new AnalyticsConsent(storage);
    expect(consent.read()).toBe('unset');
    consent.write('rejected');
    expect(consent.read()).toBe('rejected');
    consent.write('accepted');
    expect(consent.read()).toBe('accepted');
  });

  it('fails closed when browser storage is unavailable', () => {
    const consent = new AnalyticsConsent({
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('blocked'); },
    });
    expect(consent.read()).toBe('unset');
    expect(() => consent.write('accepted')).not.toThrow();
  });

  it('validates registered event payloads and sanitizes campaign values', () => {
    expect(isAnalyticsEvent({ event_name: 'game.session_end', duration_bucket: 'under_1m' })).toBe(true);
    expect(isAnalyticsEvent({ event_name: 'game.session_end', duration_bucket: 'exact_player_time' })).toBe(false);
    expect(isAnalyticsEvent({ event_name: 'game.notice_read', notice_id: 'community_notice', interaction_method: 'keyboard' })).toBe(true);
    expect(isAnalyticsEvent({ event_name: 'game.notice_read', notice_id: 'community_notice', interaction_method: 'keyboard', private_text: 'leak' })).toBe(false);
    expect(isAnalyticsEvent({ event_name: 'game.onboarding_started', flow_id: 'street_corner_first_walk' })).toBe(true);
    expect(isAnalyticsEvent({ event_name: 'game.onboarding_step_completed', flow_id: 'street_corner_first_walk', step_id: 'first_move' })).toBe(true);
    expect(isAnalyticsEvent({ event_name: 'game.onboarding_skipped', flow_id: 'street_corner_first_walk', reason: 'player_choice' })).toBe(true);
    expect(isAnalyticsEvent({ event_name: 'game.onboarding_completed', flow_id: 'street_corner_first_walk', detail: 'unexpected' })).toBe(false);
    expect(sanitizeCampaignValue('saigon launch 2026')).toBe('saigonlaunch2026');
    expect(sanitizeCampaignValue('email@example.com')).toBeUndefined();
  });

  it('keeps all adapters disabled without production IDs and the Clarity age gate', () => {
    const environment = { window: {} as Window, document: {} as Document };
    expect(createWebAnalyticsProviders({ production: false, clarityTargetAgeEligible: true, googleMeasurementId: 'G-123', clarityProjectId: 'abc123', environment })).toHaveLength(0);
    expect(createWebAnalyticsProviders({ production: true, clarityTargetAgeEligible: false, clarityProjectId: 'abc123', environment })).toHaveLength(0);
    expect(createWebAnalyticsProviders({ production: true, clarityTargetAgeEligible: true, clarityProjectId: 'abc123', environment })).toHaveLength(1);
    expect(createWebAnalyticsProviders({ production: true, clarityTargetAgeEligible: true, googleMeasurementId: 'invalid', environment })).toHaveLength(0);
  });
});
