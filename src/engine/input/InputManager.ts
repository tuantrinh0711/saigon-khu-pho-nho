export class InputManager {
  private readonly pressedCodes = new Set<string>();
  private readonly justPressedCodes = new Set<string>();

  constructor(private readonly target: Window = window) {
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
    target.addEventListener('blur', this.clear);
  }

  isPressed(code: string): boolean {
    return this.pressedCodes.has(code);
  }

  consumePressed(code: string): boolean {
    if (!this.justPressedCodes.has(code)) return false;
    this.justPressedCodes.delete(code);
    return true;
  }

  dispose(): void {
    this.target.removeEventListener('keydown', this.onKeyDown);
    this.target.removeEventListener('keyup', this.onKeyUp);
    this.target.removeEventListener('blur', this.clear);
    this.clear();
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (isInteractiveElement(event.target)) return;
    if (!event.repeat) {
      this.pressedCodes.add(event.code);
      this.justPressedCodes.add(event.code);
    }
    if (GAMEPLAY_KEYS.has(event.code)) event.preventDefault();
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.pressedCodes.delete(event.code);
  };

  private readonly clear = (): void => {
    this.pressedCodes.clear();
    this.justPressedCodes.clear();
  };
}

const GAMEPLAY_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'KeyE', 'Escape']);

function isInteractiveElement(target: EventTarget | null): boolean {
  if (typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName);
}
