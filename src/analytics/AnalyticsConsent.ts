export type AnalyticsConsentChoice = 'accepted' | 'rejected' | 'unset';

const STORAGE_KEY = 'saigon.analytics.consent.v1';

export interface ConsentStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export class AnalyticsConsent {
  constructor(private readonly storage: ConsentStorage | null) {}

  read(): AnalyticsConsentChoice {
    try {
      const value = this.storage?.getItem(STORAGE_KEY);
      return value === 'accepted' || value === 'rejected' ? value : 'unset';
    } catch {
      return 'unset';
    }
  }

  write(choice: Exclude<AnalyticsConsentChoice, 'unset'>): void {
    try {
      this.storage?.setItem(STORAGE_KEY, choice);
    } catch {
      // A storage failure only means the player may be asked again next visit.
    }
  }
}
