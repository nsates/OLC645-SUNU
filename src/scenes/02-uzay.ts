import gsap from 'gsap';
import { BoxGeometry, CircleGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Vector3, type Raycaster } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { tex } from '../core/tex';
import { EXAM } from '../math/probability';
import { font, grain, printed } from '../props/canvas';
import { Hoop } from '../props/hoop';
import { pencil } from '../props/pencil';
import { Scribbles } from '../props/scribbles';

export const uzay: SceneDefinition = {
  no: 2,
  title: 'Deney, çıktı, örnek uzay, olay',
  steps: 4,
  enter: (ctx) => new Uzay(ctx),
};

const LETTERS = ['A', 'B', 'C', 'D'].slice(0, EXAM.options);
/** Örnekteki doğru cevap */
const RIGHT = 2;
const R = 0.78;
const THICK = 0.16;
const MAX_SHOWN = 8;

const setOf = (items: readonly string[]): string => (items.length ? `\\{${items.map((x) => `\\text{${x}}`).join(', ')}\\}` : '\\varnothing');

const html = `
  <section class="column" data-on="0">
    <h2>Bir soruyu şansla işaretlemek bir deneydir</h2>
    <p>Gözlem veya ölçme sonucu elde etme sürecine <strong>deney</strong>, deneyin sonucuna <strong>çıktı</strong> denir.</p>
    <p>Çıktılar:</p>
    <div class="outcomes"></div>
    <p class="hint">Kâğıda tıkla, deney tekrarlansın.</p>
  </section>
  <section class="column" data-on="1">
    <h2>Örnek uzay</h2>
    <p>Bir deneydeki tüm muhtemel olayların kümesine <strong>örnek uzay</strong>, her elemanına <strong>örnek nokta</strong> denir.</p>
    <p class="formula">${tex(`S = ${setOf(LETTERS)}`)}</p>
    <p class="formula">${tex(`n(S) = ${LETTERS.length}`)}</p>
  </section>
  <section class="column" data-on="2-3">
    <h2 data-kind></h2>
    <p data-definition></p>
    <p class="formula" data-set></p>
    <p data-meaning></p>
    <p class="hint">Harflere tıkla, olayı değiştir.</p>
  </section>`;

class Uzay implements SceneInstance {
  private readonly strip = new Group();
  private readonly pen = pencil();
  private readonly chips: Group[] = [];
  private readonly marks = new Scribbles(LETTERS.length, R);
  private readonly space = new Hoop(PALETTE.graphite);
  private readonly event = new Hoop(PALETTE.red, 0.14);
  private readonly names: { S: Label; E: Label };
  private readonly chosen = new Set<number>();
  private readonly outcomes: number[] = [];
  private readonly ink = LETTERS.map(() => 0);
  /** Çemberlerin yarıçapı ve E'nin yeri */
  private readonly t = { space: 0, event: 0, eventX: 0, strip: 0 };
  private writing: gsap.core.Timeline | null = null;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    ctx.overlay.mount(html);
    this.strip.add(questionStrip());
    LETTERS.forEach((letter, i) => {
      const chip = makeChip(letter);
      chip.position.copy(onStrip(i));
      chip.userData.i = i;
      this.chips.push(chip);
    });
    this.pen.scale.setScalar(1.15);
    this.pen.rotation.set(-0.5, 0, -0.7);
    this.pen.position.set(3.4, 1.2, 1.2);
    this.event.shade(0.12);
    ctx.group.add(this.strip, ...this.chips, this.marks.mesh, this.pen, this.space.group, this.event.group);
    this.names = {
      S: ctx.overlay.label('set', tex('S')),
      E: ctx.overlay.label('set red', tex('E')),
    };
    ctx.rig.to({ from: [0, 16, 12.5], look: [0, 0, 0.3], shift: [0.215, 0] }, 0);
  }

  step(step: number, animate: boolean): void {
    this.step_ = step;
    if (step === 2) this.choose([RIGHT]);
    if (step === 3) this.choose(LETTERS.map((_, i) => i).filter((i) => i !== RIGHT));
    if (step <= 1) this.chosen.clear();
    this.settle(animate);
    this.writing?.kill();
    if (step === 0) {
      if (animate) gsap.delayedCall(1.1, this.experiment);
      else gsap.delayedCall(0.7, this.experiment);
    } else {
      gsap.killTweensOf(this.experiment);
      this.ink.forEach((_, i) => gsap.to(this.ink, { [i]: 0, duration: animate ? 0.3 : 0, overwrite: 'auto' }));
      gsap.to(this.pen.position, { x: 9, y: 5, z: -12, duration: animate ? 0.9 : 0, ease: 'power2.in', overwrite: true });
    }
  }

  tap(ray: Raycaster): void {
    if (this.step_ === 0) {
      if (ray.intersectObjects([this.strip, ...this.chips], true).length) this.experiment();
      return;
    }
    const i = this.chipUnder(ray);
    if (this.step_ < 2 || i < 0) return;
    if (!this.chosen.delete(i)) this.chosen.add(i);
    this.settle(true);
  }

  hover(ray: Raycaster): boolean {
    if (this.step_ === 0) return ray.intersectObjects([this.strip, ...this.chips], true).length > 0;
    return this.step_ >= 2 && this.chipUnder(ray) >= 0;
  }

  update(): void {
    const { t } = this;
    this.strip.position.z = -t.strip * 16;
    this.space.set(0, 0, t.space * 4.9, t.space * 3.5);
    this.event.set(t.eventX, 0, t.event);
    this.names.S.on = t.space > 0.9;
    this.names.S.at.set(-4.1, 0, -2.9);
    this.names.E.on = t.event > 0.9 && this.chosen.size > 0;
    this.names.E.at.set(t.eventX - t.event * 0.78, 0, -t.event * 0.78 - 0.45);
    this.chips.forEach((c, i) => {
      this.marks.place(i, v.set(c.position.x, c.position.y + THICK / 2 + 0.02, c.position.z));
      this.marks.fill(i, this.ink[i]!);
    });
  }

  exit(): void {
    this.writing?.kill();
    gsap.killTweensOf([this.experiment, this.t, this.ink, this.pen.position, ...this.chips.map((c) => c.position)]);
  }

  private chipUnder(ray: Raycaster): number {
    const hit = ray.intersectObjects(this.chips, true)[0]?.object;
    return hit ? this.chips.findIndex((c) => c === hit.parent) : -1;
  }

  private choose(items: number[]): void {
    this.chosen.clear();
    items.forEach((i) => this.chosen.add(i));
  }

  /* ---------- Deneyin tekrarı ---------- */

  private experiment = (): void => {
    if (this.writing?.isActive()) return;
    const next = Math.floor(Math.random() * LETTERS.length);
    const at = onStrip(next);
    const p = this.pen.position;
    this.writing = gsap
      .timeline()
      .to(this.ink, { ...Object.fromEntries(this.ink.map((_, i) => [i, 0])), duration: 0.15 }, 0)
      .to(p, { x: at.x, z: at.z, duration: 0.35, ease: 'power2.inOut' }, 0)
      .to(p, { y: 0.9, duration: 0.17, ease: 'power2.out' }, 0)
      .to(p, { y: 0.16, duration: 0.17, ease: 'power2.in' }, 0.18)
      .to(p, { x: at.x + 0.35, duration: 0.07, yoyo: true, repeat: 5 }, 0.36)
      .to(this.ink, { [next]: 1, duration: 0.42, ease: 'none' }, 0.36)
      .add(() => {
        this.outcomes.push(next);
        this.ctx.overlay.find('.outcomes').innerHTML = this.outcomes
          .slice(-MAX_SHOWN)
          .map((o) => `<span>${LETTERS[o]}</span>`)
          .join('');
      })
      .to(p, { y: 0.8, x: at.x + 0.6, duration: 0.25 });
  };

  /* ---------- Örnek uzay ve olay ---------- */

  private settle(animate: boolean): void {
    const { step_, chosen, t } = this;
    const d = animate ? 0.8 : 0;
    const inside = [...chosen].sort();
    const outside = LETTERS.map((_, i) => i).filter((i) => !chosen.has(i));
    const radius = [0, 1.15, 1.95, 2.1, 2.3][inside.length]!;
    const eventX = inside.length === LETTERS.length ? 0 : -1.75;
    gsap.to(t, {
      strip: step_ === 0 ? 0 : 1,
      space: step_ === 0 ? 0 : 1,
      event: step_ >= 2 ? radius : 0,
      eventX,
      duration: d,
      ease: 'power3.inOut',
    });

    this.chips.forEach((chip, i) => {
      let goal: Vector3;
      if (step_ === 0) goal = onStrip(i);
      else if (inside.length === 0) goal = new Vector3(-3 + i * 2, THICK / 2, i % 2 ? 0.7 : -0.7);
      else if (chosen.has(i)) goal = around(inside.indexOf(i), inside.length, eventX);
      else goal = new Vector3(outside.length === 1 ? 2.6 : 2.35 + (outside.indexOf(i) % 2) * 1.15, THICK / 2, (outside.indexOf(i) - (outside.length - 1) / 2) * 1.75);
      gsap.killTweensOf(chip.position);
      const lift = animate && chip.position.distanceTo(goal) > 0.05;
      gsap.to(chip.position, { x: goal.x, z: goal.z, duration: d, ease: 'power2.inOut', delay: animate ? i * 0.05 : 0 });
      if (lift) {
        gsap
          .timeline({ delay: i * 0.05 })
          .to(chip.position, { y: 1.5, duration: d * 0.5, ease: 'power2.out' })
          .to(chip.position, { y: goal.y, duration: d * 0.5, ease: 'power2.in' });
      } else gsap.set(chip.position, { y: goal.y });
    });
    this.describe(inside);
  }

  private describe(inside: readonly number[]): void {
    const { overlay } = this.ctx;
    const n = inside.length;
    const basit = n === 1;
    overlay.find('[data-kind]').textContent = n === 0 ? 'Olay' : basit ? 'Basit olay' : 'Birleşik olay';
    overlay.find('[data-definition]').textContent =
      n === 0
        ? 'Olaylar örnek uzayın alt kümeleridir.'
        : basit
          ? 'Bir tek çıktısı vardır, başka olaylara ayrıştırılamaz.'
          : 'Birden fazla basit olayın bir araya gelmesiyle oluşur.';
    overlay.find('[data-set]').innerHTML = tex(`E = ${setOf(inside.map((i) => LETTERS[i]!))}`);
    const isRight = basit && inside[0] === RIGHT;
    const isWrong = n === LETTERS.length - 1 && !inside.includes(RIGHT);
    overlay.find('[data-meaning]').innerHTML = isRight
      ? `Doğru cevap ${LETTERS[RIGHT]} ise bu, soruyu <strong>doğru</strong> yapmaktır.`
      : isWrong
        ? `Doğru cevap ${LETTERS[RIGHT]} ise bu, soruyu <strong>yanlış</strong> yapmaktır.`
        : '';
  }
}

const v = new Vector3();
const onStrip = (i: number): Vector3 => new Vector3(-2.35 + i * 2, 0.02, 0.55);

function around(index: number, count: number, x: number): Vector3 {
  if (count === 1) return new Vector3(x, THICK / 2, 0);
  const r = count === 2 ? 0.95 : count === 3 ? 1.08 : 1.28;
  const a = (index / count) * Math.PI * 2 + (count === 2 ? 0 : Math.PI / 2);
  return new Vector3(x - Math.cos(a) * r, THICK / 2, -Math.sin(a) * r);
}

function makeChip(letter: string): Group {
  const g = new Group();
  const side = new MeshStandardMaterial({ color: '#efe6cf', roughness: 0.95 });
  const body = new Mesh(new CylinderGeometry(R, R, THICK, 56), side);
  body.castShadow = body.receiveShadow = true;
  const face = new Mesh(
    new CircleGeometry(R, 56).rotateX(-Math.PI / 2),
    new MeshStandardMaterial({
      roughness: 0.95,
      map: printed(384, 384, (c, w) => {
        c.fillStyle = '#fdfaf0';
        c.fillRect(0, 0, w, w);
        c.strokeStyle = '#2b2d31';
        c.lineWidth = 13;
        c.beginPath();
        c.arc(w / 2, w / 2, w / 2 - 12, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#2b2d31';
        c.font = font(800, 210);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(letter, w / 2, w / 2 + 12);
      }),
    }),
  );
  face.position.y = THICK / 2 + 0.004;
  face.receiveShadow = true;
  g.add(body, face);
  return g;
}

/** Soru metni yerine boş satırlar olan kâğıt şeridi. */
function questionStrip(): Mesh {
  const [w, l, px] = [9.8, 4.4, 180];
  const top = new MeshStandardMaterial({
    roughness: 0.95,
    bumpMap: grain(),
    bumpScale: 0.4,
    map: printed(w * px, l * px, (c, cw, ch) => {
      c.fillStyle = '#fdfaf0';
      c.fillRect(0, 0, cw, ch);
      c.fillStyle = '#2b2d31';
      for (let y = 0.3; y < l - 0.2; y += 0.42) c.fillRect(0.16 * px, y * px, 0.3 * px, 0.11 * px);
      c.font = font(800, 0.62 * px);
      c.fillText('1.', 0.85 * px, 1.12 * px);
      c.fillStyle = '#d5d0bf';
      c.fillRect(1.55 * px, 0.72 * px, 7.4 * px, 0.1 * px);
      c.fillRect(1.55 * px, 1.06 * px, 5.2 * px, 0.1 * px);
      c.strokeStyle = '#b9b6aa';
      c.lineWidth = 0.02 * px;
      LETTERS.forEach((_, i) => {
        const p = onStrip(i);
        c.beginPath();
        c.arc((p.x + w / 2) * px, (p.z + l / 2) * px, R * px, 0, Math.PI * 2);
        c.stroke();
      });
    }),
  });
  const edge = new MeshStandardMaterial({ color: '#efe8d6', roughness: 1 });
  const m = new Mesh(new BoxGeometry(w, 0.03, l), [edge, edge, top, edge, edge, edge]);
  m.position.y = 0.015;
  m.castShadow = m.receiveShadow = true;
  return m;
}
