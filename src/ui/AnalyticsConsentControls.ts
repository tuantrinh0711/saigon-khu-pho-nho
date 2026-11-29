import { AnalyticsConsent } from '../analytics/AnalyticsConsent';
import { AnalyticsClient } from '../analytics/AnalyticsClient';
import { text } from '../localization/text';

export class AnalyticsConsentControls {
  constructor(
    private readonly panel: HTMLElement,
    private readonly settingsButton: HTMLButtonElement,
    private readonly analytics: AnalyticsClient,
    private readonly consent: AnalyticsConsent,
    private readonly onGranted: () => void,
  ) {}

  start(): void {
    if (!this.analytics.available) return;
    const accept = this.panel.querySelector<HTMLButtonElement>('[data-analytics-accept]');
    const reject = this.panel.querySelector<HTMLButtonElement>('[data-analytics-reject]');
    if (!accept || !reject) return;

    accept.addEventListener('click', () => this.choose(true));
    reject.addEventListener('click', () => this.choose(false));
    this.settingsButton.addEventListener('click', () => {
      this.panel.hidden = false;
      accept.focus();
    });

    const choice = this.consent.read();
    this.analytics.setConsent(choice === 'accepted');
    if (choice === 'accepted') this.onGranted();
    this.panel.hidden = choice !== 'unset';
    this.settingsButton.hidden = false;
  }

  private choose(granted: boolean): void {
    const nextChoice = granted ? 'accepted' : 'rejected';
    this.consent.write(nextChoice);
    this.analytics.setConsent(granted);
    if (granted) this.onGranted();
    this.panel.hidden = true;
    this.settingsButton.focus();
  }
}

export function localizeAnalyticsControls(root: ParentNode): void {
  for (const [selector, key] of [
    ['[data-l10n="analytics.message"]', 'analytics.message'],
    ['[data-l10n="analytics.accept"]', 'analytics.accept'],
    ['[data-l10n="analytics.reject"]', 'analytics.reject'],
    ['[data-l10n="analytics.settings"]', 'analytics.settings'],
  ] as const) {
    const element = root.querySelector<HTMLElement>(selector);
    if (element) element.textContent = text(key);
  }
}
