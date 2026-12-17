import gsap from 'gsap';
import { Euler, MathUtils, Matrix4, Quaternion, Vector3, type Raycaster } from 'three';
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
  steps: 6,
  enter: (ctx) => new Carpma(ctx),
};

const { questions: Q, options: O } = EXAM;
const power = (n: number): number => O ** n;
const times = (n: number): string => Array<number>(n).fill(O).join(' \\cdot ');

const ladder = Array.from({ length: Q }, (_, k) => `<li data-on="${k}-${Q - 1}"><b>0</b><i></i></li>`).join('');

const html = `
  <section class="column tree" data-on="0">
    <h2>Bir soru: ${O} farklı kâğıt</h2>
    <p>Tek soruluk sınavda A, B, C ya da D işaretlenir.</p>
    <p class="ask">Bir soru daha eklenirse kaç farklı kâğıt olur?</p>
  </section>
  <section class="column tree" data-on="1">
    <h2>İki soru: ${O} çarpı ${O}</h2>
    <p>İlk cevabın her biri, ikinci cevabın ${O} seçeneğiyle eşleşir.</p>
    <p class="formula">${tex(`${times(2)} = ${power(2)}`)}</p>
    <p class="ask">Beş soruda kaç olur?</p>
  </section>
  <section class="column tree" data-on="2">
    <h2>Üç soru: ${power(3)} kâğıt</h2>
    <p>${power(2)} kâğıdın her biri yine ${O} dala ayrılır.</p>
    <p class="formula">${tex(`${times(3)} = ${power(3)}`)}</p>
  </section>
  <section class="column tree" data-on="3">
    <h2>Dört soru: ${power(4)} kâğıt</h2>
    <p>Her yeni soru kâğıt sayısını ${O} katına çıkarır.</p>
    <p class="formula">${tex(`${times(4)} = ${power(4)}`)}</p>
  </section>
  <section class="column tree" data-on="4-5">
    <h2>Beş soru: ${SHEET_COUNT} farklı kâğıt</h2>
    <p class="formula">${tex(`${times(Q)} = ${O}^${Q} = ${SHEET_COUNT}`)}</p>
    <p data-on="5"><strong>Çarpma ilkesi:</strong> Her kümeden birer eleman alınarak yapılabilecek sıralıların sayısı, eleman sayılarının çarpımıdır.</p>
    <p class="formula" data-on="5">${tex('n_1 \\cdot n_2 \\cdot \\ldots \\cdot n_K')}</p>
  </section>
  <ol class="ladder" data-on="0-${Q - 1}">${ladder}</ol>`;

/** Dal uçlarının merkezden uzaklığı ve kâğıtların ölçeği, düzeye göre. */
const RADIUS = [0, 1.5, 3.05, 4.15, 4.85, 5.3];
const SCALE = [0, 0.52, 0.36, 0.155, 0.055, 0.032];
/** Son düzeyin kâğıtları tek halkaya sığmaz; iki sıra halinde, dişli dururlar. */
const STAGGER = 0.24;
const CENTRE = new Vector3(0, 4.9, 0);
/**
 * Her adımda en dıştaki halkaya biraz daha yaklaşılır ve açı yatıklaşır: yeni kâğıtlar
 * okunacak kadar büyük, önceki halkalar ise arkada, kadrajda kalır.
 */
const VIEWS: readonly View[] = [
  { from: [-3.2, 6.6, 10.5], look: [0, 4.9, 0], shift: [0.2, 0] },
  { from: [-4.4, 7.6, 15.5], look: [0, 4.9, -0.6], shift: [0.205, 0] },
  { from: [-8.7, 11.85, 9.8], look: [-2.5, 6.35, -1.1], shift: [0.14, 0] },
  { from: [-7.95, 11.65, 4.7], look: [-2.6, 6.7, -1.65], shift: [0.17, 0.02] },
  { from: [-6.85, 10.8, 1.1], look: [-2.85, 7.3, -2.2], shift: [0.18, 0.04] },
];
/** Bir düzeyin kâğıtları saat yönünde, bu kadar sürede tek tek belirir. */
const SWEEP = [0, 1.1, 1.2, 1.7, 2.3, 3];
/** Merdivendeki en uzun çubuk, rem. */
const BAR = 30;

interface Node {
  level: number;
  /** Düzeydeki sırası, 0-1: saat yönündeki taramada ne zaman doğacağı */
  turn: number;
  code: number;
  at: Vector3;
  wall: Vector3;
  wallTurn: Quaternion;
}

class Carpma implements SceneInstance {
  private readonly nodes: Node[] = [];
  private readonly sheets: Sheets;
  private readonly branches: InkLines[] = [];
  private readonly rungs: { count: HTMLElement; bar: HTMLElement; shown: number }[];
  /** grow: kaçıncı düzeye kadar dallandı (0-5), wall: yaprakların duvara dizilmesi */
  private readonly t = { grow: 0, wall: 0 };
  private hovered = -1;

  constructor(private readonly ctx: SceneContext) {
    ctx.overlay.mount(html);
    this.rungs = [...ctx.overlay.find('.ladder').children].map((li) => ({
      count: li.querySelector('b')!,
      bar: li.querySelector('i')!,
      shown: -1,
    }));
    for (let level = 1; level <= Q; level++) {
      const n = power(level);
      const twigs: [Vector3, Vector3][] = [];
      for (let i = 0; i < n; i++) {
        const at = spot(level, i);
        // En anlamlı basamak ilk sorudur: aynı dalın çocukları yan yana dursun.
        let code = 0;
        for (let q = 0; q < level; q++) code += (Math.floor(i / O ** (level - 1 - q)) % O) * O ** q;
        this.nodes.push({ level, turn: (i + 0.5) / n, code, at, ...wallPose(code) });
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
    const { t } = this;
    gsap.killTweensOf(t);
    this.rungs.forEach((r, k) => r.count.parentElement!.classList.toggle('now', k === Math.min(step, Q - 1)));
    const walling = step === Q;
    this.ctx.rig.to(VIEWS[step] ?? WALL_VIEW, animate ? (walling ? 3.4 : 2) : 0);
    if (!animate) {
      gsap.set(t, { grow: Math.min(step + 1, Q), wall: walling ? 1 : 0 });
      return;
    }
    if (!walling) {
      const grow = step + 1;
      gsap.to(t, { wall: 0, duration: 0.7 });
      // İleride kâğıtlar teker teker doğar; geri dönüşte düzey hızla söner.
      const forward = grow > t.grow;
      let duration = 0;
      for (let l = Math.ceil(t.grow); l <= grow; l++) duration += forward ? SWEEP[l]! * (Math.min(grow, l) - Math.max(t.grow, l - 1)) : 0;
      gsap.to(t, {
        grow,
        duration: forward ? Math.max(duration, 0.3) : 0.9,
        ease: forward ? 'sine.inOut' : 'power2.inOut',
        delay: forward ? 0.35 : 0,
      });
    } else {
      const rest = Math.max(Q - t.grow, 0) * 1.4;
      gsap.to(t, { grow: Q, duration: rest, ease: 'none' });
      gsap.to(t, { wall: 1, duration: 2.6, delay: rest + 0.3, ease: 'none' });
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
  private readonly aim = new Matrix4();
  private readonly born = new Float32Array(SHEET_COUNT * 2);

  update(_dt: number, time: number): void {
    const { t } = this;
    const unbranch = 1 - MathUtils.smoothstep(t.wall, 0.1, 0.5);
    const counts = new Array<number>(Q + 1).fill(0);
    const eye = this.ctx.rig.camera.position;
    this.nodes.forEach((n, i) => {
      // Tarama: dal önce uzar, kâğıt ucunda biraz sonra açılır.
      const start = n.level - 1 + n.turn * 0.7;
      const born = MathUtils.smoothstep(t.grow, start + 0.1, start + 0.3);
      this.born[i] = MathUtils.smoothstep(t.grow, start, start + 0.2);
      counts[n.level]! += born > 0.5 ? 1 : 0;
      // Doğarken hafifçe taşar, sonra yerine oturur.
      let scale = SCALE[n.level]! * (born + Math.sin(Math.PI * born) * 0.35);
      this.at.copy(n.at);
      // Kâğıtlar kameraya döner: yatık bakışta da yüzleri görünür.
      this.turn.setFromRotationMatrix(this.aim.lookAt(eye, n.at, UP)).multiply(FACING);
      if (n.level < Q) scale *= unbranch;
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
    let first = 0;
    this.branches.forEach((b, l) => {
      const offset = first;
      first += power(l + 1);
      b.growEach((i) => this.born[offset + i]!, MathUtils.smoothstep(t.grow, l, l + 0.15) * unbranch);
    });
    this.rungs.forEach((r, k) => {
      const count = counts[k + 1]!;
      if (count === r.shown) return;
      r.shown = count;
      r.count.textContent = String(count);
      r.bar.style.width = `${(count / SHEET_COUNT) * BAR}rem`;
    });
  }
}

const behind = (p: Vector3): Vector3 => new Vector3(p.x, p.y, p.z - 0.12);
const FACING = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));
const UP = new Vector3(0, 1, 0);

/** Dallar saat yönünde, tepeden başlayarak açılır; her düzey biraz geride durur. */
function spot(level: number, i: number): Vector3 {
  const angle = Math.PI / 2 + Math.PI / 4 - ((i + 0.5) / power(level)) * Math.PI * 2;
  const r = RADIUS[level]! + (level === Q ? (i % 2 ? STAGGER : -STAGGER) : 0);
  return new Vector3(Math.cos(angle) * r, CENTRE.y + Math.sin(angle) * r, -(level - 1) * 0.55);
}
