import gsap from 'gsap';
import {
  BoxGeometry,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Plane,
  Quaternion,
  Shape,
  Vector3,
  type Raycaster,
} from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import { PollPanel } from '../core/poll';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { tex } from '../core/tex';
import {
  codeFromSheet,
  expectedValue,
  expectedVariance,
  formatNumber,
  formatPercent,
  mean,
  scoreDistribution,
  SCORES,
  scoreSheet,
  SHEET_COUNT,
  sheetFromCode,
  value,
  varianceTerms,
} from '../math/probability';
import { font, printed } from '../props/canvas';
import { InkLines } from '../props/ink';
import { restingPose, SPACING, theoryHeight, TOTAL_HEIGHT } from '../props/piles';
import { SHEET, Sheets } from '../props/sheets';

export const beklenen: SceneDefinition = {
  no: 13,
  title: 'Beklenen değer ve varyans',
  steps: 4,
  activity: (step) => (step <= 1 ? { kind: 'poll', id: 'ortalama', open: step === 0 } : { kind: 'reveal' }),
  enter: (ctx) => new Beklenen(ctx),
};

const MU = expectedValue(SCORES, scoreDistribution);
const VARIANCE = expectedVariance(SCORES, scoreDistribution);
const TERMS = varianceTerms(SCORES, scoreDistribution);
/** 0 ile 5'in tam ortası: sezginin ilk tahmini */
const MIDDLE = 2.5;

const math = (x: number, digits = 2): string => formatNumber(x, digits).replace(',', '{,}');
const weighted = scoreDistribution.map((p, x) => `${x} \\cdot ${p.n}`).join(' + ');
const weightedSum = scoreDistribution.reduce((s, p, x) => s + x * p.n, 0);

const html = `
  <section class="column" data-on="0-1">
    <h2>Ortalama kaç puan beklenir?</h2>
    <p>${SHEET_COUNT} kâğıdın tamamı cetvelin üzerinde. Denge noktası ortalamadır.</p>
    <div data-poll></div>
    <p class="formula" data-on="1">${tex(`E(X) = \\sum X \\cdot P(X) = ${math(MU)}`)}</p>
  </section>
  <section class="column" data-on="2">
    <h2>Beklenen değer evrenin ortalamasıdır</h2>
    <p class="formula small">${tex(`\\dfrac{${weighted}}{${SHEET_COUNT}}`)}</p>
    <p class="formula">${tex(`= \\frac{${weightedSum}}{${SHEET_COUNT}} = ${math(MU)}`)}</p>
    <p data-class></p>
    <p>Kimse ${formatNumber(MU)} puan alamaz. Bu, deney çok kez tekrarlanınca varılan ortalamadır.</p>
    <p class="hint">Kırmızı desteği sürükle, denge bozulsun.</p>
  </section>
  <section class="column" data-on="3">
    <h2>Varyans: dengeden ne kadar uzak?</h2>
    <p>Ortalamadan farkların karesinin beklenen değeri.</p>
    <table class="dist terms">
      <thead><tr><th scope="col">${tex('X')}</th><th scope="col">${tex('(X-\\mu)^2')}</th><th scope="col">${tex('P(X)')}</th><th scope="col">çarpım</th></tr></thead>
      <tbody>${SCORES.map(
        (x) => `<tr><th scope="row">${x}</th><td>${formatNumber((x - MU) ** 2)}</td><td>${formatNumber(value(scoreDistribution[x]!), 3)}</td><td>${formatNumber(TERMS[x]!, 3)}</td></tr>`,
      ).join('')}</tbody>
      <tfoot><tr><th scope="row" colspan="3">${tex('\\sigma^2')}</th><td>${formatNumber(VARIANCE, 4)}</td></tr></tfoot>
    </table>
  </section>`;

/** Yığınlar sahne 10'dakiyle aynı, cetvele sığsın diye biraz küçük. */
const SIZE = 0.86;
const STEP = SPACING * SIZE;
const RULER = { h: 0.56, d: SHEET.l * SIZE + 0.5, over: 1.15 };
const PIVOT = 1.75;
const KEY = [2, 0, 3, 1, 2];
const FRONT = RULER.d / 2;

const along = (score: number): number => (score - MIDDLE) * STEP;

class Beklenen implements SceneInstance {
  private readonly beam = new Group();
  private readonly load = new Group();
  private readonly wedge: Group;
  private readonly poll: PollPanel;
  private readonly tops: Label[];
  private readonly pointer: Label;
  private readonly classMark: Label;
  private readonly classPin: Mesh;
  private readonly spans: InkLines[];
  private readonly spine: InkLines;
  private readonly lengths: Label[];
  private readonly t = { at: MIDDLE, spread: 0 };
  private tilt = 0;
  private spin = 0;
  private classMean: number | null = null;
  private held = false;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group, rig } = ctx;
    overlay.mount(html);
    this.poll = new PollPanel(overlay.find('[data-poll]'), 'ortalama');

    this.load.add(ruler(), paperPiles());
    this.beam.add(this.load);
    this.wedge = wedge();
    this.classPin = new Mesh(
      new BoxGeometry(0.1, PIVOT + RULER.h, 0.1).translate(0, (PIVOT + RULER.h) / 2, 0),
      new MeshStandardMaterial({ color: PALETTE.graphite, roughness: 0.6 }),
    );
    this.classPin.castShadow = true;

    const top = RULER.h;
    const z = (SHEET.l * SIZE) / 2 + 0.12;
    const level = (x: number): number => top + 0.45 + (x <= MU ? x * 0.75 : (x - 2) * 0.75);
    this.spans = SCORES.map(
      (x) => new InkLines([[new Vector3(along(MU), level(x), z), new Vector3(along(x), level(x), z)]], { color: PALETTE.red, width: 5 }),
    );
    this.spine = new InkLines([[new Vector3(along(MU), top, z), new Vector3(along(MU), top + 3.4, z)]], { color: PALETTE.red, width: 2.5 });
    this.lengths = SCORES.map((x) => {
      const l = overlay.label('note red', formatNumber(Math.abs(x - MU)));
      l.el.dataset.y = String(level(x));
      return l;
    });
    this.load.add(...this.spans.map((s) => s.mesh), this.spine.mesh);

    this.tops = scoreDistribution.map((p) => overlay.label('tally', formatPercent(value(p), 1)));
    this.pointer = overlay.label('below red');
    this.classMark = overlay.label('below');
    group.add(this.beam, this.wedge, this.classPin);
    rig.to({ from: [0, 6.2, 24.5], look: [0, 3.55, 0], shift: [0.215, 0] }, 0);
  }

  step(step: number, animate: boolean): void {
    this.step_ = step;
    this.held = false;
    const at = step === 0 ? MIDDLE : MU;
    gsap.killTweensOf(this.t);
    gsap.to(this.t, { at, duration: animate ? 1.6 : 0, delay: animate && step === 1 ? 0.6 : 0, ease: 'power2.inOut' });
    gsap.to(this.t, { spread: step === 3 ? 1 : 0, duration: animate ? 1.4 : 0, ease: 'none' });
    if (!animate) {
      this.tilt = this.rest(at);
      this.spin = 0;
    }
    this.people();
  }

  people(): void {
    const { people } = this.ctx.live;
    this.poll.update(people, this.step_ >= 1);
    const scores = people.flatMap((p) => (p.paper ? [scoreSheet(p.paper.answers, p.paper.key)] : []));
    this.classMean = scores.length ? mean(scores) : null;
    this.ctx.overlay.find('[data-class]').innerHTML =
      this.classMean === null ? '' : `Sınıfımızın ${scores.length} kâğıdında ortalama <strong>${formatNumber(this.classMean)}</strong>.`;
  }

  grab(ray: Raycaster): boolean {
    if (this.step_ === 0 || this.step_ === 3 || !ray.intersectObject(this.wedge, true).length) return false;
    gsap.killTweensOf(this.t, 'at');
    this.held = true;
    return true;
  }

  drag(ray: Raycaster): void {
    const p = ray.ray.intersectPlane(WEDGE_FRONT, this.point);
    if (!p || !this.held) return;
    const score = MathUtils.clamp(p.x / STEP + MIDDLE, 0, 5);
    this.t.at = Math.abs(score - MU) < 0.07 ? MU : score;
  }

  drop(): void {
    this.held = false;
  }

  hover(ray: Raycaster): boolean {
    return (this.step_ === 1 || this.step_ === 2) && ray.intersectObject(this.wedge, true).length > 0;
  }

  update(dt: number): void {
    const { t } = this;
    // Sönümlü yay: destek kayınca cetvel ağır tarafa yatar, dengede biraz sallanıp durur.
    this.spin += ((this.rest(t.at) - this.tilt) * 26 - this.spin * 4.2) * dt;
    this.tilt += this.spin * dt;

    const x = along(t.at);
    this.beam.position.set(x, PIVOT, 0);
    this.beam.rotation.z = this.tilt;
    this.load.position.x = -x;
    this.wedge.position.x = x;
    this.beam.updateMatrixWorld(true);

    this.tops.forEach((l, k) => {
      l.on = t.spread === 0;
      this.load.localToWorld(l.at.set(along(k), RULER.h + theoryHeight(k) * SIZE + 0.12, 0));
    });

    this.pointer.on = true;
    this.pointer.at.set(x, 0, FRONT);
    this.write(this.pointer, t.at === MU ? `denge: ${formatNumber(MU)}` : formatNumber(t.at, 1));
    const shown = this.step_ === 2 && this.classMean !== null;
    this.classPin.visible = this.classMark.on = shown;
    if (shown) {
      const cx = along(this.classMean!);
      this.classPin.position.set(cx, 0, FRONT + 0.35);
      this.classMark.at.set(cx, 0, FRONT + 2.6);
      this.write(this.classMark, `sınıf: ${formatNumber(this.classMean!)}`);
    }

    this.spine.grow(MathUtils.smoothstep(t.spread, 0, 0.3));
    SCORES.forEach((s) => {
      const u = MathUtils.smoothstep(t.spread, 0.2 + s * 0.1, 0.5 + s * 0.1);
      this.spans[s]!.grow(u);
      const l = this.lengths[s]!;
      l.on = u > 0.95;
      const side = Math.sign(s - MU);
      this.load.localToWorld(l.at.set(along(s) + side * 0.05, Number(l.el.dataset.y) + 0.12, FRONT));
    });
  }

  exit(): void {
    gsap.killTweensOf(this.t);
  }

  private readonly point = new Vector3();

  /** Desteğin yeri verildiğinde cetvelin duracağı açı; uç masaya değince daha fazla yatmaz. */
  private rest(at: number): number {
    const lean = (at - MU) * 0.17;
    const arm = (lean > 0 ? at : 5 - at) * STEP + RULER.over;
    return MathUtils.clamp(lean, -1, 1) * Math.min(1, Math.asin(Math.min(1, (PIVOT - 0.04) / arm)) / Math.max(0.001, Math.abs(lean)));
  }

  private write(l: Label, text: string): void {
    if (l.el.textContent !== text) l.el.textContent = text;
  }
}

const WEDGE_FRONT = new Plane(new Vector3(0, 0, 1), -FRONT);

function paperPiles(): Group {
  const g = new Group();
  const thickness = TOTAL_HEIGHT / SHEET_COUNT;
  const codes = Array.from({ length: SHEET_COUNT }, (_, c) => c);
  const sheets = new Sheets(codes.map((code) => ({ code, key: codeFromSheet(KEY) })), thickness);
  const level = SCORES.map(() => 0);
  const turn = new Quaternion();
  for (const code of codes) {
    const score = scoreSheet(sheetFromCode(code), KEY);
    const pose = restingPose(score, level[score]!++, thickness);
    sheets.place(code, pose.at, turn.copy(pose.turn));
  }
  sheets.commit();
  g.add(sheets.mesh);
  g.scale.setScalar(SIZE);
  g.position.y = RULER.h;
  return g;
}

/** Ön yüzünde 0-5 yazan tahta cetvel. Alt yüzü y = 0'da. */
function ruler(): Mesh {
  const length = STEP * 5 + RULER.over * 2;
  const px = 360;
  const wood = new MeshStandardMaterial({ color: PALETTE.wood, roughness: 0.75 });
  const face = new MeshStandardMaterial({
    roughness: 0.7,
    map: printed(length * px, RULER.h * px, (c, w, h) => {
      c.fillStyle = `#${PALETTE.wood.getHexString()}`;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2b2d31';
      c.textAlign = 'center';
      c.font = font(800, h * 0.56);
      for (let i = 0; i <= 50; i++) {
        const x = w / 2 + (along(i / 10) / length) * w;
        const tall = i % 10 === 0 ? 0.3 : i % 5 === 0 ? 0.22 : 0.13;
        c.fillRect(x - 2.5, 0, 5, h * tall);
        if (i % 10 === 0) c.fillText(String(i / 10), x, h * 0.88);
      }
    }),
  });
  const m = new Mesh(new BoxGeometry(length, RULER.h, RULER.d), [wood, wood, wood, wood, face, wood]);
  m.position.y = RULER.h / 2;
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Üçgen destek; tepesi cetvelin altına değer. */
function wedge(): Group {
  const s = new Shape();
  s.moveTo(-0.85, 0);
  s.lineTo(0.85, 0);
  s.lineTo(0, PIVOT);
  s.closePath();
  const g = new Group();
  const m = new Mesh(
    new ExtrudeGeometry(s, { depth: RULER.d, bevelEnabled: false }).translate(0, 0, -RULER.d / 2),
    new MeshStandardMaterial({ color: PALETTE.red, roughness: 0.5 }),
  );
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return g;
}
