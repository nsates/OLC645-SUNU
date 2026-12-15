import gsap from 'gsap';
import { Euler, MathUtils, Quaternion, Vector3, type Raycaster } from 'three';
import { PALETTE } from '../core/palette';
import type { View } from '../core/rig';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { tex } from '../core/tex';
import { EXAM, SHEET_COUNT } from '../math/probability';
import { InkLines } from '../props/ink';
import { Sheets } from '../props/sheets';
import { WALL_SCALE, WALL_VIEW, wallPose } from '../props/wall';

export const carpma: SceneDefinition = {
  no: 5,
  title: 'Çarpma ilkesi',
  steps: 3,
  enter: (ctx) => new Carpma(ctx),
};

const { questions: Q, options: O } = EXAM;
const power = (n: number): number => O ** n;
const times = (n: number): string => Array<number>(n).fill(O).join(' \\cdot ');

const html = `
  <section class="column" data-on="0">
    <h2>Bir soru: ${O} farklı kâğıt</h2>
    <p>Tek soruluk sınavda A, B, C ya da D işaretlenir.</p>
    <p class="ask">Bir soru daha eklenirse kaç farklı kâğıt olur?</p>
  </section>
  <section class="column" data-on="1">
    <h2>İki soru: ${O} çarpı ${O}</h2>
    <p>İlk cevabın her biri, ikinci cevabın ${O} seçeneğiyle eşleşir.</p>
    <p class="formula">${tex(`${times(2)} = ${power(2)}`)}</p>
    <p class="ask">Beş soruda kaç olur?</p>
  </section>
  <section class="column" data-on="2">
    <h2>Beş soru: ${SHEET_COUNT} farklı kâğıt</h2>
    <p class="formula">${tex(`${times(Q)} = ${O}^${Q} = ${SHEET_COUNT}`)}</p>
    <p><strong>Çarpma ilkesi:</strong> Her kümeden birer eleman alınarak yapılabilecek sıralıların sayısı, eleman sayılarının çarpımıdır.</p>
    <p class="formula">${tex('n_1 \\cdot n_2 \\cdot \\ldots \\cdot n_K')}</p>
  </section>`;

/** Dal uçlarının merkezden uzaklığı ve kâğıtların ölçeği, düzeye göre. */
const RADIUS = [0, 1.5, 3.05, 4.15, 4.85, 5.3];
const SCALE = [0, 0.52, 0.36, 0.155, 0.055, 0.022];
const CENTRE = new Vector3(0, 4.9, 0);
const VIEWS: readonly View[] = [
  { from: [-3.2, 6.6, 10.5], look: [0, 4.9, 0], shift: [0.2, 0] },
  { from: [-4.4, 7.6, 15.5], look: [0, 4.9, -0.6], shift: [0.205, 0] },
];

interface Node {
  level: number;
  code: number;
  at: Vector3;
  wall: Vector3;
  wallTurn: Quaternion;
}

class Carpma implements SceneInstance {
  private readonly nodes: Node[] = [];
  private readonly sheets: Sheets;
  private readonly branches: InkLines[] = [];
  /** grow: kaçıncı düzeye kadar dallandı (0-5), wall: yaprakların duvara dizilmesi */
  private readonly t = { grow: 0, wall: 0 };
  private hovered = -1;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    ctx.overlay.mount(html);
    for (let level = 1; level <= Q; level++) {
      const n = power(level);
      const twigs: [Vector3, Vector3][] = [];
      for (let i = 0; i < n; i++) {
        const at = spot(level, i);
        // En anlamlı basamak ilk sorudur: aynı dalın çocukları yan yana dursun.
        let code = 0;
        for (let q = 0; q < level; q++) code += (Math.floor(i / O ** (level - 1 - q)) % O) * O ** q;
        this.nodes.push({ level, code, at, ...wallPose(code) });
        // Çizgiler kâğıtların arkasından geçer.
        twigs.push([behind(level === 1 ? CENTRE : spot(level - 1, Math.floor(i / O))), behind(at)]);
      }
      this.branches.push(new InkLines(twigs, { color: PALETTE.graphite, width: [5, 3.4, 2, 1.1, 0.6][level - 1]! }));
    }
    this.sheets = new Sheets(this.nodes.map((n) => ({ code: n.code, key: 0 })), 0.02);
    this.nodes.forEach((n, i) => this.sheets.setRows(i, n.level));
    this.sheets.mesh.castShadow = false;
    ctx.group.add(this.sheets.mesh, ...this.branches.map((b) => b.mesh));
  }

  step(step: number, animate: boolean): void {
    const was = this.step_;
    this.step_ = step;
    const { t } = this;
    gsap.killTweensOf(t);
    this.ctx.rig.to(VIEWS[step] ?? WALL_VIEW, animate ? (step === 2 ? 3.4 : 1.5) : 0);
    if (step < 2) {
      gsap.to(t, { wall: 0, duration: animate ? 0.7 : 0 });
      gsap.to(t, { grow: step + 1, duration: animate ? (was > step ? 0.9 : 1.1) : 0, ease: 'power2.inOut', delay: animate && was === 0 && step === 0 ? 0.3 : 0 });
    } else if (animate && was < 2) {
      gsap.to(t, { grow: Q, duration: 3.4, ease: 'none' });
      gsap.to(t, { wall: 1, duration: 2.6, delay: 3.5, ease: 'none' });
    } else {
      gsap.to(t, { grow: Q, wall: 1, duration: 0 });
    }
  }

  hover(ray: Raycaster): boolean {
    this.hovered = this.t.wall < 1 ? -1 : (ray.intersectObject(this.sheets.mesh)[0]?.instanceId ?? -1);
    return false;
  }

  exit(): void {
    gsap.killTweensOf(this.t);
  }

  private readonly at = new Vector3();
  private readonly turn = new Quaternion();

  update(_dt: number, time: number): void {
    const { t } = this;
    this.branches.forEach((b, l) => b.grow(MathUtils.smoothstep(t.grow, l, l + 1) * (1 - MathUtils.smoothstep(t.wall, 0.1, 0.5))));
    this.nodes.forEach((n, i) => {
      const born = MathUtils.smoothstep(t.grow, n.level - 0.45, n.level);
      let scale = SCALE[n.level]! * born;
      this.at.copy(n.at);
      this.turn.copy(FACING);
      if (n.level < Q) scale *= 1 - MathUtils.smoothstep(t.wall, 0.1, 0.5);
      else if (t.wall > 0) {
        const u = MathUtils.smootherstep(t.wall * 1.5 - (((i * 0.618) % 1) * 0.5), 0, 1);
        this.at.lerp(n.wall, u);
        this.at.z += Math.sin(Math.PI * u) * 2.5 + Math.sin(time * 0.8 + n.wall.x * 0.35 + n.wall.y * 0.22) * 0.14 * u;
        this.turn.slerp(n.wallTurn, u);
        scale = MathUtils.lerp(scale, WALL_SCALE, MathUtils.smoothstep(t.wall, 0, 0.3));
        if (i === this.hovered) {
          this.at.z += 0.9;
          scale *= 2.6;
        }
      }
      this.sheets.place(i, this.at, this.turn, scale);
    });
    this.sheets.commit();
  }
}

const behind = (p: Vector3): Vector3 => new Vector3(p.x, p.y, p.z - 0.12);
const FACING = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));

/** Dallar saat yönünde, tepeden başlayarak açılır; her düzey biraz geride durur. */
function spot(level: number, i: number): Vector3 {
  const angle = Math.PI / 2 + Math.PI / 4 - ((i + 0.5) / power(level)) * Math.PI * 2;
  const r = RADIUS[level]!;
  return new Vector3(Math.cos(angle) * r, CENTRE.y + Math.sin(angle) * r, -(level - 1) * 0.55);
}
