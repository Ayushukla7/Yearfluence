import type { LinkedInWrappedData } from '../types/wrapped.ts';

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (last.length > 3 && !text.endsWith(last)) {
      lines[maxLines - 1] = `${last.slice(0, -1)}…`;
    }
  }
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function downloadWrappedPosterPng(data: LinkedInWrappedData): void {
  const width = 1080;
  const height = 1620; // crisp 2:3 ratio matching Cleve-style LinkedIn cards
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm espresso -> amber gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#3a0d00');
  bgGrad.addColorStop(0.55, '#8e3b00');
  bgGrad.addColorStop(1, '#cf6200');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Outer gold frame
  ctx.strokeStyle = 'rgba(244, 244, 35, 0.72)';
  ctx.lineWidth = 4;
  roundRect(ctx, 46, 46, width - 92, height - 150, 34);
  ctx.stroke();

  // Header metadata
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '700 28px "M PLUS 1 Code", monospace';
  ctx.fillText('YEARFLUENCE', 88, 114);
  ctx.textAlign = 'right';
  ctx.fillText(`${data.year}`, width - 88, 114);
  ctx.textAlign = 'center';

  // RPG / Archetype Hero Title
  const titleGrad = ctx.createLinearGradient(0, 140, 0, 240);
  titleGrad.addColorStop(0, '#F4F423');
  titleGrad.addColorStop(1, '#FF9A06');
  ctx.fillStyle = titleGrad;
  ctx.font = '400 94px "Jersey 20", Impact, sans-serif';
  ctx.fillText(data.rpgCard.title, width / 2, 224);

  // Hexagonal Avatar
  const cx = width / 2;
  const cy = 380;
  const rad = 112;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const px = cx + rad * Math.cos(angle);
    const py = cy + rad * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#F4F423';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#1D0800';
  ctx.stroke();

  ctx.fillStyle = '#1D0800';
  ctx.font = '400 84px "Jersey 20", Impact, sans-serif';
  ctx.fillText(data.avatarInitials, cx, cy + 28);

  // Yellow nameplate banner
  ctx.fillStyle = '#F4F423';
  roundRect(ctx, cx - 230, cy + 84, 460, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.font = '700 30px "M PLUS 1 Code", monospace';
  ctx.fillText(data.displayName, cx, cy + 122);

  // Handle & Headline
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '500 24px "M PLUS 1 Code", monospace';
  const headlineLines = wrapLines(ctx, data.headline, 860, 2);
  headlineLines.forEach((line, i) => ctx.fillText(line, cx, 578 + i * 34));

  // RPG Attributes + Writing Age strip
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  roundRect(ctx, 88, 660, width - 176, 260, 24);
  ctx.fill();

  data.rpgCard.attributes.forEach((attr, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ax = 128 + col * 430;
    const ay = 725 + row * 72;
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = '600 26px "M PLUS 1 Code", monospace';
    ctx.fillText(`${attr.label}:`, ax, ay);
    ctx.fillStyle = '#F4F423';
    ctx.fillText(`${'★'.repeat(attr.score)}${'☆'.repeat(5 - attr.score)}`, ax + 215, ay);
  });

  // Mini 26-week Heatmap
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, 88, 950, width - 176, 220, 22);
  ctx.fill();

  const cols = 26;
  const rows = 7;
  const cellSize = 24;
  const gap = 8;
  const startX = 122;
  const startY = 980;
  for (let w = 0; w < cols; w++) {
    const week = data.rhythm.heatmapWeeks[w * 2] ?? [];
    for (let d = 0; d < rows; d++) {
      const val = week[d] ?? 0;
      ctx.fillStyle =
        val === 4
          ? '#F4F423'
          : val === 3
            ? '#FF9A06'
            : val === 2
              ? '#C25909'
              : val === 1
                ? '#7C3B0A'
                : 'rgba(255,255,255,0.1)';
      roundRect(ctx, startX + w * (cellSize + gap), startY + d * 24, cellSize, 18, 4);
      ctx.fill();
    }
  }

  // 3 Yellow-bordered KPI Boxes
  const kpis = [
    { val: formatCompact(data.content.totalReactions), lbl: 'reactions' },
    { val: `${data.content.postsPublished}`, lbl: 'posts' },
    { val: `${data.writingAge.age}`, lbl: 'writing age' },
  ];

  kpis.forEach((k, idx) => {
    const bx = 88 + idx * 308;
    const by = 1210;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    roundRect(ctx, bx, by, 286, 195, 22);
    ctx.fill();
    ctx.strokeStyle = '#F4F423';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '400 84px "Jersey 20", Impact, sans-serif';
    ctx.fillText(k.val, bx + 143, by + 114);

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '600 24px "M PLUS 1 Code", monospace';
    ctx.fillText(k.lbl, bx + 143, by + 162);
  });

  // Bottom watermark
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F4F423';
  ctx.font = '700 26px "M PLUS 1 Code", monospace';
  ctx.fillText(`@${data.handle} · ${data.archetype.title}`, 54, height - 48);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('yearfluence.app', width - 54, height - 48);

  const link = document.createElement('a');
  link.download = `yearfluence-${data.handle}-${data.year}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
