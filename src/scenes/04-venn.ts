import gsap from 'gsap';
import { Mesh, MeshBasicMaterial, Path, Plane, Quaternion, Shape, ShapeGeometry, Vector3, type Raycaster } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import { PollPanel } from '../core/poll';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { frac, tex } from '../core/tex';
import {
  add,
  complement,
  DIE,
  DIE_ABOVE_FIVE,
  DIE_ABOVE_TWO,
  DIE_ODD,
  intersection,
  pRight,
  probabilityOf,
  pWrong,
  reduce,
  union,
} from '../math/probability';
import { Dice, showing } from '../props/dice';
import { Hoop } from '../props/hoop';
import { InkLines } from '../props/ink';

export const venn: SceneDefinition = {
  no: 4,
  title: 'Birleşim, kesişim, ayrık, tümleyen',
  steps: 6,
  activity: (step) => (step < 2 ? { kind: 'idle' } : { kind: 'poll', id: 'birlesim', open: step === 2 }),
  enter: (ctx) => new Venn(ctx),
};

const A = DIE_ODD;
const B = DIE_ABOVE_TWO;
const C = DIE_ABOVE_FIVE;
const both = intersection(A, B);
const [pA, pB, pC] = [A, B, C].map((e) => probabilityOf(e, DIE)) as [ReturnType<typeof probabilityOf>, ReturnType<typeof probabilityOf>, ReturnType<typeof probabilityOf>];
const pBoth = probabilityOf(both, DIE);
const pUnion = probabilityOf(union(A, B), DIE);
const pDisjoint = add(pA, pC);
const notA = complement(A, DIE);

const list = (s: ReadonlySet<number>): string => `\\{${[...s].sort().join(', ')}\\}`;

const html = `
  <section class="column" data-on="0">
    <h2>Her zar hangi çembere ait?</h2>
    <p>${tex('A')}: tek sayı gelmesi<br />${tex('B')}: 2’den büyük bir sayı gelmesi</p>
    <p class="hint">Zarları çemberlere sürükle.</p>
    <p class="ask">İki çembere birden giren var mı?</p>
  </section>
  <section class="column" data-on="1">
    <h2>Kesişim: hem A hem B</h2>
    <p class="formula">${tex(`A = ${list(A)}`)}</p>
    <p class="formula">${tex(`B = ${list(B)}`)}</p>
    <p class="formula">${tex(`A \\cap B = ${list(both)}`)}</p>
  </section>
  <section class="column" data-on="2-3">
    <h2>Tek sayı <em>veya</em> 2’den büyük</h2>
    <p class="formula">${tex(`P(A) = ${frac(pA)} \\qquad P(B) = ${frac(pB)}`)}</p>
    <div data-poll></div>
    <p class="formula" data-on="3">${tex(`${frac(pA)} + ${frac(pB)} - ${frac(pBoth)} = ${frac(pUnion)}`)}</p>
  </section>
  <section class="column" data-on="4">
    <h2>Ayrık olaylar</h2>
    <p>${tex('A')}: tek sayı gelmesi<br />${tex('B')}: 5’ten büyük bir sayı gelmesi</p>
    <p class="formula">${tex('A \\cap B = \\varnothing')}</p>
    <p>Ortak çıktı yoksa çıkarılacak bir şey de yoktur:</p>
    <p class="formula">${tex(`P(A \\cup B) = ${frac(pA)} + ${frac(pC)} = ${frac(pDisjoint)} = ${frac(reduce(pDisjoint))}`)}</p>
  </section>
  <section class="column" data-on="5">
    <h2>Tümleyen: A’da olmayan her şey</h2>
    <p class="formula">${tex(`A' = ${list(notA)}`)}</p>
    <p class="formula">${tex("P(A') = 1 - P(A)")}</p>
    <p>Sınavda bir soruyu yanlış yapmak, doğru yapmanın tümleyenidir:</p>
    <p class="formula">${tex(`P(\\text{yanlış}) = 1 - ${frac(pRight)} = ${frac(pWrong)}`)}</p>
  </section>`;

const SIZE = 1.05;
const S = { x: 4.9, z: 3.5 };

interface Ring {
  x: number;
  r: number;
}
interface Layout {
  a: Ring;
  b: Ring;
  slots: Record<number, [number, number]>;
}

const OVERLAP: Layout = {
  a: { x: -1.3, r: 2.45 },
  b: { x: 1.3, r: 2.45 },
  slots: { 1: [-2.45, 0], 2: [-4, 2.6], 3: [0, -0.85], 4: [2.45, -0.9], 5: [0, 0.85], 6: [2.45, 0.9] },
};
const DISJOINT: Layout = {
  a: { x: -2.1, r: 2.15 },
  b: { x: 3.1, r: 1.2 },
  slots: { 1: [-3.1, 0.55], 2: [0.75, -2.5], 3: [-2.1, -1.05], 4: [0.75, 2.5], 5: [-1.1, 0.55], 6: [3.1, 0] },
};
const COMPLEMENT: Layout = {
  a: { x: -1.6, r: 2.15 },
  b: { x: 5.5, r: 0 },
  slots: { 1: [-2.6, 0.55], 2: [2.4, -2], 3: [-1.6, -1.05], 4: [3.5, 0], 5: [-0.6, 0.55], 6: [2.4, 2] },
};
const layoutOf = (step: number): Layout => (step <= 3 ? OVERLAP : step === 4 ? DISJOINT : COMPLEMENT);
const waiting = (v: number): [number, number] => [(v - 3.5) * 1.55, S.z + 1.35];

class Venn implements SceneInstance {
  private readonly dice = new Dice(6, true);
  private readonly spots = Array.from({ length: 6 }, (_, i) => new Vector3(waiting(i + 1)[0], SIZE / 2, waiting(i + 1)[1]));
  private readonly turns = Array.from({ length: 6 }, (_, i) => showing(i + 1, (((i * 37) % 10) - 5) * 0.03));
  private readonly placed = new Set<number>();
  private readonly hoopA = new Hoop(PALETTE.graphite);
  private readonly hoopB = new Hoop(PALETTE.graphite);
  private readonly frame: InkLines;
  private readonly lens: Mesh<ShapeGeometry, MeshBasicMaterial>;
  private readonly outside: Mesh<ShapeGeometry, MeshBasicMaterial>;
  private readonly poll: PollPanel;
  private readonly names: Record<'A' | 'B' | 'S', Label>;
  private readonly twice: Label[];
  private readonly scold: Label;
  private scolding: gsap.core.Tween | null = null;
  private readonly t = { ax: OVERLAP.a.x, ar: OVERLAP.a.r, bx: OVERLAP.b.x, br: OVERLAP.b.r, lens: 0, outside: 0, union: 0 };
  private held = -1;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group, rig } = ctx;
    overlay.mount(html);
    const corner = (x: number, z: number): Vector3 => new Vector3(x * S.x, 0.03, z * S.z);
    this.frame = new InkLines(
      [
        [corner(-1, -1), corner(1, -1)],
        [corner(1, -1), corner(1, 1)],
        [corner(1, 1), corner(-1, 1)],
        [corner(-1, 1), corner(-1, -1)],
      ],
      { color: PALETTE.graphite, width: 3 },
    );
    this.lens = flat(lensShape(OVERLAP));
    this.outside = flat(outsideShape(COMPLEMENT.a));
    group.add(this.frame.mesh, this.hoopA.group, this.hoopB.group, this.lens, this.outside, this.dice.mesh);

    this.names = { A: overlay.label('set', tex('A')), B: overlay.label('set', tex('B')), S: overlay.label('set', tex('S')) };
    this.names.S.at.set(-S.x + 0.45, 0, -S.z - 0.45);
    this.names.S.on = true;
    this.twice = [...both].map((v) => {
      const l = overlay.label('note red', '2 kez sayıldı');
      const [x, z] = OVERLAP.slots[v]!;
      l.at.set(x, SIZE + 0.15, z);
      return l;
    });
    this.scold = overlay.label('note');
    this.poll = new PollPanel(overlay.find('[data-poll]'), 'birlesim');
    rig.to({ from: [0, 17.5, 13.5], look: [0, 0, 0.5], shift: [0.215, 0] }, 0);
  }

  step(step: number, animate: boolean): void {
    this.step_ = step;
    this.held = -1;
    const d = animate ? 0.9 : 0;
    const { t } = this;
    const { a, b, slots } = layoutOf(step);
    if (step === 0) this.placed.clear();
    gsap.to(t, {
      ax: a.x,
      ar: a.r,
      bx: b.x,
      br: b.r,
      lens: step === 1 ? 0.32 : 0,
      outside: step === 5 ? 0.22 : 0,
      union: step === 3 ? 0.2 : step === 4 ? 0.14 : 0,
      duration: d,
      ease: 'power3.inOut',
      overwrite: true,
    });
    for (let v = 1; v <= 6; v++) {
      const [x, z] = step === 0 ? waiting(v) : slots[v]!;
      this.send(v, x, z, animate ? 0.75 : 0, animate ? v * 0.06 : 0);
    }
    this.scold.on = false;
    this.people();
  }

  people(): void {
    this.poll.update(this.ctx.live.people, this.step_ >= 3);
  }

  grab(ray: Raycaster): boolean {
    if (this.step_ !== 0) return false;
    const hit = ray.intersectObject(this.dice.mesh)[0]?.instanceId;
    if (hit === undefined) return false;
    this.held = hit;
    gsap.killTweensOf(this.spots[hit]!);
    gsap.to(this.spots[hit]!, { y: SIZE * 1.3, duration: 0.15 });
    this.scold.on = false;
    return true;
  }

  drag(ray: Raycaster): void {
    const p = ray.ray.intersectPlane(DESK, this.point);
    if (!p || this.held < 0) return;
    const spot = this.spots[this.held]!;
    spot.x = p.x;
    spot.z = p.z;
  }

  drop(): void {
    if (this.held < 0) return;
    const v = this.held + 1;
    const spot = this.spots[this.held]!;
    this.held = -1;
    const complaint = this.check(v, spot.x, spot.z);
    if (complaint === null) {
      this.placed.add(v);
      const [x, z] = OVERLAP.slots[v]!;
      this.send(v, x, z, 0.35);
      return;
    }
    this.placed.delete(v);
    if (complaint) this.complain(complaint, spot);
    const [x, z] = waiting(v);
    this.send(v, x, z, 0.6, complaint ? 0.5 : 0);
  }

  hover(ray: Raycaster): boolean {
    return this.step_ === 0 && ray.intersectObject(this.dice.mesh).length > 0;
  }

  update(_dt: number, time: number): void {
    const { t } = this;
    this.frame.grow(1);
    this.hoopA.set(t.ax, 0, t.ar);
    this.hoopB.set(t.bx, 0, t.br);
    this.hoopA.shade(0.05 + t.union, t.union > 0.01 ? PALETTE.red : PALETTE.graphite);
    this.hoopB.shade(0.05 + t.union, t.union > 0.01 ? PALETTE.red : PALETTE.graphite);
    this.lens.material.opacity = t.lens;
    this.outside.material.opacity = t.outside;
    this.names.A.on = true;
    this.names.A.at.set(t.ax - t.ar * 0.8, 0, -t.ar * 0.8 - 0.35);
    this.names.B.on = t.br > 0.9;
    this.names.B.at.set(t.bx + t.br * 0.8, 0, -t.br * 0.8 - 0.35);
    this.twice.forEach((l) => (l.on = this.step_ === 3));
    this.spots.forEach((p, i) => {
      // Sahne 3'te iki kez sayılan zarlar iki kez sıçrar.
      const hop = this.step_ === 3 && both.has(i + 1) ? Math.max(0, Math.sin(time * 4)) * 0.16 : 0;
      this.dice.place(i, this.point.copy(p).setY(p.y + hop), this.turns[i]!, SIZE);
    });
    this.dice.commit();
  }

  exit(): void {
    this.scolding?.kill();
    gsap.killTweensOf([this.t, ...this.spots]);
  }

  private readonly point = new Vector3();

  private send(v: number, x: number, z: number, duration: number, delay = 0): void {
    const spot = this.spots[v - 1]!;
    gsap.killTweensOf(spot);
    if (duration === 0) return void spot.set(x, SIZE / 2, z);
    const far = Math.hypot(spot.x - x, spot.z - z) > 0.3;
    gsap.to(spot, { x, z, duration, delay, ease: 'power2.inOut' });
    gsap
      .timeline({ delay })
      .to(spot, { y: far ? 1.7 : SIZE / 2, duration: duration / 2, ease: 'power2.out' })
      .to(spot, { y: SIZE / 2, duration: duration / 2, ease: 'power2.in' });
  }

  /** null: yeri doğru. Boş metin: çerçevenin dışına bırakıldı. Aksi halde neyin yanlış olduğu. */
  private check(v: number, x: number, z: number): string | null {
    if (Math.abs(x) > S.x || Math.abs(z) > S.z) return '';
    const inA = Math.hypot(x - OVERLAP.a.x, z) < OVERLAP.a.r;
    const inB = Math.hypot(x - OVERLAP.b.x, z) < OVERLAP.b.r;
    if (inA && !A.has(v)) return `${v} tek sayı değil`;
    if (inB && !B.has(v)) return `${v}, 2’den büyük değil`;
    if (!inA && A.has(v)) return `${v} tek sayı, A’da olmalı`;
    if (!inB && B.has(v)) return `${v}, 2’den büyük, B’de olmalı`;
    return null;
  }

  private complain(text: string, at: Vector3): void {
    this.scold.el.textContent = text;
    this.scold.at.set(at.x, SIZE + 0.4, at.z);
    this.scold.on = true;
    this.scolding?.kill();
    this.scolding = gsap.delayedCall(2.2, () => (this.scold.on = false));
  }
}

const DESK = new Plane(new Vector3(0, 1, 0), -SIZE / 2);

function flat(shape: Shape): Mesh<ShapeGeometry, MeshBasicMaterial> {
  const m = new Mesh(
    new ShapeGeometry(shape, 64),
    new MeshBasicMaterial({ color: PALETTE.red, transparent: true, opacity: 0, depthWrite: false }),
  );
  m.quaternion.copy(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2));
  m.position.y = 0.02;
  return m;
}

/** İki çemberin ortak bölgesi. */
function lensShape({ a, b }: Layout): Shape {
  const half = (b.x - a.x) / 2;
  const angle = Math.acos(half / a.r);
  const s = new Shape();
  s.absarc(a.x, 0, a.r, -angle, angle, false);
  s.absarc(b.x, 0, b.r, Math.PI - angle, Math.PI + angle, false);
  return s;
}

/** Çerçevenin, çemberin dışında kalan kısmı. */
function outsideShape(a: Ring): Shape {
  const s = new Shape();
  s.moveTo(-S.x, -S.z);
  s.lineTo(S.x, -S.z);
  s.lineTo(S.x, S.z);
  s.lineTo(-S.x, S.z);
  s.closePath();
  const hole = new Path();
  hole.absarc(a.x, 0, a.r, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return s;
}
