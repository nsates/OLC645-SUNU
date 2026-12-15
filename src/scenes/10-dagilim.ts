import gsap from 'gsap';
import { BoxGeometry, Color, Euler, MathUtils, Mesh, MeshBasicMaterial, Quaternion, Vector3, type Raycaster } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { frac, tex } from '../core/tex';
import {
  combinations,
  EXAM,
  formatNumber,
  formatPercent,
  passProbability,
  scoreDistribution,
  SCORES,
  scoreSheet,
  SHEET_COUNT,
  sheetFromCode,
  sheetsWithScore,
  sum,
  value,
} from '../math/probability';
import { pileX, PILES_VIEW, restingPose, theoryHeight, TOTAL_HEIGHT } from '../props/piles';
import { SHEET, Sheets } from '../props/sheets';
import { WALL_SCALE, WALL_VIEW, wallPose } from '../props/wall';

const THICKNESS = TOTAL_HEIGHT / SHEET_COUNT;
/** Örnek anahtar: C A D B C */
const KEY = [2, 0, 3, 1, 2];
const KEY_CODE = KEY.reduce((c, a, q) => c + a * 4 ** q, 0);
const DEFAULT_PICK = 678; // iki doğru içeren bir kâğıt

export const dagilim: SceneDefinition = {
  no: 10,
  title: 'Tesadüfî değişken ve dağılım',
  steps: 6,
  enter: (ctx) => new Dagilim(ctx),
};

const wrong = EXAM.options - 1;

const derivation = (k: number): string => {
  const rest = EXAM.questions - k;
  const choose = combinations(EXAM.questions, k);
  return `
    <p>${k === 0 ? 'Hiçbir soru doğru değil' : `Hangi ${k} soru doğru`}: ${tex(`C_{${k}}^{${EXAM.questions}} = ${choose}`)} seçim.</p>
    <p>${rest === 0 ? 'Yanlış soru kalmadı' : `Kalan ${rest} soruda üçer yanlış seçenek`}: ${tex(`${wrong}^{${rest}} = ${wrong ** rest}`)}</p>
    <p class="formula">${tex(`${choose} \\cdot ${wrong ** rest} = ${sheetsWithScore(k)}`)} kâğıt</p>`;
};

const row = (k: number): string => {
  const p = scoreDistribution[k]!;
  return `<tr class="${k >= EXAM.passMark ? 'pass' : ''}"><th scope="row">${k}</th><td>${p.n}/${p.d}</td><td>${formatNumber(value(p), 3)}</td></tr>`;
};

const total = sum(scoreDistribution);
const passTerms = scoreDistribution.slice(EXAM.passMark).map((p) => p.n).join(' + ');

const html = `
  <section class="column" data-on="0">
    <h2>Örnek uzay: ${SHEET_COUNT} cevap kâğıdı</h2>
    <p>Beş soru, dörder seçenek: ${tex(`4^5 = ${SHEET_COUNT}`)}. Şansla işaretleyen biri için her kâğıdın olasılığı aynı: ${tex(`\\frac{1}{${SHEET_COUNT}}`)}</p>
    <p class="hint">Bir kâğıda tıkla, puanlayalım.</p>
  </section>
  <section class="column" data-on="1">
    <h2>Her kâğıda bir sayı</h2>
    <p>Örnek uzayın her noktasını bir reel sayıya eşleyen fonksiyona <strong>tesadüfî değişken</strong> denir.</p>
    <p>Burada ${tex('X')} = doğru sayısı.</p>
    <p class="formula">${tex(`X \\in \\{${SCORES.join(', ')}\\}`)}</p>
  </section>
  <section class="column" data-on="2">
    <h2>Aynı puanı alanlar bir araya</h2>
    <p>${SHEET_COUNT} kâğıdın hepsi puanlanıp ayrılıyor.</p>
    <p class="ask">En yüksek yığın hangisi olacak?</p>
  </section>
  <section class="column" data-on="3">
    <h2><span data-k></span> doğru içeren kaç kâğıt var?</h2>
    <div class="lines" data-derivation></div>
    <p class="hint">Başka bir yığına tıkla.</p>
  </section>
  <section class="column" data-on="4-5">
    <h2>${tex('X')}’in olasılık dağılımı</h2>
    <table class="dist">
      <thead><tr><th scope="col">${tex('X')}</th><th scope="col" colspan="2">${tex('P(X)')}</th></tr></thead>
      <tbody>${SCORES.map(row).join('')}</tbody>
      <tfoot><tr><th scope="row">Toplam</th><td>${total.n}/${total.d}</td><td>${value(total)}</td></tr></tfoot>
    </table>
    <div class="swap">
      <p data-on="4">Her olasılık 0 ile 1 arasında, toplamları 1: ${tex('0 \\le P(X) \\le 1,\\quad \\sum P(X) = 1')}</p>
      <p data-on="5" class="verdict">${tex(`P(X \\ge ${EXAM.passMark}) = \\frac{${passTerms}}{${passProbability.d}} = ${frac(passProbability)} \\approx`)} <b>${formatPercent(value(passProbability))}</b></p>
    </div>
  </section>`;

interface Grain {
  code: number;
  score: number;
  wall: Vector3;
  wallTurn: Quaternion;
  rest: { at: Vector3; turn: Quaternion };
  start: number;
  swing: number;
}

class Dagilim implements SceneInstance {
  private readonly sheets: Sheets;
  private readonly grains: Grain[];
  private readonly piles: Mesh[] = [];
  private readonly tops: Label[] = [];
  private readonly feet: Label[] = [];
  private readonly result: Label;
  /** fall: kâğıtların yığılması, pick: seçilen kâğıdın öne gelmesi, grade: kırmızı kalem */
  private readonly t = { fall: 0, pick: 0, grade: 0, dim: 0 };
  private readonly shade = SCORES.map(() => new Color(PALETTE.paper));
  private picked = DEFAULT_PICK;
  private focus: number = EXAM.passMark;
  private hovered = -1;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group } = ctx;
    overlay.mount(html);

    const order = shuffled(SHEET_COUNT);
    const landed = SCORES.map(() => 0);
    this.grains = Array.from({ length: SHEET_COUNT }, (_, code) => {
      const score = scoreSheet(sheetFromCode(code), KEY);
      return { code, score, ...wallPose(code), rest: restingPose(0, 0, THICKNESS), start: 0, swing: Math.random() * 6.3 };
    });
    // Düşüş sırası karışık; her yığın kendi iniş sırasına göre yükselir.
    order.forEach((code, i) => {
      const g = this.grains[code]!;
      g.start = (i / SHEET_COUNT) * 0.72;
      g.rest = restingPose(g.score, landed[g.score]!++, THICKNESS);
    });

    this.sheets = new Sheets(this.grains.map((g) => ({ code: g.code, key: KEY_CODE })), THICKNESS);
    group.add(this.sheets.mesh);

    for (const k of SCORES) {
      const h = Math.max(0.5, theoryHeight(k));
      const hit = new Mesh(new BoxGeometry(SHEET.w * 1.2, h, SHEET.l), new MeshBasicMaterial({ visible: false }));
      hit.position.set(pileX(k), h / 2, 0);
      hit.userData.k = k;
      group.add(hit);
      this.piles.push(hit);

      const foot = overlay.label('bin', `<span>${k}</span>`);
      foot.at.set(pileX(k), 0, SHEET.l / 2 + 0.1);
      this.feet.push(foot);
      this.tops.push(overlay.label('tally'));
    }
    this.result = overlay.label('graded');
  }

  step(step: number, animate: boolean): void {
    const was = this.step_;
    this.step_ = step;
    const { rig, overlay } = this.ctx;
    const slow = animate ? 1.6 : 0;

    if (step <= 1) rig.to(WALL_VIEW, slow);
    else rig.to(PILES_VIEW, slow);

    if (step === 0) this.picked = DEFAULT_PICK;
    const t = { pick: step === 1 ? 1 : 0, grade: step === 1 ? 1 : 0, fall: step >= 2 ? 1 : 0 };
    gsap.killTweensOf(this.t);
    const pouring = step === 2 && was < 2 && animate;
    gsap.to(this.t, { fall: t.fall, duration: pouring ? 7 : slow, delay: pouring ? 0.5 : 0, ease: pouring ? 'none' : 'power2.inOut' });
    gsap.to(this.t, { pick: t.pick, duration: animate ? 1 : 0, ease: 'power3.inOut' });
    gsap.to(this.t, { grade: t.grade, duration: animate && t.grade ? 1.5 : 0, delay: animate && t.grade ? 0.9 : 0, ease: 'none' });

    if (step === 3 && was !== 3) this.focus = EXAM.passMark;
    this.showDerivation();
    this.recolor(animate);
    overlay.find('.dist').classList.toggle('marked', step === 5);
  }

  tap(ray: Raycaster): void {
    if (this.step_ <= 1) {
      const hit = ray.intersectObject(this.sheets.mesh)[0];
      if (hit?.instanceId === undefined) return;
      this.picked = hit.instanceId;
      gsap.killTweensOf(this.t);
      Object.assign(this.t, { pick: 0, grade: 0 });
      if (this.step_ === 0) this.ctx.next();
      else this.step(1, true);
    } else if (this.step_ === 3) {
      const k = this.pileUnder(ray);
      if (k < 0) return;
      this.focus = k;
      this.showDerivation();
      this.recolor(true);
    }
  }

  hover(ray: Raycaster): boolean {
    if (this.step_ <= 1) {
      this.hovered = ray.intersectObject(this.sheets.mesh)[0]?.instanceId ?? -1;
      return this.hovered >= 0;
    }
    this.hovered = -1;
    return this.step_ === 3 && this.pileUnder(ray) >= 0;
  }

  exit(): void {
    gsap.killTweensOf(this.t);
    this.shade.forEach((c) => gsap.killTweensOf(c));
  }

  update(_dt: number, time: number): void {
    this.arrange(time);
    this.annotate();
  }

  private pileUnder(ray: Raycaster): number {
    return (ray.intersectObjects(this.piles)[0]?.object.userData.k as number | undefined) ?? -1;
  }

  private showDerivation(): void {
    this.ctx.overlay.find('[data-k]').textContent = String(this.focus);
    this.ctx.overlay.find('[data-derivation]').innerHTML = derivation(this.focus);
  }

  private recolor(animate: boolean): void {
    this.shade.forEach((c, k) => {
      const goal =
        this.step_ === 5 && k >= EXAM.passMark
          ? PALETTE.redPaper
          : this.step_ === 3 && k !== this.focus
            ? FADED
            : PALETTE.paper;
      gsap.to(c, { r: goal.r, g: goal.g, b: goal.b, duration: animate ? 0.6 : 0, overwrite: true });
    });
  }

  private readonly at = new Vector3();
  private readonly turn = new Quaternion();
  private readonly flutter = new Quaternion();
  private readonly tilt = new Euler();
  private readonly landed = SCORES.map(() => 0);

  private arrange(time: number): void {
    const { t, landed } = this;
    landed.fill(0);
    const back = t.pick * 3;
    this.sheets.mesh.castShadow = t.fall > 0; // havadaki duvar masaya kesik gölge düşürmesin
    for (let i = 0; i < this.grains.length; i++) {
      const g = this.grains[i]!;
      const u = MathUtils.clamp((t.fall - g.start) / 0.28, 0, 1);
      let scale = 1;
      let bend = 0;
      if (u >= 1) {
        this.at.copy(g.rest.at);
        this.turn.copy(g.rest.turn);
        landed[g.score]!++;
      } else {
        const over = MathUtils.smootherstep(u, 0, 0.6);
        const down = MathUtils.clamp((u - 0.45) / 0.55, 0, 1) ** 1.5;
        const wave = Math.sin(time * 0.8 + g.wall.x * 0.35 + g.wall.y * 0.22) * 0.14 * (1 - over);
        const loose = Math.sin(Math.PI * Math.min(1, u * 1.04));
        this.at.lerpVectors(g.wall, g.rest.at, over);
        this.at.y = MathUtils.lerp(g.wall.y + loose * 1.6, g.rest.at.y, down);
        this.at.z += wave - back * (1 - over);
        this.at.x += Math.sin(u * 9 + g.swing) * loose * 0.35;
        this.turn.slerpQuaternions(g.wallTurn, g.rest.turn, MathUtils.smoothstep(u, 0.15, 0.95));
        this.tilt.set(Math.sin(u * 11 + g.swing) * loose * 0.5, 0, Math.cos(u * 8 + g.swing) * loose * 0.4);
        this.turn.multiply(this.flutter.setFromEuler(this.tilt));
        scale = MathUtils.lerp(WALL_SCALE, 1, over);
        bend = loose * 0.45 * Math.sin(u * 13 + g.swing);
        if (i === this.hovered && u === 0) {
          this.at.z += 0.9;
          scale *= 2.6;
        }
      }
      if (i === this.picked && t.pick > 0 && u === 0) {
        this.at.lerp(HERO, t.pick);
        this.turn.slerp(HERO_TURN, t.pick);
        scale = MathUtils.lerp(scale, 1.7, t.pick);
        this.sheets.setGrade(i, t.grade);
        this.sheets.tint(i, PALETTE.paper);
      } else {
        this.sheets.setGrade(i, 0);
        this.sheets.tint(i, u >= 1 ? this.shade[g.score]! : this.mix(t.pick));
      }
      this.sheets.place(i, this.at, this.turn, scale, bend);
    }
    this.sheets.commit();
  }

  private readonly mixed = new Color();
  private mix = (amount: number): Color => this.mixed.copy(PALETTE.paper).lerp(FADED, amount * 0.7);

  private annotate(): void {
    const { t, step_ } = this;
    const piled = step_ >= 2;
    SCORES.forEach((k) => {
      const top = this.tops[k]!;
      const n = this.landed[k]!;
      top.on = piled && n > 0;
      top.at.set(pileX(k), n * THICKNESS + 0.12, 0);
      const text = step_ >= 4 ? formatPercent(value(scoreDistribution[k]!), 1) : String(n);
      if (top.el.textContent !== text) top.el.textContent = text;
      top.el.classList.toggle('pass', step_ === 5 && k >= EXAM.passMark);
      top.el.classList.toggle('faint', step_ === 3 && k !== this.focus);
      this.feet[k]!.on = piled;
      this.feet[k]!.el.classList.toggle('pass', step_ === 5 && k >= EXAM.passMark);
    });
    const score = this.grains[this.picked]!.score;
    const html = `${tex(`X(\\text{kâğıt}) = ${score}`)}`;
    if (this.result.el.dataset.score !== String(score)) {
      this.result.el.dataset.score = String(score);
      this.result.el.innerHTML = html;
    }
    this.result.on = step_ === 1 && t.grade > 0.95;
    this.result.at.copy(HERO).add(RESULT_OFFSET);
  }
}

const HERO = new Vector3(0, 4.7, 11);
const RESULT_OFFSET = new Vector3(0, -2.15, 0);
const HERO_TURN = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));
const FADED = PALETTE.paper.clone().lerp(PALETTE.desk, 0.75);

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
