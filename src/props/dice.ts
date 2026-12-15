import {
  type BufferGeometry,
  type CanvasTexture,
  type Color,
  DynamicDrawUsage,
  InstancedMesh,
  MeshPhysicalMaterial,
  Object3D,
  Quaternion,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE } from '../core/palette';
import { printed } from './canvas';

/** BoxGeometry yüz sırası (+x, -x, +y, -y, +z, -z) ve üzerlerindeki sayı; karşılıklı yüzler 7 eder. */
const SIDES: readonly { normal: Vector3; value: number }[] = [
  { normal: new Vector3(1, 0, 0), value: 3 },
  { normal: new Vector3(-1, 0, 0), value: 4 },
  { normal: new Vector3(0, 1, 0), value: 1 },
  { normal: new Vector3(0, -1, 0), value: 6 },
  { normal: new Vector3(0, 0, 1), value: 2 },
  { normal: new Vector3(0, 0, -1), value: 5 },
];
const UP = new Vector3(0, 1, 0);
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

const FRONT = new Vector3(0, 0, 1);

const bring = (value: number, to: Vector3): Quaternion =>
  new Quaternion().setFromUnitVectors(SIDES.find((s) => s.value === value)!.normal, to);

/** Verilen sayıyı üste getiren duruş; masaya yukarıdan bakılırken. `yaw` zarı biraz döndürür. */
export const showing = (value: number, yaw = 0): Quaternion =>
  new Quaternion().setFromAxisAngle(UP, yaw).multiply(bring(value, UP));

/** Verilen sayıyı izleyiciye çeviren duruş; üst üste dizilince yalnızca ön yüzler görünür. */
export const facing = (value: number): Quaternion => bring(value, FRONT);

/** Kenarı 1 birim olan zarlar, tek çizimde. */
export class Dice {
  readonly mesh: InstancedMesh;
  private readonly dummy = new Object3D();

  /** `smooth`: yakından görünen az sayıda zar için yuvarlak kenar; binlerce zar için kapalı. */
  constructor(count: number, smooth: boolean) {
    const geometry = onAtlas(new RoundedBoxGeometry(1, 1, 1, smooth ? 4 : 1, smooth ? 0.15 : 0.1));
    const material = new MeshPhysicalMaterial({
      map: faces(),
      roughness: 0.42,
      clearcoat: smooth ? 0.5 : 0,
      clearcoatRoughness: 0.3,
    });
    this.mesh = new InstancedMesh(geometry, material, count);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    for (let i = 0; i < count; i++) this.mesh.setColorAt(i, PALETTE.paper);
  }

  place(i: number, at: Vector3, turn: Quaternion, size = 1): void {
    this.dummy.position.copy(at);
    this.dummy.quaternion.copy(turn);
    this.dummy.scale.setScalar(size);
    this.dummy.updateMatrix();
    this.mesh.setMatrixAt(i, this.dummy.matrix);
  }

  tint(i: number, color: Color): void {
    this.mesh.setColorAt(i, color);
    this.mesh.instanceColor!.needsUpdate = true;
  }

  commit(): void {
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.boundingSphere = null;
  }
}

function onAtlas(g: BufferGeometry): BufferGeometry {
  const uv = g.getAttribute('uv');
  const perSide = uv.count / SIDES.length;
  for (let i = 0; i < uv.count; i++) {
    const { value } = SIDES[Math.floor(i / perSide)]!;
    uv.setX(i, (value - 1 + uv.getX(i)) / 6);
  }
  return g;
}

function faces(): CanvasTexture {
  const S = 192;
  return printed(S * 6, S, (c, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2b2d31';
    PIPS.forEach((pips, v) => {
      for (const p of pips) {
        c.beginPath();
        c.arc(v * S + S * (0.26 + (p % 3) * 0.24), S * (0.26 + Math.floor(p / 3) * 0.24), S * 0.09, 0, Math.PI * 2);
        c.fill();
      }
    });
  });
}
