import { CanvasTexture, SRGBColorSpace } from 'three';

const images = new Map();

export function loadImage(url) {
  if (images.has(url)) return images.get(url);
  const image = new Image();
  image.src = url;
  const pending = image.decode().then(() => image).catch((error) => {
    images.delete(url);
    throw error;
  });
  images.set(url, pending);
  return pending;
}

export function sampleTexture(image, rect = [0, 0, image.width, image.height]) {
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
