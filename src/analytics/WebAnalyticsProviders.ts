import type { AnalyticsProvider } from './AnalyticsClient';
import type { AnalyticsPayload } from './AnalyticsEvents';

type Gtag = (...args: unknown[]) => void;
type Clarity = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    clarity?: Clarity;
  }
}

export interface ScriptEnvironment {
  readonly window: Window;
  readonly document: Document;
}

function appendScript(environment: ScriptEnvironment, id: string, src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = environment.document.querySelector<HTMLScriptElement>(`script[data-analytics-provider="${id}"]`);
    if (existing?.dataset.loaded === 'true') { resolve(); return; }
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Provider script unavailable.')), { once: true });
      return;
    }
    const script = environment.document.createElement('script');
    script.async = true;
    script.src = src;
    script.dataset.analyticsProvider = id;
    script.addEventListener('load', () => { script.dataset.loaded = 'true'; resolve(); }, { once: true });
    script.addEventListener('error', () => { script.remove(); reject(new Error('Provider script unavailable.')); }, { once: true });
    environment.document.head.append(script);
  });
}

abstract class BufferedScriptProvider implements AnalyticsProvider {
  protected enabled = false;
  protected ready = false;
  protected readonly pending: AnalyticsPayload[] = [];
  private loading = false;
  private loadFailed = false;

  protected constructor(protected readonly environment: ScriptEnvironment) {}
  protected abstract readonly scriptKey: string;
  protected abstract readonly scriptUrl: string;
  protected abstract beforeLoad(): void;
  protected abstract onReady(): void;
  protected abstract send(payload: AnalyticsPayload): void;
  protected abstract consentUpdate(granted: boolean): void;

  enable(): void {
    this.enabled = true;
    if (this.ready) { this.consentUpdate(true); return; }
    if (this.loading || this.loadFailed) return;
    this.loading = true;
    this.beforeLoad();
    this.consentUpdate(true);
    void appendScript(this.environment, this.scriptKey, this.scriptUrl).then(() => {
      this.loading = false;
      if (!this.enabled) return;
      this.ready = true;
      this.onReady();
      const queued = this.pending.splice(0);
      queued.forEach((payload) => this.send(payload));
    }).catch(() => {
      this.loading = false;
      this.loadFailed = true;
      this.pending.length = 0;
    });
  }

  disable(): void {
    this.enabled = false;
    this.pending.length = 0;
    try { this.consentUpdate(false); } catch { /* provider failure is isolated */ }
  }

  track(payload: AnalyticsPayload): void {
    if (!this.enabled) return;
    if (this.ready) {
      try { this.send(payload); } catch { /* provider failure is isolated */ }
      return;
    }
    if (!this.loadFailed && this.pending.length < 32) this.pending.push(payload);
  }
}

export class GoogleAnalyticsProvider extends BufferedScriptProvider {
  protected readonly scriptKey = 'google-analytics';
  protected readonly scriptUrl: string;

  constructor(private readonly measurementId: string, environment: ScriptEnvironment) {
    super(environment);
    this.scriptUrl = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  }

  protected beforeLoad(): void {
    const { window } = this.environment;
    window.dataLayer ??= [];
    window.gtag ??= (...args: unknown[]) => { window.dataLayer?.push(args); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', this.measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  }

  protected onReady(): void { this.consentUpdate(true); }

  protected consentUpdate(granted: boolean): void {
    this.environment.window.gtag?.('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    });
  }

  protected send(payload: AnalyticsPayload): void {
    const { event_name: eventName, ...parameters } = payload;
    this.environment.window.gtag?.('event', eventName, parameters);
  }
}

export class ClarityAnalyticsProvider extends BufferedScriptProvider {
  protected readonly scriptKey = 'microsoft-clarity';
  protected readonly scriptUrl: string;

  constructor(projectId: string, environment: ScriptEnvironment) {
    super(environment);
    this.scriptUrl = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`;
  }

  protected beforeLoad(): void {
    const { window } = this.environment;
    window.clarity ??= (...args: unknown[]) => {
      (window.clarity as Clarity & { q?: unknown[][] }).q ??= [];
      (window.clarity as Clarity & { q?: unknown[][] }).q?.push(args);
    };
    this.consentUpdate(false);
  }

  protected onReady(): void { this.consentUpdate(true); }

  protected consentUpdate(granted: boolean): void {
    this.environment.window.clarity?.('consentv2', {
      analytics_Storage: granted ? 'granted' : 'denied',
      ad_Storage: 'denied',
    });
  }

  protected send(payload: AnalyticsPayload): void {
    this.environment.window.clarity?.('event', payload.event_name);
  }
}

export interface WebAnalyticsConfig {
  readonly googleMeasurementId?: string;
  readonly clarityProjectId?: string;
  readonly clarityTargetAgeEligible: boolean;
  readonly production: boolean;
  readonly environment?: ScriptEnvironment;
}

export function createWebAnalyticsProviders(config: WebAnalyticsConfig): readonly AnalyticsProvider[] {
  if (!config.production || !config.environment) return [];
  const providers: AnalyticsProvider[] = [];
  if (config.googleMeasurementId && /^G-[A-Z0-9]+$/i.test(config.googleMeasurementId)) {
    providers.push(new GoogleAnalyticsProvider(config.googleMeasurementId, config.environment));
  }
  if (config.clarityProjectId && config.clarityTargetAgeEligible && /^[a-z0-9]{5,20}$/i.test(config.clarityProjectId)) {
    providers.push(new ClarityAnalyticsProvider(config.clarityProjectId, config.environment));
  }
  return providers;
}
