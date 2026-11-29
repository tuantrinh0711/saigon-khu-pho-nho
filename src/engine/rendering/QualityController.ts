import type { WebGLRenderer } from 'three';
import { QUALITY_PROFILES, QUALITY_TIER_ORDER, isQualityChoice } from './QualityProfiles';
import type { QualityChoice, QualityProfile, QualityTier } from './QualityProfiles';

const STORAGE_KEY = 'three-game.quality-choice';
const SAMPLE_WINDOW_MS = 2_000;
const DOWNGRADE_WINDOWS = 3;
const UPGRADE_WINDOWS = 8;

export class QualityController {
  private choice: QualityChoice;
  private tier: QualityTier;
  private sampleStartedAt = 0;
  private previousFrameAt = 0;
  private sampleTotalMs = 0;
  private sampleCount = 0;
  private slowWindows = 0;
  private headroomWindows = 0;

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly onProfileChanged: (profile: QualityProfile, automatic: boolean) => void,
    private readonly canChangeAutomatically: () => boolean = () => true,
  ) {
    this.choice = this.readChoice();
    this.tier = this.choice === 'auto' ? this.chooseInitialTier() : this.choice;
    this.apply();
  }

  getChoice(): QualityChoice {
    return this.choice;
  }

  getProfile(): QualityProfile {
    return QUALITY_PROFILES[this.tier];
  }

  setChoice(choice: QualityChoice): void {
    this.choice = choice;
    this.writeChoice(choice);
    this.slowWindows = 0;
    this.headroomWindows = 0;
    if (choice !== 'auto') this.setTier(choice, false);
  }

  update(deltaSeconds: number, elapsedMilliseconds: number): void {
    if (this.choice !== 'auto' || deltaSeconds <= 0) return;
    if (this.previousFrameAt > 0 && elapsedMilliseconds - this.previousFrameAt > 250) {
      this.sampleStartedAt = elapsedMilliseconds;
      this.sampleTotalMs = 0;
      this.sampleCount = 0;
      this.slowWindows = 0;
      this.headroomWindows = 0;
    }
    this.previousFrameAt = elapsedMilliseconds;
    if (this.sampleStartedAt === 0) this.sampleStartedAt = elapsedMilliseconds;
    this.sampleTotalMs += deltaSeconds * 1000;
    this.sampleCount += 1;
    if (elapsedMilliseconds - this.sampleStartedAt < SAMPLE_WINDOW_MS || this.sampleCount < 10) return;

    const averageFrameMs = this.sampleTotalMs / this.sampleCount;
    const targetFrameMs = 1000 / this.getProfile().targetFps;
    this.sampleStartedAt = elapsedMilliseconds;
    this.sampleTotalMs = 0;
    this.sampleCount = 0;

    if (averageFrameMs > targetFrameMs * 1.2) {
      this.slowWindows += 1;
      this.headroomWindows = 0;
      if (this.slowWindows >= DOWNGRADE_WINDOWS && this.canChangeAutomatically()) {
        this.step(-1);
        this.slowWindows = 0;
      }
      return;
    }

    if (averageFrameMs < targetFrameMs * 0.72) {
      this.headroomWindows += 1;
      this.slowWindows = 0;
      if (this.headroomWindows >= UPGRADE_WINDOWS && this.canChangeAutomatically()) {
        this.step(1);
        this.headroomWindows = 0;
      }
      return;
    }

    this.slowWindows = 0;
    this.headroomWindows = 0;
  }

  private chooseInitialTier(): QualityTier {
    const capabilities = this.renderer.capabilities;
    const pixelLoad = window.innerWidth * window.innerHeight * Math.pow(window.devicePixelRatio || 1, 2);
    if (capabilities.maxTextureSize < 4096 || capabilities.maxTextures < 8 || pixelLoad > 5_500_000) return 'low';
    if (capabilities.maxTextureSize >= 16_384 && capabilities.maxTextures >= 16 && pixelLoad < 2_500_000) return 'high';
    return 'balanced';
  }

  private step(direction: -1 | 1): void {
    const index = QUALITY_TIER_ORDER.indexOf(this.tier);
    const nextIndex = Math.max(0, Math.min(QUALITY_TIER_ORDER.length - 1, index + direction));
    const nextTier = QUALITY_TIER_ORDER[nextIndex];
    if (nextTier && nextTier !== this.tier) this.setTier(nextTier, true);
  }

  private setTier(tier: QualityTier, automatic: boolean): void {
    if (tier === this.tier) return;
    this.tier = tier;
    this.apply();
    this.onProfileChanged(this.getProfile(), automatic);
  }

  private apply(): void {
    const profile = this.getProfile();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap) * profile.renderScale);
  }

  private readChoice(): QualityChoice {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return isQualityChoice(stored) ? stored : 'auto';
    } catch {
      return 'auto';
    }
  }

  private writeChoice(choice: QualityChoice): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Keep the setting for this session when browser storage is unavailable.
    }
  }
}
