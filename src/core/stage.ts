import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PCFShadowMap,
  PMREMGenerator,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CameraRig } from './rig';

const LIGHT_OFFSET = new Vector3(-6, 12, 10.5);
const MAX_PIXEL_RATIO = 2;

/** Çizici, ışık ve sınav masası. Masa yalnızca gölge tutar; rengi sayfanın zemininden gelir. */
export class Stage {
  readonly scene = new Scene();
  readonly rig = new CameraRig();
  readonly renderer: WebGLRenderer;
  private readonly sun = new DirectionalLight('#fff4e2', 1.82);
  private pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  private slow = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.22;
    pmrem.dispose();

    const { sun } = this;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 8;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 });

    const desk = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ color: '#3a3426', opacity: 0.2 }));
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.012;
    desk.receiveShadow = true;

    this.scene.add(new HemisphereLight('#ffffff', '#e2d9c4', 0.92), sun, sun.target, desk);
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  render(dt: number): void {
    this.rig.update(dt);
    // Gölge haritası kamerayla birlikte yürür; kaydırma titremesin diye tam birimlere oturur.
    const { look } = this.rig;
    this.sun.target.position.set(Math.round(look.x), 0, Math.round(look.z));
    this.sun.position.copy(this.sun.target.position).add(LIGHT_OFFSET);
    this.renderer.render(this.scene, this.rig.camera);
    this.adapt(dt);
  }

  /** Zayıf ekran kartında çözünürlüğü düşürür, akıcılığı korur. */
  private adapt(dt: number): void {
    if (dt > 0.25) return; // sekme arka plandaydı
    this.slow = dt > 0.028 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow > 90 && this.pixelRatio > 0.8) {
      this.pixelRatio = Math.max(0.8, this.pixelRatio * 0.8);
      this.slow = 0;
      this.resize();
    }
  }

  private resize = (): void => {
    const { clientWidth: w, clientHeight: h } = document.documentElement;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(w, h, false);
    this.rig.resize(w, h);
  };
}
