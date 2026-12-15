import { CircleGeometry, type Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, TorusGeometry } from 'three';

/** Masaya bırakılmış çember: Venn şemasında bir olayın sınırı. Elips de olabilir. */
export class Hoop {
  readonly group = new Group();
  readonly area: Mesh;
  private readonly fill: MeshBasicMaterial;
  private readonly rim: MeshStandardMaterial;

  constructor(color: Color, height = 0.1) {
    this.rim = new MeshStandardMaterial({ color, roughness: 0.6 });
    const ring = new Mesh(new TorusGeometry(1, 0.013, 12, 120), this.rim);
    ring.scale.z = height / 0.026;
    ring.castShadow = true;
    this.fill = new MeshBasicMaterial({ color, transparent: true, opacity: 0.06, depthWrite: false, side: DoubleSide });
    this.area = new Mesh(new CircleGeometry(1, 80), this.fill);
    this.area.position.z = 0.01;
    const flat = new Group();
    flat.rotation.x = -Math.PI / 2;
    flat.add(ring, this.area);
    this.group.add(flat);
    this.group.position.y = height / 2;
  }

  set(x: number, z: number, rx: number, rz = rx): void {
    this.group.position.x = x;
    this.group.position.z = z;
    this.group.scale.set(Math.max(rx, 0.001), 1, Math.max(rz, 0.001));
    this.group.visible = rx > 0.02;
  }

  shade(opacity: number, color?: Color): void {
    this.fill.opacity = opacity;
    if (color) this.fill.color.copy(color);
  }

  color(c: Color): void {
    this.rim.color.copy(c);
    this.fill.color.copy(c);
  }
}
