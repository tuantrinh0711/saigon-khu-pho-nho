import { GameApp } from './game/GameApp';
import { initializeLocale, text } from './localization/text';
import { AnalyticsClient, createSessionId } from './analytics/AnalyticsClient';
import { AnalyticsConsent } from './analytics/AnalyticsConsent';
import { DevelopmentAnalyticsView } from './analytics/DevelopmentAnalyticsView';
import { sanitizeCampaignValue } from './analytics/AnalyticsEvents';
import { createWebAnalyticsProviders } from './analytics/WebAnalyticsProviders';
import { GameStatus } from './ui/GameStatus';
import { AnalyticsConsentControls, localizeAnalyticsControls } from './ui/AnalyticsConsentControls';
import { isQualityChoice, QUALITY_TIER_ORDER } from './engine/rendering/QualityProfiles';
import type { QualityTier } from './engine/rendering/QualityProfiles';

const host = document.querySelector<HTMLElement>('#game-canvas');
const statusElement = document.querySelector<HTMLElement>('#game-status');
const qualitySelect = document.querySelector<HTMLSelectElement>('#quality-setting');
const consentPanel = document.querySelector<HTMLElement>('#analytics-consent');
const consentSettings = document.querySelector<HTMLButtonElement>('#analytics-settings');

if (!host || !statusElement || !qualitySelect) {
  throw new Error('Required game bootstrap elements are missing.');
}

const status = new GameStatus(statusElement);
initializeLocale(safeLocalStorage(), navigator.language);
document.documentElement.lang = 'en';
document.documentElement.dir = 'ltr';
localizeAnalyticsControls(document);

const analyticsProviders = createWebAnalyticsProviders({
  production: import.meta.env.PROD,
  googleMeasurementId: import.meta.env.VITE_ANALYTICS_GOOGLE_ID,
  clarityProjectId: import.meta.env.VITE_ANALYTICS_CLARITY_ID,
  clarityTargetAgeEligible: import.meta.env.VITE_CLARITY_TARGET_AGE_ELIGIBLE === 'true',
  environment: { window, document },
});
const analyticsDebug = import.meta.env.DEV && new URLSearchParams(window.location.search).get('analytics-debug') === '1'
  ? new DevelopmentAnalyticsView(document)
  : undefined;
const analytics = new AnalyticsClient({
  production: import.meta.env.PROD,
  appVersion: import.meta.env.VITE_GAME_VERSION || '0.1.0',
  locale: analyticsLocale(navigator.language),
  providers: analyticsProviders,
  newId: createSessionId,
  developmentValidation: Boolean(analyticsDebug),
  onDevelopmentEvent: (payload) => analyticsDebug?.record(payload),
});
const analyticsConsent = new AnalyticsConsent(safeLocalStorage());
const recordInitialJourney = (): void => {
  const campaign = readCampaignContext();
  analytics.trackOnce('website-entry', {
    event_name: 'site.page_view',
    page_type: 'game',
    ...(campaign.source ? { campaign_source: campaign.source } : {}),
    ...(campaign.medium ? { campaign_medium: campaign.medium } : {}),
    ...(campaign.name ? { campaign_name: campaign.name } : {}),
  });
  analytics.trackOnce('game-session-start', { event_name: 'game.session_start', entry_point: 'direct_open' });
};

if (consentPanel && consentSettings) {
  new AnalyticsConsentControls(consentPanel, consentSettings, analytics, analyticsConsent, recordInitialJourney).start();
}

const sessionStartedAt = performance.now();
window.addEventListener('pagehide', () => {
  const duration = Math.max(0, performance.now() - sessionStartedAt);
  analytics.trackOnce('game-session-end', {
    event_name: 'game.session_end',
    duration_bucket: duration < 60_000 ? 'under_1m' : duration < 300_000 ? '1_5m' : duration < 900_000 ? '5_15m' : '15m_plus',
  });
}, { once: true });

for (const [selector, key] of [
  ['[data-l10n="quality.label"]', 'quality.label'],
  ['[data-l10n="quality.help"]', 'quality.help'],
  ['option[value="auto"]', 'quality.auto'],
  ['option[value="low"]', 'quality.low'],
  ['option[value="balanced"]', 'quality.balanced'],
  ['option[value="high"]', 'quality.high'],
  ['option[value="ultra"]', 'quality.ultra'],
] as const) {
  const element = document.querySelector<HTMLElement>(selector);
  if (element) element.textContent = text(key);
}

try {
  let previousTier: QualityTier = 'balanced';
  const game = new GameApp(host, (profile, automatic) => {
    if (!automatic) return;
    analytics.track({ event_name: 'game.graphics_quality_adapted', quality: profile.tier });
    const previousRank = QUALITY_TIER_ORDER.indexOf(previousTier);
    const nextRank = QUALITY_TIER_ORDER.indexOf(profile.tier);
    status.show(nextRank < previousRank ? 'quality.adjusted.down' : 'quality.adjusted.up');
    previousTier = profile.tier;
  });
  previousTier = game.getQualityProfile().tier;
  qualitySelect.value = game.getQualityChoice();
  qualitySelect.addEventListener('change', () => {
    if (!isQualityChoice(qualitySelect.value)) return;
    game.setQualityChoice(qualitySelect.value);
    analytics.track({ event_name: 'game.graphics_quality_changed', quality: qualitySelect.value });
    status.show('quality.saved');
  });
  game.start();
  status.show('game.ready');
  window.addEventListener('pagehide', () => game.dispose(), { once: true });
} catch (error) {
  console.error('Game bootstrap failed.', error);
  analytics.track({ event_name: 'game.bootstrap_failed', failure_kind: 'initialization_failed' });
  status.show('game.startError');
}

function safeLocalStorage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

function analyticsLocale(browserLocale: string): 'en' | 'vi' | 'other' {
  const language = browserLocale.toLowerCase().split('-')[0];
  return language === 'en' || language === 'vi' ? language : 'other';
}

function readCampaignContext(): { source?: string; medium?: string; name?: string } {
  const query = new URLSearchParams(window.location.search);
  const source = sanitizeCampaignValue(query.get('utm_source'));
  const medium = sanitizeCampaignValue(query.get('utm_medium'));
  const name = sanitizeCampaignValue(query.get('utm_campaign'));
  return {
    ...(source ? { source } : {}),
    ...(medium ? { medium } : {}),
    ...(name ? { name } : {}),
  };
}
