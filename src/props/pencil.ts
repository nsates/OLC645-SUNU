import { CanvasTexture, ConeGeometry, CylinderGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';
import { PALETTE } from '../core/palette';
import { font, printed } from './canvas';

/** Siyah cilalı kurşun kalem. Ucu grubun başlangıç noktasında, gövdesi +y yönünde. */
export function pencil(): Group {
  const R = 0.17;
  const BODY = 5.2;
  const CONE = 0.62;
  const LEAD = 0.2;
  const g = new Group();

  const label: CanvasTexture = printed(2048, 256, (c, w, h) => {
    c.fillStyle = '#26282c';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9cfae';
    c.font = font(700, 46, 'expanded');
    c.textBaseline = 'middle';
    for (const y of [h / 12, h / 2 + h / 12]) c.fillText('ŞANS SINAVI   HB', w * 0.6, y);
  });
  label.rotation = Math.PI / 2;
  label.center.set(0.5, 0.5);

  const lacquer = new MeshPhysicalMaterial({ map: label, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const cream = new MeshPhysicalMaterial({ color: '#e9dfc2', roughness: 0.35, clearcoat: 0.8 });
  const wood = new MeshStandardMaterial({ color: PALETTE.wood, roughness: 0.85, flatShading: true });
  const lead = new MeshStandardMaterial({ color: '#3a3c40', roughness: 0.4, metalness: 0.35 });

  const add = (geometry: CylinderGeometry, material: MeshStandardMaterial, y: number): void => {
    const m = new Mesh(geometry, material);
    m.position.y = y;
    m.castShadow = true;
    g.add(m);
  };
  const tipR = (R * LEAD) / (LEAD + CONE);
  add(new ConeGeometry(tipR, LEAD, 12).rotateX(Math.PI) as CylinderGeometry, lead, LEAD / 2);
  add(new CylinderGeometry(R, tipR, CONE, 6), wood, LEAD + CONE / 2);
  add(new CylinderGeometry(R, R, BODY, 6).toNonIndexed() as CylinderGeometry, lacquer, LEAD + CONE + BODY / 2);
  add(new CylinderGeometry(R * 1.01, R * 1.01, 0.34, 6), cream, LEAD + CONE + BODY - 0.17);
  g.traverse((o) => o instanceof Mesh && o.geometry.computeVertexNormals());
  return g;
}
