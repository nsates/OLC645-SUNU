import gsap from 'gsap';
import { MathUtils, PerspectiveCamera, Spherical, Vector3 } from 'three';

export interface View {
  from: [number, number, number];
  look: [number, number, number];
  /** Konunun ekran merkezinden kayması; genişliğin/yüksekliğin oranı. Yazıya yer açar. */
  shift?: [number, number];
}

const REFERENCE_ASPECT = 16 / 9;

/**
 * Kamera: sahneler bakış verir, sunucu fareyle biraz çevirebilir. Sonraki adımda
 * fareyle yapılan oynama kendiliğinden sıfırlanır.
 */
export class CameraRig {
  readonly camera = new PerspectiveCamera(30, REFERENCE_ASPECT, 0.1, 200);
  readonly look = new Vector3();
  private readonly s = { px: 0, py: 5, pz: 20, tx: 0, ty: 0, tz: 0, sx: 0, sy: 0 };
  private readonly nudge = { yaw: 0, pitch: 0, zoom: 1 };
  private readonly eased = { yaw: 0, pitch: 0, zoom: 1 };
  private readonly offset = new Vector3();
  private readonly sph = new Spherical();
  private size = { w: 1, h: 1 };

  resize(w: number, h: number): void {
    this.size = { w, h };
    this.camera.aspect = w / h;
  }

  to(view: View, duration = 1.4): void {
    const [px, py, pz] = view.from;
    const [tx, ty, tz] = view.look;
    const [sx, sy] = view.shift ?? [0, 0];
    this.release();
    gsap.to(this.s, { px, py, pz, tx, ty, tz, sx, sy, duration, ease: 'power3.inOut', overwrite: true });
  }

  drag(dx: number, dy: number): void {
    this.nudge.yaw = MathUtils.clamp(this.nudge.yaw - dx * 0.004, -0.9, 0.9);
    this.nudge.pitch = MathUtils.clamp(this.nudge.pitch - dy * 0.003, -0.5, 0.5);
  }

  zoom(delta: number): void {
    this.nudge.zoom = MathUtils.clamp(this.nudge.zoom * Math.exp(delta * 0.001), 0.45, 1.5);
  }

  release(): void {
    Object.assign(this.nudge, { yaw: 0, pitch: 0, zoom: 1 });
  }

  update(dt: number): void {
    const k = 1 - Math.exp(-dt * 8);
    this.eased.yaw += (this.nudge.yaw - this.eased.yaw) * k;
    this.eased.pitch += (this.nudge.pitch - this.eased.pitch) * k;
    this.eased.zoom += (this.nudge.zoom - this.eased.zoom) * k;

    const { s, camera } = this;
    this.look.set(s.tx, s.ty, s.tz);
    this.sph.setFromVector3(this.offset.set(s.px, s.py, s.pz).sub(this.look));
    this.sph.theta += this.eased.yaw;
    this.sph.phi = MathUtils.clamp(this.sph.phi + this.eased.pitch, 0.08, 1.54);
    // Dar ekranda (4:3 projektör) geri çekil ki yanlar kesilmesin.
    this.sph.radius *= this.eased.zoom * Math.max(1, REFERENCE_ASPECT / camera.aspect);
    camera.position.setFromSpherical(this.sph).add(this.look);
    camera.lookAt(this.look);
    const { w, h } = this.size;
    camera.setViewOffset(w, h, -s.sx * w, s.sy * h, w, h);
    camera.updateMatrixWorld();
  }
}
