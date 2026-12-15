import { Vector3, type Camera } from 'three';

/** "0-2,5" → o adımda görünür mü? */
function covers(range: string, step: number): boolean {
  return range.split(',').some((part) => {
    const [a, b] = part.split('-');
    const from = Number(a);
    const to = b === undefined ? from : b === '' ? Infinity : Number(b);
    return step >= from && step <= to;
  });
}

export interface Label {
  readonly el: HTMLElement;
  readonly at: Vector3;
  on: boolean;
  remove(): void;
}

/**
 * Sahnenin yazıları. Her parça `data-on="1-3"` ile hangi adımlarda görüneceğini söyler;
 * böylece geri gitmek ya da atlamak ayrıca kod istemez.
 */
export class Overlay {
  private labels = new Set<Label>();
  private readonly v = new Vector3();

  constructor(
    private readonly text: HTMLElement,
    private readonly pins: HTMLElement,
  ) {}

  mount(html: string): void {
    this.text.innerHTML = html;
  }

  show(step: number): void {
    for (const el of this.text.querySelectorAll<HTMLElement>('[data-on]')) {
      const on = covers(el.dataset.on!, step);
      el.classList.toggle('on', on);
      el.inert = !on;
    }
  }

  find<T extends HTMLElement = HTMLElement>(selector: string): T {
    const el = this.text.querySelector<T>(selector);
    if (!el) throw new Error(`Yazı katmanında yok: ${selector}`);
    return el;
  }

  /** Üç boyutlu bir noktaya bağlı etiket. */
  label(className: string, html = ''): Label {
    const el = document.createElement('div');
    el.className = `pin ${className}`;
    el.innerHTML = html;
    this.pins.append(el);
    const label: Label = {
      el,
      at: new Vector3(),
      on: false,
      remove: () => {
        el.remove();
        this.labels.delete(label);
      },
    };
    this.labels.add(label);
    return label;
  }

  clear(): void {
    this.text.replaceChildren();
    for (const l of [...this.labels]) l.remove();
  }

  update(camera: Camera): void {
    const { clientWidth: w, clientHeight: h } = this.pins;
    for (const l of this.labels) {
      this.v.copy(l.at).project(camera);
      const visible = l.on && this.v.z < 1;
      l.el.classList.toggle('on', visible);
      if (visible) {
        l.el.style.translate = `${((this.v.x + 1) / 2) * w}px ${((1 - this.v.y) / 2) * h}px`;
      }
    }
  }
}
