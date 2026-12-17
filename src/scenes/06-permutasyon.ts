import gsap from 'gsap';
import { type Group, Quaternion, Vector3, type Raycaster } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { tex } from '../core/tex';
import { arrangements, permutations } from '../math/probability';
import { CAR, car } from '../props/car';
import { InkLines } from '../props/ink';
import { Tags } from '../props/tags';

export const permutasyon: SceneDefinition = {
  no: 6,
  title: 'Permütasyon',
  steps: 5,
  enter: (ctx) => new Permutasyon(ctx),
};

/** Roma rakamları: sahne 7'de bunlar soru numarası olur, A-D şıklarıyla karışmaz. */
export const CARS = ['I', 'II', 'III', 'IV', 'V'];
export const PLACES = 3;
export const ORDERS = arrangements(CARS, PLACES);
const COUNT = permutations(CARS.length, PLACES);

/** Her yerde kaç seçenek kaldı: 5, 4, 3 */
const CHOICES = Array.from({ length: PLACES }, (_, i) => CARS.length - i);
const NAMES = ['İlk', 'İkinci', 'Üçüncü'];

const html = `
  <section class="column" data-on="0">
    <h2>5 otomobil, 3 park yeri</h2>
    <p>Hangi otomobilin hangi yere girdiği önemli.</p>
    <p class="ask">Kaç farklı biçimde park edilebilir?</p>
    <p class="hint">Bir otomobile tıkla, park etsin.</p>
  </section>
  ${NAMES.map((name, i) => {
    const product = CHOICES.map((c, j) => (j <= i ? c : '\\square')).join(' \\cdot ');
    const last = i === PLACES - 1;
    return `<section class="column" data-on="${i + 1}">
      <h2>${name} yer için ${CHOICES[i]} seçenek</h2>
      <p class="formula">${tex(last ? `${product} = ${COUNT}` : product)}</p>
      <p>${last ? 'Çarpma ilkesi her yerde aynı; yalnızca seçenekler birer birer azalıyor.' : `Park eden otomobil artık seçilemez. Geriye ${CHOICES[i]! - 1} otomobil kaldı.`}</p>
    </section>`;
  }).join('')}
  <section class="column" data-on="4">
    <h2>${COUNT} farklı sıralama</h2>
    <p>Elemanların sıralı her düzenine bir <strong>permütasyon</strong> denir.</p>
    <p class="formula">${tex('P_r^n = \\frac{n!}{(n-r)!}')}</p>
    <p class="formula">${tex(`P_3^5 = \\frac{5!}{2!} = ${CHOICES.join(' \\cdot ')} = ${COUNT}`)}</p>
  </section>`;

const BAY = { width: 2.1, length: 3.1, z: -2.1 };
const bayX = (i: number): number => (i - 1) * BAY.width;
const homeX = (i: number): number => (i - 2) * 1.62;
const HOME_Z = 2.9;

/** 60 sıralamanın duvardaki yeri; sahne 7 aynı düzenden başlar. */
const GRID = { columns: 6, w: 1.68, h: 0.86 };
export function tagSpot(i: number): Vector3 {
  const rows = Math.ceil(ORDERS.length / GRID.columns);
  return new Vector3(
    ((i % GRID.columns) - (GRID.columns - 1) / 2) * GRID.w,
    4.7 + ((rows - 1) / 2 - Math.floor(i / GRID.columns)) * GRID.h,
    0,
  );
}

class Permutasyon implements SceneInstance {
  private readonly cars: Group[];
  private readonly poses = CARS.map((_, i) => ({ x: homeX(i), z: HOME_Z, turn: 0, y: 0 }));
  private readonly parked: number[] = [];
  private readonly lines: InkLines;
  private readonly places: Label[];
  private readonly tags = new Tags(ORDERS);
  private readonly t = { tags: 0 };
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group } = ctx;
    overlay.mount(html);
    this.cars = CARS.map((name, i) => {
      const g = car(i, name);
      g.userData.i = i;
      group.add(g);
      return g;
    });
    const back = BAY.z - BAY.length / 2;
    const front = BAY.z + BAY.length / 2;
    const left = bayX(0) - BAY.width / 2;
    this.lines = new InkLines(
      [
        ...Array.from({ length: PLACES + 1 }, (_, i): [Vector3, Vector3] => [
          new Vector3(left + i * BAY.width, 0.01, back),
          new Vector3(left + i * BAY.width, 0.01, front),
        ]),
        [new Vector3(left, 0.01, back), new Vector3(left + PLACES * BAY.width, 0.01, back)],
      ],
      { color: PALETTE.graphite, width: 6 },
    );
    this.places = Array.from({ length: PLACES }, (_, i) => {
      const l = overlay.label('bin', `<span>${i + 1}</span>`);
      l.at.set(bayX(i), 0, BAY.z + BAY.length / 2 - 0.1);
      return l;
    });
    group.add(this.lines.mesh, this.tags.mesh);
  }

  step(step: number, animate: boolean): void {
    this.step_ = step;
    const listing = step === 4;
    this.ctx.rig.to(
      listing
        ? { from: [0, 5.4, 22.5], look: [0, 4.6, 0], shift: [0.21, 0] }
        : { from: [-0.4, 15.2, 12.2], look: [0, 0.2, 0.5], shift: [0.215, 0] },
      animate ? 1.5 : 0,
    );
    const want = Math.min(step, PLACES);
    while (this.parked.length > want) this.parked.pop();
    // Tıklanmadan ilerlenirse sıradaki varsayılan otomobil girer: III, I, V.
    for (const i of [2, 0, 4, 1, 3]) if (this.parked.length < want && !this.parked.includes(i)) this.parked.push(i);
    this.drive(animate, listing);
    gsap.to(this.t, { tags: listing ? 1 : 0, duration: animate ? (listing ? 2 : 0.6) : 0, delay: animate && listing ? 0.5 : 0, ease: 'none', overwrite: true });
  }

  tap(ray: Raycaster): void {
    const i = this.carUnder(ray);
    if (i < 0 || this.step_ >= PLACES || this.parked.includes(i)) return;
    this.parked.push(i);
    this.ctx.next();
  }

  hover(ray: Raycaster): boolean {
    const i = this.carUnder(ray);
    return this.step_ < PLACES && i >= 0 && !this.parked.includes(i);
  }

  exit(): void {
    gsap.killTweensOf([this.t, ...this.poses]);
  }

  private readonly at = new Vector3();

  update(): void {
    this.cars.forEach((c, i) => {
      const p = this.poses[i]!;
      c.position.set(p.x, p.y, p.z);
      c.rotation.y = p.turn;
      c.visible = p.z < 11.5;
    });
    const listing = this.t.tags;
    this.lines.grow(1 - Math.min(1, listing * 4));
    this.places.forEach((l) => (l.on = listing === 0 && this.step_ < 4));
    this.tags.mesh.visible = listing > 0;
    ORDERS.forEach((_, i) => {
      const u = Math.min(1, Math.max(0, listing * 1.8 - (i / ORDERS.length) * 0.8));
      const e = 1 - (1 - u) ** 3;
      this.at.copy(tagSpot(i));
      this.at.z += (1 - e) * 5;
      this.tags.place(i, this.at, UPRIGHT, e);
    });
    this.tags.commit();
  }

  private carUnder(ray: Raycaster): number {
    let o = ray.intersectObjects(this.cars, true)[0]?.object ?? null;
    while (o && o.userData.i === undefined) o = o.parent;
    return (o?.userData.i as number | undefined) ?? -1;
  }

  /** Otomobiller yerlerine sürülür; liste adımında hepsi sahneden çıkar. */
  private drive(animate: boolean, leave: boolean): void {
    this.poses.forEach((p, i) => {
      const slot = this.parked.indexOf(i);
      const goal = leave ? { x: p.x, z: 13 } : slot >= 0 ? { x: bayX(slot), z: BAY.z } : { x: homeX(i), z: HOME_Z };
      gsap.killTweensOf(p);
      if (!animate) return void Object.assign(p, goal, { turn: 0 });
      if (Math.hypot(goal.x - p.x, goal.z - p.z) < 0.01) return;
      const lane = (HOME_Z + BAY.z) / 2 + CAR.length * 0.12;
      if (leave) {
        gsap.to(p, { z: goal.z, duration: 1.1, delay: i * 0.05, ease: 'power2.in' });
        return;
      }
      const heading = Math.atan2(-(goal.x - p.x), Math.abs(goal.z - p.z) * 0.55) * 0.8;
      const reverse = slot < 0 ? -1 : 1;
      gsap
        .timeline()
        .to(p, { z: lane, x: p.x + (goal.x - p.x) * 0.55, duration: 0.55, ease: 'power2.in' }, 0)
        .to(p, { turn: heading * reverse, duration: 0.4, ease: 'power1.inOut' }, 0)
        .to(p, { z: goal.z, x: goal.x, duration: 0.65, ease: 'power2.out' }, 0.55)
        .to(p, { turn: 0, duration: 0.5, ease: 'power1.inOut' }, 0.6);
    });
  }
}

const UPRIGHT = new Quaternion();
