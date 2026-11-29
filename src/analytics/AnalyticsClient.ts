import { ANALYTICS_SCHEMA_VERSION, isAnalyticsEvent } from './AnalyticsEvents';
import type { AnalyticsEvent, AnalyticsPayload, LocaleContext } from './AnalyticsEvents';

export interface AnalyticsProvider {
  enable(): void | Promise<void>;
  disable(): void;
  track(payload: AnalyticsPayload): void;
}

export interface AnalyticsClientOptions {
  readonly production: boolean;
  readonly appVersion: string;
  readonly locale: LocaleContext;
  readonly providers?: readonly AnalyticsProvider[];
  readonly newId?: () => string;
  readonly now?: () => Date;
  readonly developmentValidation?: boolean;
  readonly onDevelopmentEvent?: (payload: AnalyticsPayload) => void;
}

const boundedVersion = (value: string): string => /^[a-zA-Z0-9._+-]{1,32}$/.test(value) ? value : 'unknown';

export class AnalyticsClient {
  private readonly providers: readonly AnalyticsProvider[];
  private readonly id: () => string;
  private readonly now: () => Date;
  private readonly appVersion: string;
  private readonly sessionId: string;
  private readonly onceKeys = new Set<string>();
  private enabled = false;

  constructor(private readonly options: AnalyticsClientOptions) {
    this.providers = options.production ? (options.providers ?? []) : [];
    this.id = options.newId ?? (() => crypto.randomUUID());
    this.now = options.now ?? (() => new Date());
    this.appVersion = boundedVersion(options.appVersion);
    this.sessionId = this.id();
  }

  get available(): boolean {
    return this.providers.length > 0;
  }

  setConsent(granted: boolean): void {
    const nextEnabled = this.options.production && granted && this.providers.length > 0;
    if (this.enabled === nextEnabled) return;
    this.enabled = nextEnabled;
    for (const provider of this.providers) {
      try {
        if (nextEnabled) void Promise.resolve(provider.enable()).catch(() => {});
        else provider.disable();
      } catch {
        // Analytics is best-effort and cannot interrupt game or website behavior.
      }
    }
  }

  trackOnce(key: string, event: AnalyticsEvent): boolean {
    if ((!this.enabled && !this.options.developmentValidation) || !key || this.onceKeys.has(key)) return false;
    if (this.onceKeys.size >= 256) this.onceKeys.clear();
    this.onceKeys.add(key);
    return this.track(event);
  }

  track(event: AnalyticsEvent): boolean {
    if ((!this.enabled && !this.options.developmentValidation) || !isAnalyticsEvent(event)) return false;
    const payload = {
      ...event,
      event_id: this.id(),
      session_id: this.sessionId,
      occurred_at: this.now().toISOString(),
      schema_version: ANALYTICS_SCHEMA_VERSION,
      app_version: this.appVersion,
      platform: 'web' as const,
      locale: this.options.locale,
      input_method: 'unknown' as const,
    } as AnalyticsPayload;
    if (this.options.developmentValidation && !this.options.production) {
      try { this.options.onDevelopmentEvent?.(payload); } catch { /* local diagnostics cannot disrupt the game */ }
    }
    if (!this.enabled) return true;
    for (const provider of this.providers) {
      try {
        provider.track(payload);
      } catch {
        // Blocked or broken providers are isolated from the game runtime.
      }
    }
    return true;
  }
}

export function createSessionId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }
}
