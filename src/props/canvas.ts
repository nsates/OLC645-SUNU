import { CanvasTexture, SRGBColorSpace } from 'three';

/** Baskı: kâğıt üzerindeki yazılar tuvale çizilip dokuya dönüşür. */
export function printed(
  width: number,
  height: number,
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

export const font = (weight: number, px: number, stretch = 'condensed'): string =>
  `${stretch} ${weight} ${px}px "Archivo Variable"`;

/** Kâğıt lifi: pürüzlülük için gri gürültü. */
export function grain(size = 256, strength = 26): CanvasTexture {
  return printed(size, size, (c) => {
    const img = c.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (Math.random() - 0.5) * strength;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  });
}
