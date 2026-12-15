import gsap from 'gsap';
import {
  BoxGeometry,
  EdgesGeometry,
  Euler,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  Vector3,
} from 'three';
import type { Label } from '../core/overlay';
import { PALETTE } from '../core/palette';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import type { Paper, Person } from '../live/protocol';
import {
  codeFromSheet,
  EXAM,
  formatNumber,
  formatPercent,
  histogramOf,
  passProbability,
  scoreDistribution,
  SCORES,
  scoreSheet,
  value,
} from '../math/probability';
import { Envelope } from '../props/envelope';
import { pileX, PILES_VIEW, restingPose, theoryHeight, TOTAL_HEIGHT } from '../props/piles';
import { SHEET, Sheets } from '../props/sheets';

export const muhur: SceneDefinition = {
  no: 11,
  title: 'Mühür açılıyor',
  steps: 3,
  activity: (step) => (step === 0 ? { kind: 'test', open: false } : { kind: 'reveal' }),
  enter: (ctx) => new Muhur(ctx),
};

const CLOSE_UP = new Vector3(0, 3.4, 9);
const POURING = new Vector3(2.6, 8.6, -1.6);

/** Mührün düşmeden önce çatladığı an. */
const SNAP = 0.25;
/** En yüksek yığının sığacağı yükseklik; üstünde sayısı da görünmeli. */
const MAX_HEIGHT = 7.2;

const pPass = value(passProbability);
/** Çok küçük beklentiler "0" diye yuvarlanmasın. */
const expected = (x: number): string => formatNumber(x, x < 0.1 ? 2 : 1);

const html = `
  <section class="column" data-on="0">
    <h2>Şimdi zarfı açalım</h2>
    <p>Kurama göre şansla geçme olasılığı ${formatPercent(pPass)}.</p>
    <p data-expect></p>
  </section>
  <section class="column" data-on="1">
    <h2>Sınıfın puanları</h2>
    <ul class="legend">
      <li><i class="frame"></i>Kuramın beklediği yükseklik</li>
      <li><i class="real"></i>Sınıftan bir kâğıt</li>
      <li data-sim><i class="sim"></i>Simüle öğrenci</li>
    </ul>
  </section>
  <section class="column" data-on="2">
    <h2 data-verdict></h2>
    <table class="dist marked">
      <thead><tr><th scope="col">Doğru</th><th scope="col">Sınıf</th><th scope="col">Beklenen</th></tr></thead>
      <tbody data-rows></tbody>
    </table>
    <p data-rate></p>
    <p>Küçük bir sınıfta oran oynar. Deney sayısı arttıkça kuramdaki değere yaklaşır.</p>
  </section>`;

interface Slab {
  paper: Paper;
  score: number;
  simulated: boolean;
  rest: { at: Vector3; turn: Quaternion };
  start: number;
  swing: number;
}

class Muhur implements SceneInstance {
  private readonly envelope = new Envelope();
  private readonly frames: { box: Mesh; lines: LineSegments }[] = [];
  private readonly tops: Label[] = [];
  private readonly feet: Label[] = [];
  private sheets: Sheets | null = null;
  private slabs: Slab[] = [];
  private thickness = 1;
  /** Çerçevelerin ve yığınların ortak düşey ölçeği; küçük sınıfta bir yığın taşmasın diye küçülür. */
  private scale = 1;
  /** crack: mühür kırılır, open: kapak, travel: zarf yığınların üstüne gider, pour: kâğıtlar dökülür */
  private readonly t = { crack: 0, open: 0, travel: 0, pour: 0, leave: 0, frame: 0 };
  private timeline: gsap.core.Timeline | null = null;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group } = ctx;
    overlay.mount(html);
    group.add(this.envelope.group);

    for (const k of SCORES) {
      const h = theoryHeight(k);
      const passing = k >= EXAM.passMark;
      const geometry = new BoxGeometry(SHEET.w * 1.14, h, SHEET.l * 1.1).translate(0, h / 2, 0);
      const color = passing ? PALETTE.red : PALETTE.graphite;
      const box = new Mesh(geometry, new MeshBasicMaterial({ color, transparent: true, opacity: 0.07, depthWrite: false }));
      const lines = new LineSegments(new EdgesGeometry(geometry), new LineBasicMaterial({ color, transparent: true }));
      for (const o of [box, lines]) o.position.x = pileX(k);
      group.add(box, lines);
      this.frames.push({ box, lines });

      const foot = overlay.label(passing ? 'bin pass' : 'bin', `<span>${k}</span>`);
      foot.at.set(pileX(k), 0, SHEET.l / 2 + 0.2);
      this.feet.push(foot);
      this.tops.push(overlay.label(passing ? 'tally pass' : 'tally'));
    }
  }

  step(step: number, animate: boolean): void {
    const was = this.step_;
    this.step_ = step;
    const { rig } = this.ctx;
    const { t } = this;
    this.timeline?.kill();
    gsap.killTweensOf(t);

    if (step === 0) {
      rig.to({ from: [-1.6, 4.4, 23], look: [0, 3.3, 9], shift: [0.2, 0] }, animate ? 1.4 : 0);
      gsap.to(t, { crack: 0, open: 0, travel: 0, pour: 0, leave: 0, frame: 0, duration: animate ? 0.9 : 0 });
    } else if (step === 1 && was === 0 && animate) {
      this.timeline = gsap
        .timeline()
        .to(t, { crack: SNAP, duration: 0.3, ease: 'back.out(4)' })
        .to(t, { crack: 1, duration: 1, ease: 'none' }, 0.75)
        .to(t, { open: 1, duration: 0.9, ease: 'power2.inOut' }, 1.05)
        .add(() => rig.to(PILES_VIEW, 1.9), 2)
        .to(t, { travel: 1, duration: 1.8, ease: 'power3.inOut' }, 2.05)
        .to(t, { frame: 1, duration: 1.2, ease: 'power2.out' }, 3.1)
        .to(t, { pour: 1, duration: 5, ease: 'none' }, 3.7)
        .to(t, { leave: 1, duration: 1.2, ease: 'power2.in' }, 7.7);
    } else {
      rig.to(PILES_VIEW, animate ? 1.4 : 0);
      gsap.to(t, { crack: 1, open: 1, travel: 1, pour: 1, leave: 1, frame: 1, duration: animate ? 0.8 : 0 });
    }
    this.people();
  }

  people(): void {
    const { live, overlay } = this.ctx;
    const done = live.people.filter((p) => p.done);
    this.envelope.label(done.length);
    overlay.find('[data-expect]').textContent =
      done.length > 0
        ? `Zarfta ${done.length} kâğıt var; yaklaşık ${formatNumber(done.length * pPass, 1)} kişinin geçmesi beklenir.`
        : 'Zarf boş. E tuşu simüle öğrenci ekler.';

    const opened = done.filter((p) => p.paper);
    if (this.step_ > 0 && this.changed(opened)) this.build(opened);
    this.report();
  }

  update(_dt: number, time: number): void {
    const { t, envelope } = this;
    const { group, halves, seal } = envelope;
    envelope.setOpen(t.open);
    group.position.lerpVectors(CLOSE_UP, POURING, t.travel);
    group.position.y += Math.sin(Math.PI * t.travel) * 2 + Math.sin(time * 0.9) * 0.05 + t.leave * 9;
    group.rotation.set(-0.06 + t.travel * 0.1, -0.12 * (1 - t.travel), t.travel * 2.75);
    group.scale.setScalar(1 - t.travel * 0.35);
    group.visible = t.leave < 1;

    // Mum ortadan kırılır, iki parça ayrı yönlere düşer.
    const fall = Math.max(0, t.crack - SNAP) / (1 - SNAP);
    halves.forEach((half, i) => {
      const side = i ? 1 : -1;
      half.position.set(side * (Math.min(t.crack, SNAP) * 0.35 + fall * 0.9), -5.5 * fall * fall, fall * 1.6);
      half.rotation.set(fall * 2.2, side * fall * 1.5, -side * (t.crack * 0.25 + fall * 1.8));
    });
    seal.visible = t.crack < 1;

    for (const { box, lines } of this.frames) {
      box.scale.y = lines.scale.y = Math.max(0.0001, t.frame * this.scale);
      box.visible = lines.visible = t.frame > 0.01;
    }
    this.pour();
  }

  exit(): void {
    this.timeline?.kill();
    gsap.killTweensOf(this.t);
  }

  /* ---------- Sınıfın kâğıtları ---------- */

  private signature = '';

  private changed(opened: readonly Person[]): boolean {
    const next = opened.map((p) => `${p.simulated ? 's' : 'g'}${p.seat}:${p.paper!.answers.join('')}`).join();
    if (next === this.signature) return false;
    this.signature = next;
    return true;
  }

  private build(opened: readonly Person[]): void {
    if (this.sheets) {
      this.ctx.group.remove(this.sheets.mesh);
      this.sheets.mesh.geometry.dispose();
      this.sheets.mesh.dispose();
      this.sheets = null;
    }
    this.slabs = [];
    if (opened.length === 0) return;

    // Yükseklik oran olsun: sınıfın tamamı, 1024 kâğıdın tamamı kadar yüksek.
    const counts = histogramOf(opened.map((p) => scoreSheet(p.paper!.answers, p.paper!.key)));
    const tallest = Math.max(...counts) / opened.length;
    this.scale = Math.min(1, MAX_HEIGHT / (tallest * TOTAL_HEIGHT));
    this.thickness = (TOTAL_HEIGHT * this.scale) / opened.length;
    const level = SCORES.map(() => 0);
    const order = opened.map((p) => ({ p, r: Math.random() })).sort((a, b) => a.r - b.r);
    this.slabs = order.map(({ p }, i) => {
      const paper = p.paper!;
      const score = scoreSheet(paper.answers, paper.key);
      return {
        paper,
        score,
        simulated: p.simulated === true,
        rest: restingPose(score, level[score]!++, this.thickness, 0.6),
        start: (i / opened.length) * 0.7,
        swing: Math.random() * 6.3,
      };
    });
    const sheets = new Sheets(
      this.slabs.map((s) => ({ code: codeFromSheet(s.paper.answers), key: codeFromSheet(s.paper.key) })),
      this.thickness * 0.94,
    );
    this.slabs.forEach((s, i) => {
      sheets.tint(i, s.simulated ? PALETTE.carbonPaper : PALETTE.paper);
      sheets.setGrade(i, 1);
    });
    this.sheets = sheets;
    this.ctx.group.add(sheets.mesh);
  }

  private readonly at = new Vector3();
  private readonly from = new Vector3();
  private readonly turn = new Quaternion();
  private readonly tilt = new Euler();
  private readonly flutter = new Quaternion();

  private pour(): void {
    const counts = SCORES.map(() => 0);
    const { mouth, group } = this.envelope;
    this.from.set(mouth.x, mouth.y - 0.6, mouth.z).applyMatrix4(group.matrixWorld);
    this.slabs.forEach((s, i) => {
      const u = MathUtils.clamp((this.t.pour - s.start) / 0.3, 0, 1);
      if (u >= 1) counts[s.score]!++;
      const across = MathUtils.smootherstep(u, 0, 0.7);
      const loose = Math.sin(Math.PI * u);
      this.at.lerpVectors(this.from, s.rest.at, across);
      this.at.y = MathUtils.lerp(this.from.y, s.rest.at.y, u * u) + loose * 0.7;
      this.turn.copy(s.rest.turn);
      this.tilt.set(loose * Math.sin(u * 7 + s.swing) * 0.9, loose * 0.8, loose * Math.cos(u * 6 + s.swing) * 0.9);
      this.turn.multiply(this.flutter.setFromEuler(this.tilt));
      this.sheets!.place(i, this.at, this.turn, u > 0 ? MathUtils.lerp(0.4, 1, across) : 0);
    });
    this.sheets?.commit();

    SCORES.forEach((k) => {
      const on = this.t.frame > 0.6;
      this.feet[k]!.on = on;
      const top = this.tops[k]!;
      top.on = on && this.t.pour > 0;
      top.at.set(pileX(k), counts[k]! * this.thickness + 0.12, 0);
      const text = String(counts[k]);
      if (top.el.textContent !== text) top.el.textContent = text;
    });
  }

  /* ---------- Sonuç ---------- */

  private report(): void {
    const { overlay } = this.ctx;
    const n = this.slabs.length;
    const counts = histogramOf(this.slabs.map((s) => s.score));
    const passed = counts.slice(EXAM.passMark).reduce((a, b) => a + b, 0);
    overlay.find('[data-sim]').hidden = !this.slabs.some((s) => s.simulated);
    overlay.find('[data-verdict]').textContent = passed > 0 ? `${passed} kişi geçti` : 'Kimse geçemedi';
    overlay.find('[data-rows]').innerHTML = SCORES.map(
      (k) => `<tr class="${k >= EXAM.passMark ? 'pass' : ''}"><th scope="row">${k}</th><td>${counts[k]}</td>
        <td>${expected(n * value(scoreDistribution[k]!))}</td></tr>`,
    ).join('');
    overlay.find('[data-rate]').innerHTML = n
      ? `Geçenlerin oranı <strong>${formatPercent(passed / n)}</strong>, kuramın söylediği <strong>${formatPercent(pPass)}</strong>.`
      : '';
  }
}
