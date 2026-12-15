import { type Color, CylinderGeometry, DynamicDrawUsage, InstancedMesh, LatheGeometry, MeshStandardMaterial, Object3D, Vector2 } from 'three';
import { PALETTE } from '../core/palette';

/** Piyon biçimli kişiler; tabanındaki halka bir özelliği gösterir. */
export class Figures {
  readonly bodies: InstancedMesh;
  readonly bands: InstancedMesh;
  private readonly dummy = new Object3D();

  constructor(count: number) {
    const outline: [number, number][] = [
      [0, 0], [0.33, 0], [0.34, 0.06], [0.3, 0.14], [0.2, 0.26], [0.15, 0.5], [0.14, 0.62], [0.2, 0.66], [0.2, 0.7], [0.12, 0.73],
    ];
    const head = Array.from({ length: 12 }, (_, i): [number, number] => {
      const a = -Math.PI / 2 + 0.62 + ((Math.PI - 0.62) * i) / 11;
      return [Math.max(0, Math.cos(a) * 0.2), 0.9 + Math.sin(a) * 0.2];
    });
    const body = new LatheGeometry([...outline, ...head].map(([x, y]) => new Vector2(x, y)), 20);
    const band = new CylinderGeometry(0.4, 0.4, 0.07, 28).translate(0, 0.035, 0);
    this.bodies = new InstancedMesh(body, new MeshStandardMaterial({ roughness: 0.55 }), count);
    this.bands = new InstancedMesh(band, new MeshStandardMaterial({ color: PALETTE.red, roughness: 0.6 }), count);
    for (const m of [this.bodies, this.bands]) {
      m.instanceMatrix.setUsage(DynamicDrawUsage);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
    }
  }

  paint(i: number, color: Color): void {
    this.bodies.setColorAt(i, color);
  }

  place(i: number, x: number, y: number, z: number, scale: number, banded: boolean): void {
    this.dummy.position.set(x, y, z);
    this.dummy.scale.setScalar(Math.max(scale, 0));
    this.dummy.updateMatrix();
    this.bodies.setMatrixAt(i, this.dummy.matrix);
    if (!banded) this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    this.bands.setMatrixAt(i, this.dummy.matrix);
  }

  commit(): void {
    for (const m of [this.bodies, this.bands]) m.instanceMatrix.needsUpdate = true;
  }
}
