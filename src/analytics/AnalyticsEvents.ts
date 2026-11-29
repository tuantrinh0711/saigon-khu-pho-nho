export const ANALYTICS_SCHEMA_VERSION = 1 as const;

export type LocaleContext = 'en' | 'vi' | 'other';
export type AnalyticsEventName =
  | 'site.page_view'
  | 'site.conversion'
  | 'game.session_start'
  | 'game.session_end'
  | 'game.bootstrap_failed'
  | 'game.graphics_quality_changed'
  | 'game.graphics_quality_adapted';

interface EventBase {
  readonly event_name: AnalyticsEventName;
}

export type AnalyticsEvent =
  | (EventBase & {
      readonly event_name: 'site.page_view';
      readonly page_type: 'game';
      readonly campaign_source?: string;
      readonly campaign_medium?: string;
      readonly campaign_name?: string;
    })
  | (EventBase & {
      readonly event_name: 'site.conversion';
      readonly conversion_type: 'demo_request' | 'newsletter_signup' | 'wishlist' | 'download' | 'purchase';
    })
  | (EventBase & { readonly event_name: 'game.session_start'; readonly entry_point: 'direct_open' })
  | (EventBase & { readonly event_name: 'game.session_end'; readonly duration_bucket: 'under_1m' | '1_5m' | '5_15m' | '15m_plus' })
  | (EventBase & { readonly event_name: 'game.bootstrap_failed'; readonly failure_kind: 'graphics_unavailable' | 'initialization_failed' })
  | (EventBase & { readonly event_name: 'game.graphics_quality_changed'; readonly quality: 'auto' | 'low' | 'balanced' | 'high' | 'ultra' })
  | (EventBase & { readonly event_name: 'game.graphics_quality_adapted'; readonly quality: 'low' | 'balanced' | 'high' | 'ultra' });

export type AnalyticsPayload = AnalyticsEvent & {
  readonly event_id: string;
  readonly session_id: string;
  readonly occurred_at: string;
  readonly schema_version: typeof ANALYTICS_SCHEMA_VERSION;
  readonly app_version: string;
  readonly platform: 'web';
  readonly locale: LocaleContext;
  readonly input_method: 'unknown';
};

const safeCampaignValue = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 64 && /^[\p{L}\p{N}_.-]+$/u.test(value);

/** Runtime allow-list protects provider payloads even when a caller escapes the TypeScript contract. */
export function isAnalyticsEvent(value: unknown): value is AnalyticsEvent {
  if (!value || typeof value !== 'object') return false;
  const event = value as Record<string, unknown>;
  switch (event.event_name) {
    case 'site.page_view':
      return event.page_type === 'game'
        && ['campaign_source', 'campaign_medium', 'campaign_name'].every((key) => event[key] === undefined || safeCampaignValue(event[key]));
    case 'site.conversion':
      return ['demo_request', 'newsletter_signup', 'wishlist', 'download', 'purchase'].includes(String(event.conversion_type));
    case 'game.session_start':
      return event.entry_point === 'direct_open';
    case 'game.session_end':
      return ['under_1m', '1_5m', '5_15m', '15m_plus'].includes(String(event.duration_bucket));
    case 'game.bootstrap_failed':
      return ['graphics_unavailable', 'initialization_failed'].includes(String(event.failure_kind));
    case 'game.graphics_quality_changed':
      return ['auto', 'low', 'balanced', 'high', 'ultra'].includes(String(event.quality));
    case 'game.graphics_quality_adapted':
      return ['low', 'balanced', 'high', 'ultra'].includes(String(event.quality));
    default:
      return false;
  }
}

export function sanitizeCampaignValue(value: string | null): string | undefined {
  if (!value || value.length > 256 || /[@/?#]/.test(value)) return undefined;
  const cleaned = value.normalize('NFKC').replace(/[^\p{L}\p{N}_.-]/gu, '').slice(0, 64);
  return cleaned.length > 0 ? cleaned : undefined;
}
