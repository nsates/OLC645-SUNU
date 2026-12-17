import gsap from 'gsap';
import { Color, Euler, MathUtils, Quaternion, Vector3 } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import { PollPanel } from '../core/poll';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { tex } from '../core/tex';
import { codeFromSheet, combinations, EXAM, factorial, permutations, selections } from '../math/probability';
import { Sheets } from '../props/sheets';
import { Tags } from '../props/tags';
import { CARS, ORDERS, PLACES, tagSpot } from './06-permutasyon';

export const kombinasyon: SceneDefinition = {
  no: 7,
  title: 'Kombinasyon',
  steps: 4,
  activity: (step) => ({ kind: 'poll', id: 'sira', open: step === 0 }),
  enter: (ctx) => new Kombinasyon(ctx),
};

const GROUPS = selections(CARS, PLACES);
const N = permutations(CARS.length, PLACES);
const SAME = factorial(PLACES);
const COUNT = combinations(CARS.length, PLACES);
/** İzlenen grup: aynı üç sorunun altı sıralaması */
const SAMPLE = 0;
const key = (names: readonly string[]): string => names.map((n) => CARS.indexOf(n)).sort().join();
const KEYS = GROUPS.map(key);
const groupOf = (order: readonly string[]): number => KEYS.indexOf(key(order));

const html = `
  <section class="column" data-on="0-1">
    <h2>Sıra önemli mi?</h2>
    <p>5 sorudan 3’ünü doğru yaptın. Hangi üçü olduğunu sayıyoruz.</p>
    <div data-poll></div>
    <p data-on="1">${ORDERS.filter((o) => groupOf(o) === SAMPLE).map((o) => o.join('·')).join(', ')}: altısı da aynı üç soru.</p>
  </section>
  <section class="column" data-on="2">
    <h2>${N} sıralama, ${COUNT} grup</h2>
    <p>Her grup ${tex(`3! = ${SAME}`)} kez sayılmıştı.</p>
    <p class="formula">${tex(`\\frac{${N}}{${SAME}} = ${COUNT}`)}</p>
    <p>Sıra önemli olmadan yapılan her gruba bir <strong>kombinasyon</strong> denir.</p>
    <p class="formula">${tex(`C_r^n = \\frac{n!}{r!\\,(n-r)!}`)}</p>
  </section>
  <section class="column" data-on="3">
    <h2>Hangi 3 soru doğru? ${COUNT} farklı yol</h2>
    <p class="formula">${tex(`C_3^5 = \\frac{5!}{3! \\cdot 2!} = ${COUNT}`)}</p>
    <p>Roma rakamları soru numaraları: tam 3 doğru yapan biri, bu ${COUNT} örüntüden birine sahiptir.</p>
    <p class="hint">Bu ${COUNT}’u birazdan kullanacağız.</p>
  </section>`;

const COLUMNS = 5;
/** Grupların iki sıra hâlinde yeri */
const groupSpot = (g: number): Vector3 =>
  new Vector3(((g % COLUMNS) - (COLUMNS - 1) / 2) * 2.08, g < COLUMNS ? 6.7 : 2.35, 0);

const KEY = [2, 0, 3, 1, 2];

class Kombinasyon implements SceneInstance {
  private readonly tags = new Tags(ORDERS);
  private readonly sheets: Sheets;
  private readonly poll: PollPanel;
  private readonly names: Label[];
  private readonly t = { group: 0, stack: 0, sheets: 0, focus: 0 };
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group, rig } = ctx;
    overlay.mount(html);
    this.poll = new PollPanel(overlay.find('[data-poll]'), 'sira');
    // Her gruba bir kâğıt: gruptaki numaraların soruları doğru, diğerleri yanlış.
    this.sheets = new Sheets(
      GROUPS.map((g) => ({
        key: codeFromSheet(KEY),
        code: codeFromSheet(KEY.map((k, q) => (g.includes(CARS[q]!) ? k : (k + 1 + (q % (EXAM.options - 1))) % EXAM.options))),
      })),
      0.03,
    );
    GROUPS.forEach((_, g) => this.sheets.setGrade(g, 1));
    group.add(this.tags.mesh, this.sheets.mesh);
    this.names = GROUPS.map((g, i) => {
      const l = overlay.label('plain-note', tex(`\\{${g.map((n) => `\\mathrm{${n}}`).join(', ')}\\}`));
      l.at.copy(groupSpot(i)).add(new Vector3(0, -2.0, 0));
      return l;
    });
    rig.to({ from: [0, 5.4, 22.5], look: [0, 4.6, 0], shift: [0.21, 0] }, 0);
  }

  step(step: number, animate: boolean): void {
    this.step_ = step;
    const d = animate ? 1 : 0;
    gsap.killTweensOf(this.t);
    gsap.to(this.t, { focus: step === 0 ? 1 : 0, duration: d * 0.6 });
    gsap.to(this.t, { group: step >= 1 ? 1 : 0, duration: d * 2, ease: 'none', delay: animate && step === 1 ? 1.2 : 0 });
    gsap.to(this.t, { stack: step >= 2 ? 1 : 0, duration: d, ease: 'power2.inOut' });
    gsap.to(this.t, { sheets: step >= 3 ? 1 : 0, duration: d * 1.4, ease: 'none' });
    this.people();
  }

  people(): void {
    this.poll.update(this.ctx.live.people, this.step_ >= 1);
  }

  exit(): void {
    gsap.killTweensOf(this.t);
  }

  private readonly at = new Vector3();
  private readonly turn = new Quaternion();
  private readonly tilt = new Euler();
  private readonly tint = new Color();
  private readonly order = ORDERS.map((o, i) => ORDERS.slice(0, i).filter((p) => groupOf(p) === groupOf(o)).length);

  update(): void {
    const { t } = this;
    ORDERS.forEach((o, i) => {
      const g = groupOf(o);
      const level = this.order[i]!;
      const u = MathUtils.smootherstep(t.group * 1.5 - (g / GROUPS.length) * 0.5, 0, 1);
      const home = tagSpot(i);
      const spot = groupSpot(g);
      // Önce alt alta altı sıralama, sonra üst üste tek deste.
      const spread = (1 - t.stack) * ((SAME - 1) / 2 - level) * 0.6;
      this.at.lerpVectors(home, spot.setY(spot.y + spread), u);
      this.at.z += Math.sin(Math.PI * u) * 2 + level * 0.03 * u;
      this.tilt.set(0, 0, t.stack * (level - 2.5) * 0.05);
      this.turn.setFromEuler(this.tilt);
      const focus = groupOf(o) === SAMPLE;
      const scale = MathUtils.lerp(1, 0.84 + t.stack * 0.3, u) * (focus ? 1 + t.focus * 0.06 : 1);
      this.tags.place(i, this.at, this.turn, scale * (1 - MathUtils.smoothstep(t.sheets, 0, 0.4)));
      this.tint.copy(PALETTE.paper);
      if (!focus) this.tint.lerp(FADED, t.focus * 0.85);
      this.tags.tint(i, this.tint);
    });
    this.tags.commit();

    GROUPS.forEach((_, g) => {
      const u = MathUtils.smootherstep(t.sheets * 1.6 - (g / GROUPS.length) * 0.4, 0.2, 1);
      this.at.copy(groupSpot(g));
      this.at.z += (1 - u) * 2;
      this.tilt.set(Math.PI / 2, (1 - u) * 2.4, 0, 'YXZ');
      this.sheets.place(g, this.at, this.turn.setFromEuler(this.tilt), u * 1.18);
    });
    this.sheets.commit();
    this.names.forEach((l, g) => {
      l.on = t.group > 0.98 && t.sheets === 0;
      l.at.y = groupSpot(g).y - MathUtils.lerp(2.2, 0.9, t.stack);
    });
  }
}

const FADED = PALETTE.paper.clone().lerp(PALETTE.desk, 0.9);
