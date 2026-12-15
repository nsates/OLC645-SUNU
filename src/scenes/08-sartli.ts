import gsap from 'gsap';
import { Color } from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import { PollPanel } from '../core/poll';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { frac, tex } from '../core/tex';
import { formatNumber, TABLE_7_2, tableProbabilities, value } from '../math/probability';
import { Figures } from '../props/figures';
import { Hoop } from '../props/hoop';

export const sartli: SceneDefinition = {
  no: 8,
  title: 'Şartlı olasılık',
  steps: 6,
  activity: (step) => (step === 0 ? { kind: 'idle' } : { kind: 'poll', id: 'sart', open: step === 1 }),
  enter: (ctx) => new Sartli(ctx),
};

const T = TABLE_7_2;
const P = tableProbabilities();
const smokers = T.both + T.onlyA;
const ill = T.both + T.onlyB;
const decimal = (x: number): string => formatNumber(x, 2).replace(',', '{,}');

const table = `
  <table class="dist cross">
    <thead><tr><td></td><th scope="col" class="a">Sigara içer (${tex('A')})</th><th scope="col">İçmez</th><th scope="col">Toplam</th></tr></thead>
    <tbody>
      <tr class="b"><th scope="row">Kanser var (${tex('B')})</th><td class="a">${T.both}</td><td>${T.onlyB}</td><td>${ill}</td></tr>
      <tr><th scope="row">Kanser yok</th><td class="a">${T.onlyA}</td><td>${T.neither}</td><td>${T.onlyA + T.neither}</td></tr>
    </tbody>
    <tfoot><tr><th scope="row">Toplam</th><td class="a">${smokers}</td><td>${P.total - smokers}</td><td>${P.total}</td></tr></tfoot>
  </table>`;

const html = `
  <section class="column" data-on="0">
    <h2>${P.total} kişi, iki özellik</h2>
    ${table}
    <ul class="legend">
      <li><i class="dot dark"></i>Sigara içer</li>
      <li><i class="dot light"></i>Sigara içmez</li>
      <li><i class="dot ring"></i>Kanser var</li>
    </ul>
    <p class="hint">Sayılar kitaptaki hipotetik tablodan.</p>
  </section>
  <section class="column" data-on="1">
    <h2>Hangisi daha büyük?</h2>
    ${table}
    <div data-poll></div>
  </section>
  <section class="column" data-on="2">
    <h2>Şart: sigara içiyor</h2>
    <p>Artık yalnızca ${smokers} kişiye bakıyoruz. Bu alt kümeye <strong>indirgenmiş örnek uzay</strong> denir.</p>
    <p>Bu ${smokers} kişinin ${T.both}’si kanser:</p>
    <p class="formula">${tex(`P(B|A) = ${frac(P.pBgivenA)} \\approx ${decimal(value(P.pBgivenA))}`)}</p>
  </section>
  <section class="column" data-on="3">
    <h2>Şart: kanser hastası</h2>
    <p>Örnek uzay bu kez ${ill} kişiye indi.</p>
    <p>Bu ${ill} kişinin ${T.both}’si sigara içiyor:</p>
    <p class="formula">${tex(`P(A|B) = ${frac(P.pAgivenB)} \\approx ${decimal(value(P.pAgivenB))}`)}</p>
  </section>
  <section class="column" data-on="4">
    <h2>Aynı ${T.both} kişi, farklı payda</h2>
    <div data-poll-result></div>
    <div class="pair">
      <p class="formula">${tex('P(B|A) = \\frac{P(A \\cap B)}{P(A)}')}</p>
      <p class="formula">${tex('P(A|B) = \\frac{P(A \\cap B)}{P(B)}')}</p>
    </div>
  </section>
  <section class="column" data-on="5">
    <h2>İkisi birden: çarpım</h2>
    <p>Şartlı olasılığın tanımında içler dışlar çarpımı yapılırsa:</p>
    <p class="formula">${tex('P(A \\cap B) = P(A) \\cdot P(B|A)')}</p>
    <p class="formula">${tex(`${frac(P.pA)} \\cdot ${frac(P.pBgivenA)} = ${frac(P.pBoth)}`)}</p>
    <p class="ask">A olayı B’yi hiç etkilemeseydi bu çarpım nasıl yazılırdı?</p>
  </section>`;

interface Person {
  smokes: boolean;
  ill: boolean;
  /** Kendi alt grubundaki sırası */
  rank: number;
  grid: [number, number];
}

interface Pose {
  x: number;
  z: number;
  size: number;
}

const RINGS = {
  both: { a: { x: -1.6, r: 3.4 }, b: { x: 2.1, r: 2.5 } },
  a: { x: 0, r: 3.3 },
  b: { x: 0, r: 2.5 },
};

class Sartli implements SceneInstance {
  private readonly people_: Person[];
  private readonly poses: Pose[];
  private readonly figures: Figures;
  private readonly hoopA = new Hoop(PALETTE.graphite);
  private readonly hoopB = new Hoop(PALETTE.red);
  private readonly names: { A: Label; B: Label };
  private readonly open: PollPanel;
  private readonly closed: PollPanel;
  private readonly t = { ax: 0, ar: 0, bx: 0, br: 0 };

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group, rig } = ctx;
    overlay.mount(html);
    this.people_ = crowd();
    this.figures = new Figures(this.people_.length);
    this.people_.forEach((p, i) => this.figures.paint(i, p.smokes ? SMOKER : NON_SMOKER));
    this.poses = this.people_.map((p) => ({ x: p.grid[0], z: p.grid[1], size: 1 }));
    group.add(this.figures.bodies, this.figures.bands, this.hoopA.group, this.hoopB.group);
    this.hoopA.shade(0.06);
    this.hoopB.shade(0.08);
    this.names = { A: overlay.label('set', tex('A')), B: overlay.label('set red', tex('B')) };
    this.open = new PollPanel(overlay.find('[data-poll]'), 'sart');
    this.closed = new PollPanel(overlay.find('[data-poll-result]'), 'sart');
    rig.to({ from: [0, 17.4, 13.4], look: [0, 0, 0.2], shift: [0.215, 0] }, 0);
  }

  step(step: number, animate: boolean): void {
    const d = animate ? 1.1 : 0;
    this.people_.forEach((p, i) => {
      const goal = this.goal(p, step);
      const pose = this.poses[i]!;
      const leaving = goal.size === 0;
      gsap.killTweensOf(pose);
      // Şartı sağlamayanlar önce çekilir, kalanlar sonra toplanır.
      if (leaving) gsap.to(pose, { size: 0, duration: d * 0.5, delay: animate ? (i % 10) * 0.02 : 0, ease: 'power2.in' });
      else gsap.to(pose, { ...goal, duration: d, delay: animate && step >= 2 ? 0.35 : 0, ease: 'power2.inOut' });
    });
    const rings = { ax: 0, ar: 0, bx: 0, br: 0 };
    if (step === 2) Object.assign(rings, { ax: RINGS.a.x, ar: RINGS.a.r });
    if (step === 3) Object.assign(rings, { bx: RINGS.b.x, br: RINGS.b.r });
    if (step >= 4) Object.assign(rings, { ax: RINGS.both.a.x, ar: RINGS.both.a.r, bx: RINGS.both.b.x, br: RINGS.both.b.r });
    gsap.to(this.t, { ...rings, duration: d, delay: animate && step >= 2 ? 0.35 : 0, ease: 'power3.inOut', overwrite: true });
    this.people();
  }

  people(): void {
    const { people } = this.ctx.live;
    this.open.update(people, false);
    this.closed.update(people, true);
  }

  update(): void {
    this.people_.forEach((p, i) => {
      const { x, z, size } = this.poses[i]!;
      this.figures.place(i, x, 0, z, size * 1.12, p.ill);
    });
    this.figures.commit();
    const { t } = this;
    this.hoopA.set(t.ax, 0, t.ar);
    this.hoopB.set(t.bx, 0, t.br);
    this.names.A.on = t.ar > 1.5;
    this.names.A.at.set(t.ax - t.ar * 0.8, 0, -t.ar * 0.8 - 0.3);
    this.names.B.on = t.br > 1.5;
    this.names.B.at.set(t.bx + t.br * 0.85, 0, -t.br * 0.8 - 0.3);
  }

  exit(): void {
    gsap.killTweensOf([this.t, ...this.poses]);
  }

  private goal(p: Person, step: number): Pose {
    const both = p.smokes && p.ill;
    const gone: Pose = { x: p.grid[0], z: p.grid[1], size: 0 };
    if (step <= 1) return { x: p.grid[0], z: p.grid[1], size: 1 };
    if (step === 2) {
      if (!p.smokes) return gone;
      return both ? { ...cluster(p.rank, T.both, 0, 1.25), size: 1 } : { ...cluster(p.rank, T.onlyA, 0, -1.05), size: 1 };
    }
    if (step === 3) {
      if (!p.ill) return gone;
      return both ? { ...cluster(p.rank, T.both, 0, -0.45), size: 1 } : { x: -0.5 + p.rank, z: 1.5, size: 1 };
    }
    if (!p.smokes && !p.ill) return gone;
    if (both) return { ...cluster(p.rank, T.both, 0.75, 0, 2, 0.8), size: 1 };
    return p.smokes ? { ...cluster(p.rank, T.onlyA, -2.7, 0, 3, 0.85), size: 1 } : { x: 3.2, z: -0.5 + p.rank, size: 1 };
  }
}

const SMOKER = new Color('#3b3e44');
const NON_SMOKER = new Color('#f6efdc');

/** n kişiyi sıra sıra, ortalanmış bir küme hâlinde dizer. */
function cluster(rank: number, n: number, x: number, z: number, columns = 4, gap = 0.98): { x: number; z: number } {
  const row = Math.floor(rank / columns);
  const inRow = Math.min(columns, n - row * columns);
  const rows = Math.ceil(n / columns);
  return { x: x + ((rank % columns) - (inRow - 1) / 2) * gap, z: z + (row - (rows - 1) / 2) * gap };
}

/** Tablo 7.2'deki 100 kişi, 10×10 düzende karışık dururlar. Karışım her açılışta aynıdır. */
function crowd(): Person[] {
  const kinds = [
    ...Array<[boolean, boolean]>(T.both).fill([true, true]),
    ...Array<[boolean, boolean]>(T.onlyA).fill([true, false]),
    ...Array<[boolean, boolean]>(T.onlyB).fill([false, true]),
    ...Array<[boolean, boolean]>(T.neither).fill([false, false]),
  ];
  const ranks = new Map<string, number>();
  return kinds.map(([smokes, isIll], i) => {
    const key = `${smokes}${isIll}`;
    const rank = ranks.get(key) ?? 0;
    ranks.set(key, rank + 1);
    const cell = (i * 37 + 13) % 100; // 37 ile 100 aralarında asal: her kare bir kez dolar
    return { smokes, ill: isIll, rank, grid: [((cell % 10) - 4.5) * 0.96, (Math.floor(cell / 10) - 4.5) * 0.96] };
  });
}
