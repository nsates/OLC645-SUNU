import gsap from 'gsap';
import { Color, MathUtils, Quaternion, Vector3 } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { frac, tex } from '../core/tex';
import { MAX_ROLLS } from '../content/polls';
import { DIE, EXAM, formatNumber, pRight, probabilityOf, value } from '../math/probability';
import { Dice, facing } from '../props/dice';
import { InkLines } from '../props/ink';

export const olasilik: SceneDefinition = {
  no: 3,
  title: 'Olasılık nedir?',
  steps: 5,
  activity: (step) => ({ kind: 'poll', id: 'zar', open: step === 0 }),
  enter: (ctx) => new Olasilik(ctx),
};

/** İzlenen olay: 4 gelmesi */
const FACE = 4;
const THEORY = probabilityOf(new Set([FACE]), DIE);
const FACES = [...DIE];

const TOTAL = MAX_ROLLS;
const SPACING = 1.62;
const columnX = (face: number): number => (face - 3.5) * SPACING;

/** Sınıfın attığı zarlar: sütun doldukça yan yana daha çok zar dizilir, böylece zarlar okunur kalır. */
const STACK = { size: 1.1, width: 1.4, height: 6 };
const stackSize = (across: number, tallest: number): number =>
  Math.min(STACK.size, STACK.width / across, STACK.height / Math.ceil(tallest / across));
/** Zarı en büyük gösteren diziliş */
function stackAcross(tallest: number): number {
  let best = 1;
  for (let n = 2; n <= 12; n++) if (stackSize(n, tallest) > stackSize(best, tallest)) best = n;
  return best;
}

/** Yığın: 4×4 tabanlı sütunlar. Kule: 8×8 tabanlı tek sütun. */
const PILE = { side: 4, size: 0.275 };
const TOWER = { side: 8, size: 0.24 };
const TOWER_HEIGHT = (TOTAL / TOWER.side ** 2) * TOWER.size;
const FALL = 0.08;

const CHART = { w: 340, h: 150, left: 34, bottom: 24, top: 8, max: 0.5 };

const html = `
  <section class="column" data-on="0">
    <h2>Bir zarın ${FACE} gelme olasılığı kaçtır?</h2>
    <p>Telefonundaki zarı istediğin kadar at. Her atış yığına eklenir.</p>
    <p class="count"><b data-count>0</b> zar atıldı</p>
  </section>
  <section class="column" data-on="1">
    <h2>Olasılık bir orandır</h2>
    <p>Bir deneyin çok sayıdaki tekrarında, bir olayın gözlenme oranına o olayın <strong>olasılığı</strong> denir.</p>
    <p class="formula" data-observed></p>
    <p class="ask">Zar düzgünse neden tam 1/6 çıkmadı?</p>
  </section>
  <section class="column" data-on="2">
    <h2>Deney sayısı arttıkça oran durulur</h2>
    <svg class="chart" viewBox="0 0 ${CHART.w} ${CHART.h}" role="img" aria-label="Deney sayısı arttıkça 4 gelme oranı 1/6’ya yaklaşır"></svg>
    <p><b data-n></b> atışta ${FACE} gelme oranı <b data-ratio></b></p>
    <p class="formula">${tex(`P(${FACE}) = \\lim_{N \\to \\infty} \\frac{n(${FACE})}{N} = ${frac(THEORY)}`)}</p>
  </section>
  <section class="column" data-on="3">
    <h2>Klâsik tanım</h2>
    <p class="formula words">${tex('P(A) =')} <span class="ratio"><span>A olayına ait sonuçların sayısı</span><span>muhtemel bütün sonuçların sayısı</span></span></p>
    <p>Zarda 6 muhtemel sonuçtan 1’i ${FACE}: ${tex(`P(${FACE}) = ${frac(THEORY)}`)}</p>
    <p>Sınavda ${EXAM.options} seçenekten 1’i doğru: ${tex(`P(\\text{doğru}) = ${frac(pRight)}`)}</p>
    <p class="hint">Sonuçların eşit olasılıklı olması gerekir.</p>
  </section>
  <section class="column" data-on="4">
    <h2>Olasılığın iki kanunu</h2>
    <p>Hiçbir olasılık 0’dan küçük, 1’den büyük olamaz.</p>
    <p class="formula">${tex('0 \\le P(O) \\le 1')}</p>
    <p>Örnek uzaydaki bütün olasılıkların toplamı 1’dir.</p>
    <p class="formula">${tex('\\sum_{S} P(O) = 1')}</p>
  </section>`;

interface Roll {
  id: string;
  face: number;
  simulated: boolean;
  born: number;
}

class Olasilik implements SceneInstance {
  private readonly dice = new Dice(TOTAL, false);
  private readonly rolls: Roll[] = [];
  /** Sınıfın attıklarından sonrasını bilgisayar atar. */
  private readonly extra = Array.from({ length: TOTAL }, () => 1 + Math.floor(Math.random() * 6));
  private readonly wobble = Array.from({ length: TOTAL }, () => Math.random() * 6.28);
  private faces: number[] = [];
  /** Zarın kendi sütunundaki ve kuledeki sırası */
  private inColumn: number[] = [];
  private inTower: number[] = [];
  private hits: number[] = [];
  private readonly line: InkLines;
  private readonly ruler: InkLines;
  private readonly feet: Label[];
  private readonly sixth: Label;
  private readonly rulerEnds: [Label, Label];
  private readonly shares: Label[];
  private readonly t = { small: 0, pour: 0, tower: 0, focus: 0, line: 0 };
  private size = STACK.size;
  private tallest = 0;
  /** Sütunların eni; `mix` eski dizilişten yenisine geçiş */
  private readonly stack = { was: 1, now: 1, mix: 1 };
  private now = 0;
  private landed = 0;
  private drawn = -1;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group } = ctx;
    overlay.mount(html);
    this.line = new InkLines([[new Vector3(columnX(1) - 0.8, 0, 0.75), new Vector3(columnX(6) + 0.8, 0, 0.75)]], { color: PALETTE.red, width: 3 });
    const x = -1.75;
    this.ruler = new InkLines(
      [
        [new Vector3(x, 0, 1), new Vector3(x, TOWER_HEIGHT, 1)],
        [new Vector3(x - 0.2, 0, 1), new Vector3(x + 0.2, 0, 1)],
        [new Vector3(x - 0.2, TOWER_HEIGHT, 1), new Vector3(x + 0.2, TOWER_HEIGHT, 1)],
      ],
      { color: PALETTE.graphite, width: 3.5 },
    );
    group.add(this.dice.mesh, this.line.mesh, this.ruler.mesh);

    this.feet = FACES.map((f) => {
      const l = overlay.label('bin', `<span>${f}</span>`);
      l.at.set(columnX(f), 0, 0.75);
      return l;
    });
    this.sixth = overlay.label('plain-note', tex(frac(THEORY)));
    this.rulerEnds = [overlay.label('plain-note', '0'), overlay.label('plain-note', '1')];
    this.rulerEnds[0].at.set(x - 0.6, 0, 1);
    this.rulerEnds[1].at.set(x - 0.6, TOWER_HEIGHT, 1);
    this.shares = FACES.map((f) => overlay.label('plain-note', tex(`P(${f})`)));
    ctx.rig.to({ from: [0, 8.4, 22.2], look: [0, 3, 0], shift: [0.215, 0] }, 0);
    overlay.find('.chart').innerHTML = chartFrame();
    this.people();
  }

  step(step: number, animate: boolean): void {
    const was = this.step_;
    this.step_ = step;
    this.people();
    gsap.killTweensOf(this.t);
    const pouring = step === 2 && was < 2 && animate;
    const d = animate ? 1.1 : 0;
    gsap.to(this.t, { small: step >= 2 ? 1 : 0, duration: animate ? 0.9 : 0, ease: 'power2.inOut' });
    gsap.to(this.t, { pour: step >= 2 ? 1 : 0, duration: pouring ? 7.5 : step >= 2 ? d : d * 0.5, delay: pouring ? 0.8 : 0, ease: pouring ? 'none' : 'power2.inOut' });
    gsap.to(this.t, { tower: step === 4 ? 1 : 0, duration: animate ? 2 : 0, ease: 'none' });
    gsap.to(this.t, { focus: step === 1 || step === 3 ? 1 : 0, duration: d });
    gsap.to(this.t, { line: step >= 1 && step <= 3 ? 1 : 0, duration: d, delay: animate && step === 1 ? 0.4 : 0 });
  }

  people(): void {
    const { live, overlay } = this.ctx;
    const thrown = live.people.flatMap((p) =>
      (p.rolls ?? []).map((v, nth) => ({ id: `${p.simulated ? 's' : 'g'}${p.seat}-${nth}`, face: v + 1, simulated: p.simulated === true })),
    );
    const current = new Map(thrown.map((r) => [r.id, r.face]));
    for (let i = this.rolls.length - 1; i >= 0; i--) {
      const { id, face } = this.rolls[i]!;
      if (current.get(id) !== face) this.rolls.splice(i, 1);
    }
    const known = new Set(this.rolls.map((r) => r.id));
    for (const r of thrown) {
      if (this.rolls.length >= TOTAL) break;
      if (!known.has(r.id)) this.rolls.push({ ...r, born: this.step_ === 0 ? this.now : -10 });
    }
    this.count();

    const n = this.rolls.length;
    const hit = this.rolls.filter((r) => r.face === FACE).length;
    overlay.find('[data-count]').textContent = String(n);
    overlay.find('[data-observed]').innerHTML = n
      ? tex(`\\frac{n(${FACE})}{n} = \\frac{${hit}}{${n}} \\approx ${formatNumber(hit / n, 2).replace(',', '{,}')}`)
      : '';
  }

  update(dt: number, time: number): void {
    this.now = time;
    this.arrange(dt);
    this.annotate();
  }

  exit(): void {
    gsap.killTweensOf(this.t);
  }

  /* ---------- Zarların yerleri ---------- */

  /** Sonuç dizisi değişince her zarın sütundaki ve kuledeki sırasını yeniden hesaplar. */
  private count(): void {
    this.faces = Array.from({ length: TOTAL }, (_, i) => this.rolls[i]?.face ?? this.extra[i]!);
    const seen = new Map<number, number>();
    this.inColumn = this.faces.map((f) => {
      const n = seen.get(f) ?? 0;
      seen.set(f, n + 1);
      return n;
    });
    this.tallest = Math.max(...FACES.map((f) => this.rolls.filter((r) => r.face === f).length));
    const before = new Map<number, number>();
    let sum = 0;
    for (const f of FACES) {
      before.set(f, sum);
      sum += seen.get(f) ?? 0;
      const l = this.shares?.[f - 1];
      if (l) l.at.set(1.95, ((sum - (seen.get(f) ?? 0) / 2) / TOTAL) * TOWER_HEIGHT, 1);
    }
    this.inTower = this.faces.map((f, i) => before.get(f)! + this.inColumn[i]!);
    let hits = 0;
    this.hits = this.faces.map((f) => (hits += f === FACE ? 1 : 0));
    this.drawn = -1;
  }

  private readonly at = new Vector3();
  private readonly next = new Vector3();
  private readonly goal = new Vector3();
  private readonly turn = new Quaternion();
  private readonly spin = new Quaternion();
  private readonly tint = new Color();

  private arrange(dt: number): void {
    const { t, rolls, stack } = this;
    const first = Math.max(rolls.length, 1);
    if (stack.mix === 1) {
      stack.was = stack.now;
      stack.now = stackAcross(this.tallest);
      if (stack.now !== stack.was) stack.mix = 0;
    }
    stack.mix = Math.min(1, stack.mix + dt / 0.6);
    const mix = MathUtils.smoothstep(stack.mix, 0, 1);
    this.size += (stackSize(stack.now, this.tallest) - this.size) * 0.12;
    const growth = Math.log(TOTAL / first) || 1;

    let landed = 0;
    let visible = 0;
    for (let i = 0; i < TOTAL; i++) {
      const face = this.faces[i]!;
      const roll = rolls[i];
      let u: number;
      if (roll) u = MathUtils.clamp((this.now - roll.born) / 0.75, 0, 1);
      else {
        // Atışlar katlanarak hızlanır; logaritmik eksende grafik sabit hızla ilerler.
        const start = (Math.log((i + 1) / first) / growth) * (1 - FALL);
        u = MathUtils.clamp((t.pour - start) / FALL, 0, 1);
        if (u === 0) break;
      }
      visible = i + 1;
      if (u > 0.999) landed++;

      const n = this.inColumn[i]!;
      const { side, size } = PILE;
      this.goal.set(
        columnX(face) + ((n % side) - (side - 1) / 2) * size,
        (Math.floor(n / side ** 2) + 0.5) * size,
        ((Math.floor(n / side) % side) - (side - 1) / 2) * size,
      );
      let scale: number = size;
      if (t.small < 1) {
        this.inStack(this.at, face, n, stack.was).lerp(this.inStack(this.next, face, n, stack.now), mix);
        this.goal.lerpVectors(this.at, this.goal, t.small);
        scale = MathUtils.lerp(this.size, size, t.small);
      }
      if (t.tower > 0) {
        const j = this.inTower[i]!;
        const s = TOWER.size;
        const w = MathUtils.smootherstep(t.tower * 1.5 - (j / TOTAL) * 0.5, 0, 1);
        this.at.set(
          ((j % TOWER.side) - (TOWER.side - 1) / 2) * s,
          (Math.floor(j / TOWER.side ** 2) + 0.5) * s,
          ((Math.floor(j / TOWER.side) % TOWER.side) - (TOWER.side - 1) / 2) * s,
        );
        this.goal.lerp(this.at, w);
        this.goal.y += Math.sin(Math.PI * w) * 1.6;
        scale = MathUtils.lerp(scale, s, w);
      }

      this.turn.copy(STANDING[face - 1]!);
      if (u < 1) {
        const fall = u * u;
        this.goal.y = MathUtils.lerp(10.5, this.goal.y, fall);
        this.spin.setFromAxisAngle(SPIN_AXIS, (1 - u) * 7 + this.wobble[i]! * (1 - u));
        this.turn.multiply(this.spin);
      }
      this.dice.place(i, this.goal, this.turn, scale * 0.97);

      this.tint.copy(roll ? (roll.simulated ? PALETTE.carbonPaper : PALETTE.paper) : COMPUTER);
      if (t.focus > 0 && face !== FACE) this.tint.lerp(FADED, t.focus * 0.8);
      if (t.tower > 0 && face % 2 === 0) this.tint.lerp(BAND, t.tower);
      this.dice.tint(i, this.tint);
    }
    this.dice.mesh.count = visible;
    this.dice.commit();
    this.landed = landed;
  }

  private inStack(out: Vector3, face: number, n: number, across: number): Vector3 {
    const s = this.size * 1.02;
    return out.set(columnX(face) + ((n % across) - (across - 1) / 2) * s, (Math.floor(n / across) + 0.5) * s, 0);
  }

  private annotate(): void {
    const { t, landed } = this;
    const columns = t.tower < 0.05;
    this.feet.forEach((l) => (l.on = columns));
    this.feet[FACE - 1]!.el.classList.toggle('pass', t.focus > 0.5 || this.step_ === 2);

    const across = MathUtils.lerp(this.stack.was, this.stack.now, this.stack.mix);
    const classLine = (landed / 6 / across) * this.size * 1.02;
    const pileLine = (landed / 6 / PILE.side ** 2) * PILE.size;
    this.line.mesh.position.y = MathUtils.lerp(classLine, pileLine, t.small);
    this.line.grow(columns ? t.line : 0);
    this.sixth.on = columns && t.line > 0.9;
    this.sixth.at.set(columnX(6) + 1.15, this.line.mesh.position.y, 0.75);

    const tower = MathUtils.clamp((t.tower - 0.8) / 0.2, 0, 1);
    this.ruler.grow(tower);
    for (const l of [...this.rulerEnds, ...this.shares]) l.on = tower > 0.9;

    if (this.step_ === 2 && landed !== this.drawn && landed > 0) {
      this.drawn = landed;
      const { overlay } = this.ctx;
      overlay.find('[data-n]').textContent = formatNumber(landed, 0);
      overlay.find('[data-ratio]').textContent = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(this.hits[landed - 1]! / landed);
      overlay.find('.chart').querySelector('.trace')!.setAttribute('d', this.trace(landed));
    }
  }

  private trace(n: number): string {
    const points: string[] = [];
    const samples = 160;
    for (let i = 0; i <= samples; i++) {
      const k = Math.max(1, Math.round(TOTAL ** (i / samples)));
      if (k > n) break;
      points.push(`${chartX(k).toFixed(1)} ${chartY(this.hits[k - 1]! / k).toFixed(1)}`);
    }
    return points.length > 1 ? `M${points.join('L')}` : '';
  }
}

const SPIN_AXIS = new Vector3(1, 0.4, 0.7).normalize();
const STANDING = FACES.map((f) => facing(f));
const COMPUTER = new Color('#f1ead7');
const FADED = new Color('#cfccc0');
const BAND = new Color('#c9c3b0');

const chartX = (n: number): number => CHART.left + (Math.log(n) / Math.log(TOTAL)) * (CHART.w - CHART.left - 6);
const chartY = (p: number): number =>
  CHART.h - CHART.bottom - (Math.min(p, CHART.max) / CHART.max) * (CHART.h - CHART.bottom - CHART.top);

function chartFrame(): string {
  const base = chartY(0);
  const sixth = chartY(value(THEORY));
  const ticks = [1, 10, 100, 1000]
    .map((n) => `<path class="axis" d="M${chartX(n)} ${base}v4"/><text x="${chartX(n)}" y="${base + 18}" text-anchor="middle">${formatNumber(n, 0)}</text>`)
    .join('');
  return `<path class="axis" d="M${CHART.left} ${CHART.top}V${base}H${CHART.w - 6}"/>${ticks}
    <path class="theory" d="M${CHART.left} ${sixth}H${CHART.w - 6}"/><text x="${CHART.left - 6}" y="${sixth + 5}" text-anchor="end">1/6</text>
    <text x="${CHART.left - 6}" y="${base + 2}" text-anchor="end">0</text><path class="trace"/>`;
}
