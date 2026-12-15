import {
  type CanvasTexture,
  type Color,
  DoubleSide,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  type Quaternion,
  type Vector3,
} from 'three';
import { PALETTE } from '../core/palette';
import { font, printed } from './canvas';

export const TAG = { w: 1.5, h: 0.68 } as const;

const GRID = 8;
const CELL = { w: 256, h: 116 };

/** Üzerinde bir sıralama yazan küçük kâğıtlar. +z yönüne bakar. */
export class Tags {
  readonly mesh: InstancedMesh;
  private readonly dummy = new Object3D();

  constructor(texts: readonly string[]) {
    const rows = Math.ceil(texts.length / GRID);
    const geometry = new PlaneGeometry(TAG.w, TAG.h);
    const cells = texts.flatMap((_, i) => [(i % GRID) / GRID, 1 - (Math.floor(i / GRID) + 1) / rows]);
    geometry.setAttribute('aCell', new InstancedBufferAttribute(Float32Array.from(cells), 2));

    const material = new MeshStandardMaterial({ map: atlas(texts, rows), roughness: 0.94, side: DoubleSide });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aCell;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = aCell + uv / vec2(${GRID}., ${rows}.);`);
    };
    this.mesh = new InstancedMesh(geometry, material, texts.length);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    texts.forEach((_, i) => this.mesh.setColorAt(i, PALETTE.paper));
  }

  place(i: number, at: Vector3, turn: Quaternion, scale = 1): void {
    this.dummy.position.copy(at);
    this.dummy.quaternion.copy(turn);
    this.dummy.scale.setScalar(scale);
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

function atlas(texts: readonly string[], rows: number): CanvasTexture {
  return printed(GRID * CELL.w, rows * CELL.h, (c, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2b2d31';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = font(800, 84);
    texts.forEach((text, i) => {
      const x = (i % GRID) * CELL.w;
      const y = Math.floor(i / GRID) * CELL.h;
      [...text].forEach((ch, j) => c.fillText(ch, x + CELL.w * (0.25 + j * 0.25), y + CELL.h * 0.54));
    });
  });
}
