import gsap from 'gsap';
import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Plane,
  Vector3,
  type Raycaster,
} from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { tex } from '../core/tex';
import { GPA, GPA_EDGES, GPA_MAX, GPA_TOTAL, gpaBetween, gpaDensity, gpaHistogram } from '../math/continuous';
import { formatNumber } from '../math/probability';
import { InkLines } from '../props/ink';
import { AreaSolid } from '../props/solid';

export const surekli: SceneDefinition = {
  no: 12,
  title: 'Sürekli dağılım',
  steps: 3,
  enter: (ctx) => new Surekli(ctx),
};

/** Kitaptaki örnek aralık: 2,25 ile 2,55 arasında 7 öğrenci */
const CLASS = GPA_EDGES.indexOf(2.25);
const [A0, B0] = [GPA_EDGES[CLASS]!, GPA_EDGES[CLASS + 1]!];
const share = GPA.counts[CLASS]! / GPA_TOTAL;

const two = (x: number): string =>
  new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);
const math = (x: number): string => two(x).replace(',', '{,}');

const html = `
  <section class="column" data-on="0">
    <h2>Her değişken sayılamaz</h2>
    <p>Doğru sayısı 0, 1, 2… diye sayılır: <strong>kesikli</strong>. Not ortalamasında iki değerin arasında hep bir değer daha vardır: <strong>sürekli</strong>.</p>
    <p>${GPA_TOTAL} öğrencinin ${GPA.counts[CLASS]}’si ${two(A0)} ile ${two(B0)} arasında:</p>
    <p class="formula">${tex(`\\frac{${GPA.counts[CLASS]}}{${GPA_TOTAL}} = ${math(share)}`)}</p>
  </section>
  <section class="column" data-on="1">
    <h2>Sütunlar eğriye dönüşür</h2>
    <p>Altındaki toplam alan 1 olacak biçimde çizilen bu eğriye <strong>olasılık yoğunluk fonksiyonu</strong> denir.</p>
    <p>Aralıkların alanı değişmedi: ${two(A0)} ile ${two(B0)} arası hâlâ ${two(share)}.</p>
    <p class="ask">Ortalaması tam 2,50 olan birini seçme olasılığı kaçtır?</p>
  </section>
  <section class="column" data-on="2">
    <h2>Olasılık artık bir alandır</h2>
    <p class="formula live">${tex('P(a \\le X \\le b) = \\int_a^b f(X)\\,dX')}</p>
    <p class="formula live" data-area></p>
    <p data-remark></p>
    <p class="hint">Kırmızı uçları sürükle.</p>
  </section>`;

const DEPTH = 1.7;
const WIDTH = 10.4;
const SCALE_X = WIDTH / (GPA_MAX - GPA.min);
/** Bir öğrencinin sütundaki kalınlığı */
const SLAB = 0.58;
/** Yoğunluktan yüksekliğe: histogram, öğrenci yığınlarıyla aynı boyda kalsın. */
const SCALE_Y = SLAB * GPA_TOTAL * GPA.width;

const toX = (gpa: number): number => (gpa - (GPA.min + GPA_MAX) / 2) * SCALE_X;
const toGpa = (x: number): number => x / SCALE_X + (GPA.min + GPA_MAX) / 2;

class Surekli implements SceneInstance {
  private readonly slabs: InstancedMesh;
  private readonly body = new AreaSolid(420, DEPTH, PALETTE.paper);
  private readonly slice = new AreaSolid(140, DEPTH + 0.03, PALETTE.red);
  private readonly axis: InkLines;
  private readonly ticks: Label[];
  private readonly handles: [Group, Group];
  private readonly values: [Label, Label];
  private readonly range = { a: A0, b: B0 };
  private readonly t = { smooth: 0, slice: 0 };
  private held: 'a' | 'b' | null = null;
  private written = '';
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group, rig } = ctx;
    overlay.mount(html);
    this.slabs = studentSlabs();
    const front = DEPTH / 2 + 0.25;
    this.axis = new InkLines(
      [
        [new Vector3(toX(GPA.min) - 0.35, 0, front), new Vector3(toX(GPA_MAX) + 0.35, 0, front)],
        ...GPA_EDGES.map((e): [Vector3, Vector3] => [new Vector3(toX(e), 0, front), new Vector3(toX(e), 0, front + 0.3)]),
      ],
      { color: PALETTE.graphite, width: 3 },
    );
    this.ticks = GPA_EDGES.map((e) => {
      const l = overlay.label('tick', two(e));
      l.at.set(toX(e), 0, front + 0.42);
      return l;
    });
    this.handles = [handle(), handle()];
    this.values = [overlay.label('note red'), overlay.label('note red')];
    group.add(this.slabs, this.body.mesh, this.slice.mesh, this.axis.mesh, ...this.handles);
    rig.to({ from: [0, 8.8, 21.6], look: [0, 2.5, 0], shift: [0.21, 0] }, 0);
  }

  step(step: number, animate: boolean): void {
    this.step_ = step;
    this.held = null;
    if (step < 2) Object.assign(this.range, { a: A0, b: B0 });
    gsap.killTweensOf(this.t);
    gsap.to(this.t, { smooth: step >= 1 ? 1 : 0, duration: animate ? 2 : 0, ease: 'power2.inOut', delay: animate && step === 1 ? 0.4 : 0 });
    gsap.to(this.t, { slice: step === 2 ? 1 : 0, duration: animate ? 0.8 : 0, ease: 'power2.out' });
  }

  grab(ray: Raycaster): boolean {
    this.held = this.handleUnder(ray);
    return this.held !== null;
  }

  drag(ray: Raycaster): void {
    const p = ray.ray.intersectPlane(FRONT, this.point);
    if (!p || !this.held) return;
    const gpa = MathUtils.clamp(Math.round(toGpa(p.x) * 100) / 100, GPA.min, GPA_MAX);
    if (this.held === 'a') this.range.a = Math.min(gpa, this.range.b);
    else this.range.b = Math.max(gpa, this.range.a);
  }

  drop(): void {
    this.held = null;
  }

  hover(ray: Raycaster): boolean {
    return this.handleUnder(ray) !== null;
  }

  update(): void {
    const { t, range } = this;
    const height = (x: number): number => {
      const gpa = toGpa(x);
      return MathUtils.lerp(gpaHistogram(gpa), gpaDensity(gpa), t.smooth) * SCALE_Y;
    };
    this.slabs.visible = t.smooth === 0;
    this.body.mesh.visible = !this.slabs.visible;
    if (this.body.mesh.visible) this.body.shape(toX(GPA.min), toX(GPA_MAX), height);

    this.axis.grow(1);
    this.ticks.forEach((l) => (l.on = true));

    const [a, b] = [toX(range.a), toX(range.b)];
    this.slice.mesh.visible = t.slice > 0 && b > a;
    if (this.slice.mesh.visible) this.slice.shape(a, b, (x) => height(x) * t.slice + 0.015);

    ([a, b] as const).forEach((x, i) => {
      const h = this.handles[i]!;
      h.visible = t.slice > 0.02;
      h.position.set(x, 0, DEPTH / 2 + 0.12);
      h.scale.setScalar(t.slice);
      const value = i ? range.b : range.a;
      const label = this.values[i]!;
      label.on = t.slice > 0.9;
      // Uçlar birbirine yaklaşınca etiketler üst üste binmesin.
      const apart = Math.max(0, 1.5 - (b - a)) / 2;
      label.at.set(x + (i ? apart : -apart), POST + 0.5, DEPTH / 2 + 0.12);
      const text = `${i ? 'b' : 'a'} = ${two(value)}`;
      if (label.el.textContent !== text) label.el.textContent = text;
    });
    if (this.step_ === 2) this.write();
  }

  exit(): void {
    gsap.killTweensOf(this.t);
  }

  private readonly point = new Vector3();

  private write(): void {
    const { a, b } = this.range;
    const key = `${a}-${b}`;
    if (key === this.written) return;
    this.written = key;
    const area = gpaBetween(a, b);
    this.ctx.overlay.find('[data-area]').innerHTML = tex(`P(${math(a)} \\le X \\le ${math(b)}) = ${a === b ? 0 : math(area)}`);
    this.ctx.overlay.find('[data-remark]').textContent =
      a === b
        ? 'Tek bir noktanın alanı yoktur. Sürekli değişkende tek bir değerin olasılığı 0’dır.'
        : a === GPA.min && b === GPA_MAX
          ? 'Bütün değerler içeride: toplam olasılık 1.'
          : `${GPA_TOTAL} öğrenciden yaklaşık ${formatNumber(area * GPA_TOTAL, 0)} kişi bu aralıkta.`;
  }

  private handleUnder(ray: Raycaster): 'a' | 'b' | null {
    if (this.step_ !== 2) return null;
    const hits = ray.intersectObjects(this.handles, true);
    if (!hits.length) return null;
    // Uçlar üst üsteyse, hareket edebilecek olanı tut.
    const { a, b } = this.range;
    if (a === b) return a >= GPA_MAX ? 'a' : 'b';
    return hits[0]!.object.parent === this.handles[0] ? 'a' : 'b';
  }
}

const POST = 4.9;
const FRONT = new Plane(new Vector3(0, 0, 1), -(DEPTH / 2 + 0.12));

/** Tutamaç: kırmızı kalem gibi bir çubuk; görünmeyen geniş gövdesi yakalamayı kolaylaştırır. */
function handle(): Group {
  const g = new Group();
  const red = new MeshStandardMaterial({ color: PALETTE.red, roughness: 0.45 });
  const post = new Mesh(new CylinderGeometry(0.05, 0.05, POST, 12).translate(0, POST / 2, 0), red);
  const tip = new Mesh(new ConeGeometry(0.24, 0.5, 24).translate(0, 0.25, 0), red);
  const knob = new Mesh(new CylinderGeometry(0.2, 0.2, 0.34, 24).translate(0, POST, 0), red);
  for (const m of [post, tip, knob]) m.castShadow = true;
  const reach = new Mesh(new BoxGeometry(0.75, POST + 0.8, 0.5).translate(0, POST / 2, 0), new MeshStandardMaterial({ visible: false }));
  g.add(post, tip, knob, reach);
  return g;
}

/** Her öğrenci bir kâğıt kalınlığında; sütunlar kişi kişi sayılabilsin. */
function studentSlabs(): InstancedMesh {
  const geometry = new BoxGeometry(GPA.width * SCALE_X - 0.02, SLAB * 0.94, DEPTH);
  const mesh = new InstancedMesh(geometry, new MeshStandardMaterial({ roughness: 0.94 }), GPA_TOTAL);
  const tint = new Color();
  let i = 0;
  GPA.counts.forEach((n, c) => {
    for (let level = 0; level < n; level++, i++) {
      const x = toX(GPA_EDGES[c]! + GPA.width / 2);
      mesh.setMatrixAt(i, new Matrix4().makeTranslation(x, (level + 0.5) * SLAB, 0));
      mesh.setColorAt(i, c === CLASS ? PALETTE.redPaper : tint.copy(PALETTE.paper).multiplyScalar(level % 2 ? 0.96 : 1));
    }
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
