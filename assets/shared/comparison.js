export async function createComparisonImage(scene, snapshots) {
  const width = 720;
  const previewHeight = 540;
  const padding = 30;
  const lineHeight = 32;
  const contentHeight = Math.max(...snapshots.map(({ lines }) => lines.length)) * lineHeight;

  const board = document.createElement('canvas');
  board.width = width * 2 + padding * 3;
  board.height = 170 + previewHeight + contentHeight;
  const ctx = board.getContext('2d');

  ctx.fillStyle = '#eef2ee';
  ctx.fillRect(0, 0, board.width, board.height);
  ctx.fillStyle = '#172826';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`${scene.room} · ${scene.title}方案对比`, padding, 51);

  snapshots.forEach(({ image, lines }, index) => {
    const x = padding + (width + padding) * index;
    const y = 126;
    ctx.fillStyle = '#172826';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(index === 0 ? '方案 A' : '方案 B', x, 108);

    ctx.fillStyle = '#101918';
    ctx.fillRect(x, y, width, previewHeight);
    const scale = Math.min(width / image.width, previewHeight / image.height);
    const w = image.width * scale;
    const h = image.height * scale;
    ctx.drawImage(image, x + (width - w) / 2, y + (previewHeight - h) / 2, w, h);

    ctx.fillStyle = '#172826';
    ctx.font = '22px sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, x, y + previewHeight + 34 + lineHeight * i, width));
  });

  const blob = await new Promise((resolve) => board.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('无法生成 PNG');
  return { blob, filename: `${scene.room}-${scene.title}-方案对比.png` };
}
