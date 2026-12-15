import gsap from 'gsap';
import { BoxGeometry, type CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Vector3, type Raycaster } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import { PollPanel } from '../core/poll';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { frac, tex } from '../core/tex';
import {
  combinations,
  DIE,
  DIE_ABOVE_FIVE,
  DIE_ODD,
  EXAM,
  intersection,
  multiply,
  patternProbability,
  pRight,
  probabilityOf,
  pWrong,
  ratio,
} from '../math/probability';
import { font, printed } from '../props/canvas';
import { Dice, showing } from '../props/dice';
import { Hoop } from '../props/hoop';

export const bagimsiz: SceneDefinition = {
  no: 9,
  title: 'Bağımsızlık',
  steps: 4,
  activity: (step) => ({ kind: 'poll', id: 'bagimsiz', open: step === 0 }),
  enter: (ctx) => new Bagimsiz(ctx),
};

const Q = EXAM.questions;
const six = probabilityOf(DIE_ABOVE_FIVE, DIE);
/** Tek geldiği bilinirken 6 gelmesi: ortak çıktı yok. */
const sixGivenOdd = ratio(intersection(DIE_ODD, DIE_ABOVE_FIVE).size, DIE_ODD.size);

const html = `
  <section class="column" data-on="0-1">
    <h2>4 yanlıştan sonra sıra sende mi?</h2>
    <p>İlk 4 soruyu yanlış yaptın. 5. soruyu şansla doğru yapma olasılığın nedir?</p>
    <div data-poll></div>
    <p data-on="1">Birinin sonucu diğerini etkilemiyorsa olaylar <strong>bağımsızdır</strong>: ${tex('P(A|B) = P(A)')}</p>
  </section>
  <section class="column" data-on="2">
    <h2>Bağımsız olaylarda olasılıklar çarpılır</h2>
    <p class="formula">${tex('P(A \\cap B) = P(A) \\cdot P(B)')}</p>
    <p class="formula" data-product></p>
    <p data-count></p>
    <p class="formula" data-total></p>
    <p class="hint">Kartlara tıkla, doğruyu yanlışa çevir.</p>
  </section>
  <section class="column" data-on="3">
    <h2>Ayrık, bağımsız demek değildir</h2>
    <p>${tex('A')}: tek sayı gelmesi<br />${tex('B')}: 6 gelmesi</p>
    <p>Bu olaylar ayrık. Zarın tek geldiğini öğrenirsen 6 gelmiş olamaz:</p>
    <p class="formula">${tex(`P(B|A) = ${sixGivenOdd.n} \\ne ${frac(six)} = P(B)`)}</p>
    <p>Biri olunca diğeri imkânsızlaşıyor. Yani birbirlerini etkiliyorlar.</p>
  </section>`;

const FACES = ['unknown', 'chance', 'right', 'wrong'] as const;
type Face = (typeof FACES)[number];
const CARD = { w: 1.62, h: 2.5 };
const PATTERN: readonly Face[] = ['right', 'right', 'right', 'wrong', 'wrong'];
const STREAK: readonly Face[] = ['wrong', 'wrong', 'wrong', 'wrong'];

interface Card {
  group: Group;
  sides: [Mesh<PlaneGeometry, MeshStandardMaterial>, Mesh<PlaneGeometry, MeshStandardMaterial>];
  face: Face;
  turns: number;
  pose: { turn: number; y: number };
}

class Bagimsiz implements SceneInstance {
  private readonly cards: Card[];
  private readonly faces: CanvasTexture[][];
  private readonly poll: PollPanel;
  private readonly dice = new Dice(6, true);
  private readonly hoopA = new Hoop(PALETTE.graphite);
  private readonly hoopB = new Hoop(PALETTE.red);
  private readonly names: { A: Label; B: Label };
  private readonly t = { cards: 1, dice: 0, known: 0 };
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group } = ctx;
    overlay.mount(html);
    this.poll = new PollPanel(overlay.find('[data-poll]'), 'bagimsiz');
    this.faces = Array.from({ length: Q }, (_, q) => FACES.map((f) => cardFace(q + 1, f)));
    this.cards = Array.from({ length: Q }, (_, q) => this.makeCard(q));
    group.add(...this.cards.map((c) => c.group), this.hoopA.group, this.hoopB.group, this.dice.mesh);
    this.names = { A: overlay.label('set', tex('A')), B: overlay.label('set red', tex('B')) };
  }

  step(step: number, animate: boolean): void {
    this.step_ = step;
    const d = animate ? 0.9 : 0;
    const desk = step === 3;
    this.ctx.rig.to(
      desk
        ? { from: [0, 14.5, 13], look: [0, 0, 0], shift: [0.215, 0] }
        : { from: [0, 4.6, 19], look: [0, 2.7, 0], shift: [0.215, 0] },
      animate ? 1.4 : 0,
    );
    const shown = step >= 2 ? PATTERN : [...STREAK, step === 0 ? ('unknown' as const) : ('chance' as const)];
    shown.forEach((f, q) => this.turnTo(q, f, animate, q * 0.08));
    gsap.killTweensOf(this.t);
    gsap.to(this.t, { cards: desk ? 0 : 1, duration: d, ease: 'power2.inOut' });
    gsap.to(this.t, { dice: desk ? 1 : 0, duration: d, delay: animate && desk ? 0.4 : 0, ease: 'power2.out' });
    // Önce iki olay görünür, sonra "tek geldi" bilgisi gelir ve diğerleri silinir.
    gsap.to(this.t, { known: desk ? 1 : 0, duration: d, delay: animate && desk ? 2.4 : 0, ease: 'power2.inOut' });
    this.people();
    this.multiply();
  }

  people(): void {
    this.poll.update(this.ctx.live.people, this.step_ >= 1);
  }

  tap(ray: Raycaster): void {
    const q = this.cardUnder(ray);
    if (this.step_ !== 2 || q < 0) return;
    this.turnTo(q, this.cards[q]!.face === 'right' ? 'wrong' : 'right', true);
    this.multiply();
  }

  hover(ray: Raycaster): boolean {
    return this.step_ === 2 && this.cardUnder(ray) >= 0;
  }

  exit(): void {
    gsap.killTweensOf([this.t, ...this.cards.map((c) => c.pose)]);
    // Görünmeyen yüzlerin dokuları gruptan silinemez.
    this.faces.flat().forEach((f) => f.dispose());
  }

  private readonly at = new Vector3();

  update(_dt: number, time: number): void {
    const { t } = this;
    this.cards.forEach((c, q) => {
      c.group.visible = t.cards > 0.01;
      c.group.position.set((q - (Q - 1) / 2) * 1.92, 2.75 + c.pose.y + Math.sin(time * 0.9 + q) * 0.03 - (1 - t.cards) * 7, 0);
      c.group.rotation.y = c.pose.turn;
    });

    this.hoopA.set(-1.9, 0, t.dice * 2.35);
    this.hoopB.set(2.9, 0, t.dice * 1.35);
    this.hoopA.shade(0.05 + t.known * 0.1);
    for (const l of [this.names.A, this.names.B]) l.on = t.dice > 0.95;
    this.names.A.at.set(-1.9 - 1.9, 0, -2.2);
    this.names.B.at.set(2.9 + 1.15, 0, -1.35);
    for (let v = 1; v <= 6; v++) {
      const [x, z] = DICE_SPOTS[v]!;
      const gone = DIE_ODD.has(v) ? 0 : t.known;
      this.dice.place(v - 1, this.at.set(x, 0.55, z), STANDING[v - 1]!, 1.1 * t.dice * (1 - gone));
    }
    this.dice.commit();
  }

  private makeCard(q: number): Card {
    const group = new Group();
    const body = new Mesh(new BoxGeometry(CARD.w, CARD.h, 0.06), new MeshStandardMaterial({ color: '#efe8d6', roughness: 1 }));
    body.castShadow = true;
    const side = (back: boolean): Mesh<PlaneGeometry, MeshStandardMaterial> => {
      const m = new Mesh(new PlaneGeometry(CARD.w, CARD.h), new MeshStandardMaterial({ roughness: 0.95, map: this.faces[q]![0]! }));
      m.position.z = back ? -0.032 : 0.032;
      if (back) m.rotation.y = Math.PI;
      return m;
    };
    const sides: Card['sides'] = [side(false), side(true)];
    group.add(body, ...sides);
    group.userData.q = q;
    return { group, sides, face: 'unknown', turns: 0, pose: { turn: 0, y: 0 } };
  }

  /** Kartı çevirir; yeni yüz, çevirmeden önce arkadaki tarafa konur. */
  private turnTo(q: number, face: Face, animate: boolean, delay = 0): void {
    const c = this.cards[q]!;
    if (c.face !== face) {
      c.face = face;
      c.turns++;
      c.sides[c.turns % 2]!.material.map = this.faces[q]![FACES.indexOf(face)]!;
    }
    gsap.killTweensOf(c.pose);
    gsap.to(c.pose, { turn: c.turns * Math.PI, duration: animate ? 0.7 : 0, delay: animate ? delay : 0, ease: 'power2.inOut' });
    if (animate) gsap.timeline({ delay }).to(c.pose, { y: 0.35, duration: 0.3, ease: 'power2.out' }).to(c.pose, { y: 0, duration: 0.4, ease: 'power2.in' });
    else c.pose.y = 0;
  }

  private cardUnder(ray: Raycaster): number {
    const hit = ray.intersectObjects(this.cards.map((c) => c.group), true)[0]?.object;
    return (hit?.parent?.userData.q as number | undefined) ?? -1;
  }

  private multiply(): void {
    const pattern = this.cards.map((c) => c.face === 'right');
    const k = pattern.filter(Boolean).length;
    const one = patternProbability(pattern);
    const ways = combinations(Q, k);
    const all = multiply(ratio(ways, 1), one);
    const { overlay } = this.ctx;
    overlay.find('[data-product]').innerHTML = tex(`${pattern.map((r) => frac(r ? pRight : pWrong)).join(' \\cdot ')} = ${frac(one)}`);
    overlay.find('[data-count]').textContent =
      ways === 1
        ? `${k} doğrulu başka örüntü yok:`
        : `Tam ${k} doğru içeren ${ways} örüntü var. Ayrık oldukları için toplanır:`;
    overlay.find('[data-total]').innerHTML = tex(`${ways} \\cdot ${frac(one)} = ${frac(all)}`);
  }
}

const DICE_SPOTS: Record<number, [number, number]> = {
  1: [-3, 0.6],
  2: [0.95, -2.6],
  3: [-1.9, -1.15],
  4: [0.95, 2.6],
  5: [-0.8, 0.6],
  6: [2.9, 0],
};
const STANDING = [...DIE].map((v) => showing(v, ((v * 3) % 5) * 0.05 - 0.1));

function cardFace(no: number, face: Face): CanvasTexture {
  const [w, h] = [324, 500];
  return printed(w, h, (c) => {
    c.fillStyle = '#fdfaf0';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2b2d31';
    c.font = font(800, 62);
    c.fillText(`${no}.`, 28, 78);
    c.textAlign = 'center';
    const unknown = face === 'unknown' || face === 'chance';
    if (unknown) {
      c.font = font(800, face === 'unknown' ? 260 : 190);
      c.fillText('?', w / 2, face === 'unknown' ? 365 : 290);
      if (face === 'unknown') return;
    }
    const red = face !== 'wrong';
    c.strokeStyle = red ? '#c9202c' : '#2b2d31';
    c.lineWidth = 26;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    if (unknown) {
      // Sonuç belli değil; yalnızca olasılığı yazılır.
    } else if (red) {
      c.moveTo(82, 232);
      c.lineTo(140, 300);
      c.lineTo(248, 142);
    } else {
      c.moveTo(96, 150);
      c.lineTo(228, 292);
      c.moveTo(228, 150);
      c.lineTo(96, 292);
    }
    c.stroke();
    c.fillStyle = red ? '#c9202c' : '#2b2d31';
    c.font = font(800, 104);
    const p = red ? pRight : pWrong;
    c.fillText(`${p.n}/${p.d}`, w / 2, 440);
  });
}
