import type { AnalyticsPayload } from './AnalyticsEvents';

/** Local-only event inspector. Instantiate only from a development build with an explicit URL flag. */
export class DevelopmentAnalyticsView {
  private readonly output: HTMLOListElement;
  private readonly panel: HTMLElement;
  private sequence = 0;

  constructor(documentRef: Document) {
    this.panel = documentRef.createElement('aside');
    this.panel.className = 'analytics-debug';
    this.panel.setAttribute('aria-label', 'Local analytics validation view');
    const heading = documentRef.createElement('strong');
    heading.textContent = 'Local analytics validation (not sent)';
    this.output = documentRef.createElement('ol');
    this.panel.append(heading, this.output);
    documentRef.body.append(this.panel);
  }

  record(payload: AnalyticsPayload): void {
    this.sequence += 1;
    const item = this.output.ownerDocument.createElement('li');
    const title = this.output.ownerDocument.createElement('strong');
    title.textContent = `${this.sequence}. ${payload.event_name}`;
    const details = this.output.ownerDocument.createElement('pre');
    details.textContent = JSON.stringify(payload, null, 2);
    item.append(title, details);
    this.output.prepend(item);
    while (this.output.children.length > 100) this.output.lastElementChild?.remove();
  }
}
