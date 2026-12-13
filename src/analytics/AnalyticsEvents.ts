export const ANALYTICS_SCHEMA_VERSION = 1 as const;

export type LocaleContext = 'en' | 'vi' | 'other';
export type AnalyticsEventName =
  | 'site.page_view'
  | 'site.conversion'
  | 'game.session_start'
  | 'game.session_end'
  | 'game.bootstrap_failed'
  | 'game.graphics_quality_changed'
  | 'game.graphics_quality_adapted'
  | 'game.exploration_started'
  | 'game.notice_read'
  | 'game.exploration_completed'
  | 'game.exploration_failed'
  | 'game.exploration_restarted'
  | 'game.exploration_paused'
  | 'game.exploration_resumed'
  | 'game.onboarding_started'
  | 'game.onboarding_step_completed'
  | 'game.onboarding_completed'
  | 'game.onboarding_skipped';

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
  | (EventBase & { readonly event_name: 'game.graphics_quality_adapted'; readonly quality: 'low' | 'balanced' | 'high' | 'ultra' })
  | (EventBase & { readonly event_name: 'game.exploration_started'; readonly slice_id: 'street_corner_notice' })
  | (EventBase & { readonly event_name: 'game.notice_read'; readonly notice_id: 'community_notice'; readonly interaction_method: 'keyboard' | 'pointer' })
  | (EventBase & { readonly event_name: 'game.exploration_completed'; readonly objective_id: 'read_community_notice' })
  | (EventBase & { readonly event_name: 'game.exploration_failed'; readonly failure_reason: 'road_boundary' })
  | (EventBase & { readonly event_name: 'game.exploration_restarted'; readonly previous_state: 'complete' | 'failed' | 'paused' })
  | (EventBase & { readonly event_name: 'game.exploration_paused' })
  | (EventBase & { readonly event_name: 'game.exploration_resumed' })
  | (EventBase & { readonly event_name: 'game.onboarding_started'; readonly flow_id: 'street_corner_first_walk' })
  | (EventBase & { readonly event_name: 'game.onboarding_step_completed'; readonly flow_id: 'street_corner_first_walk'; readonly step_id: 'first_move' | 'notice_found' })
  | (EventBase & { readonly event_name: 'game.onboarding_completed'; readonly flow_id: 'street_corner_first_walk' })
  | (EventBase & { readonly event_name: 'game.onboarding_skipped'; readonly flow_id: 'street_corner_first_walk'; readonly reason: 'player_choice' });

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

const hasOnlyKeys = (event: Record<string, unknown>, keys: readonly string[]): boolean =>
  Object.keys(event).every((key) => keys.includes(key));

/** Runtime allow-list protects provider payloads even when a caller escapes the TypeScript contract. */
export function isAnalyticsEvent(value: unknown): value is AnalyticsEvent {
  if (!value || typeof value !== 'object') return false;
  const event = value as Record<string, unknown>;
  switch (event.event_name) {
    case 'site.page_view':
      return hasOnlyKeys(event, ['event_name', 'page_type', 'campaign_source', 'campaign_medium', 'campaign_name'])
        && event.page_type === 'game'
        && ['campaign_source', 'campaign_medium', 'campaign_name'].every((key) => event[key] === undefined || safeCampaignValue(event[key]));
    case 'site.conversion':
      return hasOnlyKeys(event, ['event_name', 'conversion_type'])
        && ['demo_request', 'newsletter_signup', 'wishlist', 'download', 'purchase'].includes(String(event.conversion_type));
    case 'game.session_start':
      return hasOnlyKeys(event, ['event_name', 'entry_point']) && event.entry_point === 'direct_open';
    case 'game.session_end':
      return hasOnlyKeys(event, ['event_name', 'duration_bucket'])
        && ['under_1m', '1_5m', '5_15m', '15m_plus'].includes(String(event.duration_bucket));
    case 'game.bootstrap_failed':
      return hasOnlyKeys(event, ['event_name', 'failure_kind'])
        && ['graphics_unavailable', 'initialization_failed'].includes(String(event.failure_kind));
    case 'game.graphics_quality_changed':
      return hasOnlyKeys(event, ['event_name', 'quality'])
        && ['auto', 'low', 'balanced', 'high', 'ultra'].includes(String(event.quality));
    case 'game.graphics_quality_adapted':
      return hasOnlyKeys(event, ['event_name', 'quality'])
        && ['low', 'balanced', 'high', 'ultra'].includes(String(event.quality));
    case 'game.exploration_started':
      return hasOnlyKeys(event, ['event_name', 'slice_id']) && event.slice_id === 'street_corner_notice';
    case 'game.notice_read':
      return hasOnlyKeys(event, ['event_name', 'notice_id', 'interaction_method'])
        && event.notice_id === 'community_notice' && ['keyboard', 'pointer'].includes(String(event.interaction_method));
    case 'game.exploration_completed':
      return hasOnlyKeys(event, ['event_name', 'objective_id']) && event.objective_id === 'read_community_notice';
    case 'game.exploration_failed':
      return hasOnlyKeys(event, ['event_name', 'failure_reason']) && event.failure_reason === 'road_boundary';
    case 'game.exploration_restarted':
      return hasOnlyKeys(event, ['event_name', 'previous_state'])
        && ['complete', 'failed', 'paused'].includes(String(event.previous_state));
    case 'game.exploration_paused':
    case 'game.exploration_resumed':
      return hasOnlyKeys(event, ['event_name']);
    case 'game.onboarding_started':
    case 'game.onboarding_completed':
      return hasOnlyKeys(event, ['event_name', 'flow_id']) && event.flow_id === 'street_corner_first_walk';
    case 'game.onboarding_step_completed':
      return hasOnlyKeys(event, ['event_name', 'flow_id', 'step_id'])
        && event.flow_id === 'street_corner_first_walk' && ['first_move', 'notice_found'].includes(String(event.step_id));
    case 'game.onboarding_skipped':
      return hasOnlyKeys(event, ['event_name', 'flow_id', 'reason'])
        && event.flow_id === 'street_corner_first_walk' && event.reason === 'player_choice';
    default:
      return false;
  }
}

export function sanitizeCampaignValue(value: string | null): string | undefined {
  if (!value || value.length > 256 || /[@/?#]/.test(value)) return undefined;
  const cleaned = value.normalize('NFKC').replace(/[^\p{L}\p{N}_.-]/gu, '').slice(0, 64);
  return cleaned.length > 0 ? cleaned : undefined;
}
