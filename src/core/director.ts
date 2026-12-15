import { Group, InstancedMesh, Material, Mesh, Texture } from 'three';
import type { LiveHub } from '../live/hub';
import type { Overlay } from './overlay';
import { IDLE, type SceneDefinition, type SceneInstance } from './scene';
import type { Stage } from './stage';

/** Sahneler arası geçiş, adım ilerletme ve geri alma. Konum adres çubuğunda tutulur. */
export class Director {
  index = -1;
  step = 0;
  current: SceneInstance | null = null;
  private group: Group | null = null;
  private turning = false;
  private queued: (() => void) | null = null;
  private listeners = new Set<() => void>();

  constructor(
    readonly scenes: readonly SceneDefinition[],
    private readonly stage: Stage,
    private readonly overlay: Overlay,
    private readonly live: LiveHub,
    private readonly page: HTMLElement,
  ) {
    live.onChange(() => this.current?.people?.());
  }

  get scene(): SceneDefinition {
    return this.scenes[this.index]!;
  }

  onChange(listener: () => void): void {
    this.listeners.add(listener);
  }

  /** Sayfa yenilenirse kaldığı yerden açılır. */
  start(): void {
    const m = /^#(\d+)\.(\d+)$/.exec(location.hash);
    const index = m ? this.scenes.findIndex((s) => s.no === Number(m[1])) : 0;
    this.mount(Math.max(0, index), m ? Number(m[2]) : 0);
  }

  next(): void {
    if (this.step < this.scene.steps - 1) this.setStep(this.step + 1, true);
    else if (this.index < this.scenes.length - 1) void this.go(this.index + 1, 0);
  }

  prev(): void {
    if (this.step > 0) this.setStep(this.step - 1, true);
    else if (this.index > 0) void this.go(this.index - 1, this.scenes[this.index - 1]!.steps - 1);
  }

  /** Kalan adımlara uğramadan komşu sahnenin başına geçer; süre azaldığında. */
  skip(by: 1 | -1): void {
    const index = this.index + by;
    if (index >= 0 && index < this.scenes.length) void this.go(index);
  }

  /** Sahne değişimi: sınav kitapçığında yaprak çevirmek gibi. */
  async go(index: number, step = 0): Promise<void> {
    if (this.turning) {
      this.queued = () => void this.go(index, step);
      return;
    }
    if (index === this.index) return this.setStep(step, true);
    this.turning = true;
    const forward = index > this.index;
    const turn = (from: string, to: string, easing: string) =>
      this.page.animate([{ translate: from }, { translate: to }], { duration: 420, easing, fill: 'forwards' }).finished;
    await turn(forward ? '110% 0' : '-110% 0', '0 0', 'cubic-bezier(.6,0,.4,1)');
    this.mount(index, step);
    // İlk karede gölgelendiriciler derlenir; takılma yaprağın altında kalsın.
    await new Promise((r) => setTimeout(r, 60));
    await turn('0 0', forward ? '-110% 0' : '110% 0', 'cubic-bezier(.5,0,.2,1)');
    this.turning = false;
    const queued = this.queued;
    this.queued = null;
    queued?.();
  }

  private mount(index: number, step: number): void {
    this.current?.exit?.();
    this.overlay.clear();
    if (this.group) {
      this.stage.scene.remove(this.group);
      dispose(this.group);
    }
    this.index = index;
    this.group = new Group();
    this.stage.scene.add(this.group);
    this.current = this.scene.enter({
      group: this.group,
      rig: this.stage.rig,
      overlay: this.overlay,
      live: this.live,
      next: () => this.next(),
    });
    this.setStep(Math.min(step, this.scene.steps - 1), false);
  }

  private setStep(step: number, animate: boolean): void {
    this.step = step;
    this.live.setActivity(this.scene.activity?.(step) ?? IDLE);
    this.overlay.show(step);
    this.current!.step(step, animate);
    history.replaceState(null, '', `#${this.scene.no}.${step}`);
    this.listeners.forEach((l) => l());
  }
}

function dispose(root: Group): void {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat() as Material[]) {
      for (const v of Object.values(m)) if (v instanceof Texture) v.dispose();
      m.dispose();
    }
    if (o instanceof InstancedMesh) o.dispose();
  });
}
