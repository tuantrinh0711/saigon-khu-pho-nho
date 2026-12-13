import type { ExplorationState, InteractionMethod } from '../game/systems/StreetExploration';
import { text } from '../localization/text';
import type { TextKey } from '../localization/text';

export interface ExploreHUDActions {
  readonly onBeginOnboarding: (skipGuidance: boolean) => void;
  readonly onInteract: (method: InteractionMethod) => void;
  readonly onPause: () => void;
  readonly onResume: () => void;
  readonly onRestart: () => void;
}

/** DOM presentation for the first-playable exploration slice. */
export class ExploreHUD {
  private readonly prompt: HTMLButtonElement;
  private readonly pauseButton: HTMLButtonElement;
  private readonly panel: HTMLElement;
  private readonly title: HTMLElement;
  private readonly copy: HTMLElement;
  private readonly primary: HTMLButtonElement;
  private readonly secondary: HTMLButtonElement;
  private readonly controls: HTMLElement;
  private readonly gameView: HTMLElement;
  private actions: ExploreHUDActions | null = null;
  private noticeAvailable = false;

  constructor(private readonly root: ParentNode) {
    this.prompt = requireElement(root, '#notice-interact');
    this.pauseButton = requireElement(root, '#pause-game');
    this.panel = requireElement(root, '#slice-panel');
    this.title = requireElement(root, '#slice-panel-title');
    this.copy = requireElement(root, '#slice-panel-copy');
    this.primary = requireElement(root, '#slice-primary');
    this.secondary = requireElement(root, '#slice-secondary');
    this.controls = requireElement(root, '#slice-controls');
    this.gameView = requireElement(root, '#game-canvas');

    this.prompt.addEventListener('click', (event) => this.actions?.onInteract(event.detail === 0 ? 'keyboard' : 'pointer'));
    this.prompt.addEventListener('keydown', (event) => {
      if (event.key.toLowerCase() === 'e') {
        event.preventDefault();
        this.actions?.onInteract('keyboard');
      }
      if (event.key === 'Escape') { event.preventDefault(); this.actions?.onPause(); }
    });
    this.pauseButton.addEventListener('click', () => this.actions?.onPause());
    this.pauseButton.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { event.preventDefault(); this.actions?.onPause(); }
    });
    this.primary.addEventListener('click', () => {
      if (this.primary.dataset.action === 'resume') this.actions?.onResume();
      else if (this.primary.dataset.action === 'restart') this.actions?.onRestart();
      else if (this.primary.dataset.action === 'begin-onboarding') this.actions?.onBeginOnboarding(false);
    });
    this.secondary.addEventListener('click', () => {
      if (this.secondary.dataset.action === 'skip-onboarding') this.actions?.onBeginOnboarding(true);
      else this.actions?.onRestart();
    });
    this.panel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.panel.dataset.state === 'paused') {
        event.preventDefault();
        this.actions?.onResume();
      }
    });
    localizeStaticLabels(root);
  }

  bind(actions: ExploreHUDActions): void { this.actions = actions; }

  setNoticeAvailable(available: boolean): void {
    this.noticeAvailable = available;
    this.prompt.hidden = !available;
    if (available) this.controls.textContent = text('slice.tutorial.readNotice');
  }

  setTutorialStep(step: 'move' | 'find_notice' | 'skipped'): void {
    const key = step === 'move' ? 'slice.tutorial.move' : step === 'find_notice' ? 'slice.tutorial.findNotice' : 'slice.controls';
    this.controls.textContent = text(key);
  }

  setState(state: ExplorationState): void {
    const previous = this.panel.dataset.state;
    this.panel.dataset.state = state;
    this.panel.hidden = state === 'playing';
    this.panel.setAttribute('aria-modal', state === 'playing' ? 'false' : 'true');
    this.pauseButton.hidden = state !== 'playing';
    if (state === 'playing') {
      this.prompt.hidden = !this.noticeAvailable;
      this.primary.blur();
      if (previous && previous !== 'playing') this.gameView.focus({ preventScroll: true });
      return;
    }
    this.prompt.hidden = true;
    if (state === 'onboarding') {
      this.setPanel('slice.onboarding.title', 'slice.onboarding.copy', 'slice.onboarding.begin', 'begin-onboarding', 'slice.onboarding.skip', true);
      this.secondary.dataset.action = 'skip-onboarding';
      this.primary.focus({ preventScroll: true });
    } else if (state === 'paused') {
      this.secondary.dataset.action = 'restart';
      this.setPanel('slice.paused.title', 'slice.paused.copy', 'slice.resume', 'resume', 'slice.restart', true);
    } else if (state === 'complete') {
      this.secondary.dataset.action = 'restart';
      this.setPanel('slice.complete.title', 'slice.complete.copy', 'slice.exploreAgain', 'restart', undefined, false);
    } else {
      this.secondary.dataset.action = 'restart';
      this.setPanel('slice.failed.title', 'slice.failed.copy', 'slice.tryAgain', 'restart', undefined, false);
    }
    this.primary.focus({ preventScroll: true });
  }

  private setPanel(titleKey: TextKey, copyKey: TextKey, primaryKey: TextKey, action: 'resume' | 'restart' | 'begin-onboarding', secondaryKey: TextKey | undefined, showSecondary: boolean): void {
    this.title.textContent = text(titleKey);
    this.copy.textContent = text(copyKey);
    this.primary.textContent = text(primaryKey);
    this.primary.dataset.action = action;
    this.secondary.hidden = !showSecondary;
    this.secondary.textContent = showSecondary && secondaryKey ? text(secondaryKey) : '';
  }
}

function requireElement<T extends HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`The exploration interface is missing ${selector}.`);
  return element;
}

function localizeStaticLabels(root: ParentNode): void {
  for (const [selector, key] of [
    ['#slice-title', 'slice.title'],
    ['#slice-panel-eyebrow', 'slice.panelEyebrow'],
    ['#slice-objective', 'slice.objective'],
    ['#slice-controls', 'slice.controls'],
    ['#pause-game', 'slice.pause'],
    ['#notice-interact', 'slice.readNotice'],
  ] as const) {
    const element = root.querySelector<HTMLElement>(selector);
    if (element) element.textContent = text(key);
  }
}
