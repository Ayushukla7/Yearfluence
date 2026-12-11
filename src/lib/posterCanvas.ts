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
  const height = 1620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Crisp light-slate backdrop with cobalt header panel
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, width, height);

  // Top LinkedIn Cobalt Hero Header Card
  const heroGrad = ctx.createLinearGradient(56, 56, width - 56, 610);
  heroGrad.addColorStop(0, '#0A66C2');
  heroGrad.addColorStop(1, '#073B76');
  ctx.fillStyle = heroGrad;
  roundRect(ctx, 56, 56, width - 112, 540, 36);
  ctx.fill();

  ctx.fillStyle = '#93C5FD';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`YEARFLUENCE · ${data.year} LINKEDIN WRAPPED`, 104, 126);

  // Avatar Circle
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.arc(174, 246, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 46px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.avatarInitials, 174, 262);
  ctx.textAlign = 'left';

  // Name & Archetype
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
  const nameLines = wrapLines(ctx, data.displayName, 690, 1);
  ctx.fillText(nameLines[0] ?? data.displayName, 276, 236);

  ctx.fillStyle = '#DBEAFE';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`@${data.handle} · ${data.archetype.title}`, 276, 282);

  // Headline
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  const headlineLines = wrapLines(ctx, data.headline, 870, 2);
  headlineLines.forEach((line, idx) => ctx.fillText(line, 104, 375 + idx * 38));

  // Bottom row inside hero card
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, 104, 476, 872, 82, 20);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Peak Cadence: ${data.rhythm.personaLabel}`, 136, 526);

  // 3 KPI Cards
  const kpis = [
    { val: formatCompact(data.content.totalImpressions), lbl: 'Impressions' },
    { val: `+${data.network.connectionsAdded}`, lbl: 'Connections Added' },
    { val: `${data.writingAge.age}`, lbl: 'Writing Age' },
  ];

  kpis.forEach((k, idx) => {
    const bx = 56 + idx * 332;
    const by = 632;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, bx, by, 304, 200, 28);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#0A66C2';
    ctx.font = '800 58px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(k.val, bx + 28, by + 104);

    ctx.fillStyle = '#475569';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(k.lbl, bx + 28, by + 152);
  });

  // Heatmap Panel
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 56, 868, width - 112, 270, 28);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`2026 Posting Activity · ${data.content.postsPublished} Posts`, 96, 922);

  const cols = 26;
  const rows = 7;
  const cellW = 28;
  const gap = 6;
  for (let w = 0; w < cols; w++) {
    const week = data.rhythm.heatmapWeeks[w * 2] ?? [];
    for (let d = 0; d < rows; d++) {
      const val = week[d] ?? 0;
      ctx.fillStyle =
        val === 4
          ? '#0A66C2'
          : val === 3
            ? '#2563EB'
            : val === 2
              ? '#60A5FA'
              : val === 1
                ? '#BFDBFE'
                : '#E2E8F0';
      roundRect(ctx, 96 + w * (cellW + gap), 954 + d * 22, cellW, 16, 4);
      ctx.fill();
    }
  }

  // Standout Post Panel
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 56, 1174, width - 112, 320, 28);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  ctx.fillStyle = '#0A66C2';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TOP POST HIGHLIGHT', 96, 1228);

  ctx.fillStyle = '#0F172A';
  ctx.font = '600 27px "Plus Jakarta Sans", system-ui, sans-serif';
  const postLines = wrapLines(ctx, `"${data.content.topPost.excerpt}"`, 888, 4);
  postLines.forEach((line, idx) => ctx.fillText(line, 96, 1280 + idx * 42));

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Top ${data.network.topConnectorPercentile}% Connector`, 56, 1554);
  ctx.textAlign = 'right';
  ctx.fillText('yearfluence.app', width - 56, 1554);
  ctx.textAlign = 'left';

  const link = document.createElement('a');
  link.download = `yearfluence-${data.handle}-${data.year}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
