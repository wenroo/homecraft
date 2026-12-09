import { CanvasTexture, SRGBColorSpace } from 'three';

export async function loadImage(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export function sampleTexture(image, rect) {
  const canvas = document.createElement('canvas');
  const [, , width, height] = rect;
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(image, ...rect, 0, 0, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
