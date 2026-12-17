import gsap from 'gsap';
import qrcode from 'qrcode-generator';
import { Euler, Group, MathUtils, Quaternion, Vector3 } from 'three';
import { PALETTE } from '../core/palette';
import { IDLE, type SceneContext, type SceneDefinition, type SceneInstance } from '../core/scene';
import { EXAM } from '../math/probability';
import { Envelope } from '../props/envelope';
import { AnswerForm } from '../props/form';
import { pencil } from '../props/pencil';
import { Sheets } from '../props/sheets';

const ENVELOPE_AT = new Vector3(17, 2.75, 0);
const MAX_FLYING = 60;
/** Yazarken kalem arkaya ve sağa yatar; kâğıdı izleyiciden saklamaz. */
const WRITING = { lean: 0.7, turn: 0, pitch: -0.5 };

export const kapak: SceneDefinition = {
  no: 1,
  title: 'Kapak ve kör sınav',
  steps: 3,
  activity: (step) => (step === 0 ? IDLE : { kind: 'test', open: step === 1 }),
  enter: (ctx) => new Kapak(ctx),
};

const html = `
  <header class="cover" data-on="0">
    <h1>Şans<br />Sınavı</h1>
    <p class="topic">Olasılık</p>
    <p class="who"><strong>Enes Miraç Ateş, Bensu Karacan</strong><br />
      OLC 645 Eğitim İstatistiği, Prof. Dr. Nuri Doğan<br />
      Hacettepe Üniversitesi<br />Eğitimde Ölçme ve Değerlendirme</p>
  </header>
  <section class="column" data-on="1">
    <h2>Hiç çalışmadan bu sınavı geçebilir miyim?</h2>
    <p>${EXAM.questions} soru, ${EXAM.options} seçenek, soru metni yok. Geçmek için en az ${EXAM.passMark} doğru gerekiyor.</p>
    <div class="join">
      <div class="qr"></div>
      <div>
        <p class="url"></p>
        <p class="count"><b data-joined>0</b> kişi katıldı</p>
        <p class="count"><b data-done>0</b> kâğıt teslim edildi</p>
      </div>
    </div>
  </section>
  <section class="column" data-on="2">
    <h2>Puanlar mühürlendi.</h2>
    <p>Zarfı açmadan önce cevabı hesaplayacağız.</p>
    <p class="ask">Sizce sınıfın yüzde kaçı geçti?</p>
  </section>`;

class Kapak implements SceneInstance {
  private readonly form = new AnswerForm();
  private readonly pen = new Group();
  private readonly envelope = new Envelope();
  private readonly flying = new Sheets(
    Array.from({ length: MAX_FLYING }, (_, i) => ({ code: (i * 367 + 91) % 1024, key: 0 })),
    0.02,
  );
  /** pack: kâğıtlar zarfa girer, open: kapak, stamp: mum mühür */
  private readonly seal = { pack: 0, open: 1, stamp: 0 };
  private readonly penPose = { x: 0, y: 0, z: 0, lean: 0, turn: 0, pitch: 0 };
  private sealing: gsap.core.Timeline | null = null;
  private filled = 0;
  private writing = false;
  private shownUrl: string | null | undefined;
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    ctx.overlay.mount(html);
    this.form.group.rotation.y = -0.16;
    this.pen.add(pencil());
    this.form.group.add(this.pen);
    this.envelope.group.position.copy(ENVELOPE_AT);
    this.envelope.group.rotation.set(-0.08, -0.2, 0);
    this.envelope.group.add(this.flying.mesh);
    ctx.group.add(this.form.group, this.envelope.group);
    this.fillInstantly(ctx.live.people.length);
    this.people();
  }

  step(step: number, animate: boolean): void {
    const d = animate ? 1.5 : 0;
    this.step_ = step;
    if (step === 0) this.ctx.rig.to({ from: [-2.2, 8.2, 10.4], look: [0.2, 0, 0.3], shift: [0.2, -0.02] }, d);
    if (step === 1) this.ctx.rig.to({ from: [0.6, 14.2, 7.6], look: [0, 0, 0.1], shift: [0.21, 0] }, d);
    if (step === 2) {
      const { x } = ENVELOPE_AT;
      this.ctx.rig.to({ from: [x - 1.2, 5.2, 14.5], look: [x, 2.7, 0], shift: [0.19, 0] }, d);
    }
    this.restPen(step, animate);
    this.runSeal(step === 2, animate);
    this.people();
  }

  people(): void {
    const { live, overlay } = this.ctx;
    const { people } = live;
    const done = people.filter((p) => p.done).length;
    overlay.find('[data-joined]').textContent = String(people.length);
    overlay.find('[data-done]').textContent = String(done);
    this.envelope.label(this.step_ === 2 ? done : 0);
    people.forEach((p, i) => this.form.color(i, p.simulated ? PALETTE.carbon : PALETTE.graphite));
    if (people.length < this.filled) this.fillInstantly(people.length);

    const url = live.simulated ? null : live.joinUrl;
    if (url !== this.shownUrl) {
      this.shownUrl = url;
      overlay.find('.qr').innerHTML = url ? qr(url) : '';
      overlay.find('.qr').hidden = !url;
      // Elle yazılacak adres tireden değil, yalnızca noktadan önce bölünsün.
      overlay.find('.url').innerHTML = url
        ? new URL(url).host.replace(/\.?[^.]+/g, '<wbr><span>$&</span>')
        : 'Telefon bağlantısı yok. Sınıf simüle ediliyor.';
    }
  }

  update(_dt: number, time: number): void {
    if (!this.writing && this.step_ === 1 && this.filled < this.ctx.live.people.length) this.writeNext();

    const { penPose: p, seal } = this;
    this.pen.position.set(p.x, p.y, p.z);
    this.pen.rotation.set(p.pitch, p.turn, -p.lean);

    const { envelope } = this;
    envelope.group.position.y = ENVELOPE_AT.y + Math.sin(time * 0.9) * 0.05;
    envelope.setOpen(seal.open);
    envelope.seal.visible = seal.stamp > 0;
    envelope.seal.position.z = 0.36 + (1 - seal.stamp) * 3;
    envelope.seal.scale.setScalar(1 + (1 - seal.stamp) * 0.5);
    this.flyPapers();
  }

  exit(): void {
    this.sealing?.kill();
    gsap.killTweensOf([this.penPose, this.seal]);
  }

  /* ---------- Kâğıttaki daireler ---------- */

  private fillInstantly(n: number): void {
    for (let i = 0; i < this.form.capacity; i++) this.form.fill(i, i < n ? 1 : 0);
    this.filled = n;
  }

  /** Kalem sıradaki daireye sıçrar ve karalar. Yığılma varsa birkaç daire birden dolar. */
  private writeNext(): void {
    const backlog = this.ctx.live.people.length - this.filled;
    const batch = Math.max(1, Math.ceil(backlog / 4));
    const first = this.filled;
    this.filled += batch;
    this.writing = true;

    const last = this.form.spot((this.filled - 1) % this.form.capacity);
    const hop = backlog > 3 ? 0.16 : 0.3;
    const { penPose: p } = this;
    const tl = gsap.timeline({ onComplete: () => (this.writing = false) });
    tl.to(p, { x: last.x, z: last.z, ...WRITING, duration: hop, ease: 'power2.inOut' }, 0)
      .to(p, { y: 0.55, duration: hop / 2, ease: 'power2.out' }, 0)
      .to(p, { y: 0.04, duration: hop / 2, ease: 'power2.in' }, hop / 2)
      .to(p, { x: last.x + 0.07, duration: 0.05, yoyo: true, repeat: 5 }, hop);
    for (let i = first; i < this.filled; i++) {
      const o = { v: 0 };
      tl.to(o, { v: 1, duration: 0.34, ease: 'none', onUpdate: () => this.form.fill(i, o.v) }, hop + (i - first) * 0.03);
    }
    tl.to(p, { y: 0.3, duration: 0.2 }, '>-0.02');
  }

  /** Kapakta kalem kâğıdın üstünde yatar, sınavda hazır bekler, zarfta kadrajın dışına çekilir. */
  private restPen(step: number, animate: boolean): void {
    if (this.writing && step === 1) return;
    const pose =
      step === 0
        ? { x: -1.5, y: 0.2, z: 3.1, lean: Math.PI / 2 - 0.03, turn: 0.62, pitch: 0.77 }
        : { x: step === 1 ? -2.75 : -10, y: 0.5, z: -0.6, ...WRITING };
    gsap.to(this.penPose, { ...pose, duration: animate ? 1.1 : 0, ease: 'power2.inOut', overwrite: true });
  }

  /* ---------- Mühür ---------- */

  private runSeal(closed: boolean, animate: boolean): void {
    this.sealing?.kill();
    const { seal } = this;
    if (!animate) {
      Object.assign(seal, closed ? { pack: 1, open: 0, stamp: 1 } : { pack: 0, open: 1, stamp: 0 });
      return;
    }
    this.sealing = closed
      ? gsap
          .timeline({ delay: 0.7 })
          .to(seal, { pack: 1, duration: 2.6, ease: 'none' })
          .to(seal, { open: 0, duration: 0.7, ease: 'power2.inOut' }, '+=0.1')
          .to(seal, { stamp: 1, duration: 0.38, ease: 'power4.in' }, '+=0.15')
      : gsap.timeline().to(seal, { pack: 0, open: 1, stamp: 0, duration: 0.6 });
  }

  private readonly at = new Vector3();
  private readonly turn = new Quaternion();
  private readonly tilt = new Euler();

  private flyPapers(): void {
    const done = Math.min(MAX_FLYING, this.ctx.live.people.filter((p) => p.done).length);
    const { mouth } = this.envelope;
    for (let i = 0; i < MAX_FLYING; i++) {
      const start = (i / Math.max(1, done)) * 0.62;
      const t = MathUtils.clamp((this.seal.pack - start) / 0.38, 0, 1);
      const visible = i < done && t > 0;
      const wild = ((i * 0.618) % 1) - 0.5;
      const arrive = MathUtils.smootherstep(t, 0, 0.62);
      const drop = MathUtils.smootherstep(t, 0.55, 1);
      this.at.set(
        MathUtils.lerp(wild * 6, mouth.x + wild * 1.4, arrive),
        MathUtils.lerp(8 + wild * 2, mouth.y + 1.7, arrive) - drop * 3.65 + wild * 0.2,
        MathUtils.lerp(3.5 + wild * 3, mouth.z, arrive),
      );
      const loose = 1 - arrive;
      this.tilt.set(Math.PI / 2 + loose * (1.3 + wild), loose * 2.2 * wild, loose * 2 + wild * 0.12);
      this.flying.place(i, this.at, this.turn.setFromEuler(this.tilt), visible ? 1.2 : 0, loose * 0.5);
    }
    this.flying.commit();
  }
}

function qr(url: string): string {
  const code = qrcode(0, 'M');
  code.addData(url);
  code.make();
  return code.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}
