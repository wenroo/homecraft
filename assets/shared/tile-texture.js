import * as THREE from 'three';

export function createTileTexture({
  wallW, wallH, baseColor, groutColor,
  vSeams, hSeams, sample, groutWidth = 2.5,
}) {
  const pxPerMm = 0.8; // 高清分辨率
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(wallW * pxPerMm);
  canvas.height = Math.round(wallH * pxPerMm);
  const ctx = canvas.getContext('2d');

  // 基础底色
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (sample) {
    const { image, rect: [sourceX, sourceY, sourceW, sourceH], width: sourceWidth = 600, height: sourceHeight = 1200 } = sample;
    const columns = [0, ...vSeams.filter((x) => x > 0 && x < wallW), wallW];
    const rows = [0, ...hSeams.filter((y) => y > 0 && y < wallH), wallH];
    // 按源砖的实际规格取纹理，裁砖沿用同一比例。
    for (let col = 1; col < columns.length; col++) {
      const x = columns[col - 1];
      const width = columns[col] - x;
      for (let row = 1; row < rows.length; row++) {
        const y = rows[row - 1];
        const height = rows[row] - y;
        ctx.drawImage(image, sourceX, sourceY,
          sourceW * Math.min(1, width / sourceWidth), sourceH * Math.min(1, height / sourceHeight),
          x * pxPerMm, (wallH - y - height) * pxPerMm, width * pxPerMm, height * pxPerMm);
      }
    }
  }

  // 总览可用更宽的示意线，保证缩小后仍能看到排缝。
  ctx.strokeStyle = groutColor;
  ctx.lineWidth = Math.max(2, groutWidth * pxPerMm);

  // 竖向美缝
  vSeams.forEach(mm => {
    const x = mm * pxPerMm;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  });

  // 横向美缝（Canvas Y 轴向下，从底部算起需反转）
  hSeams.forEach(mm => {
    const y = canvas.height - mm * pxPerMm;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
