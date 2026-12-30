import { BRAND, type ShareCardModel } from '@dainikmantra/shared';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;

const C = BRAND.colors;
const SANS = '"Noto Sans Devanagari", "Inter", system-ui, sans-serif';
const SERIF = '"Noto Serif Devanagari", "Noto Sans Devanagari", serif';

async function ensureFonts(): Promise<void> {
  if (!('fonts' in document)) return;
  try {
    await Promise.all([
      document.fonts.load(`700 40px "Noto Sans Devanagari"`, 'अ'),
      document.fonts.load(`500 40px "Noto Sans Devanagari"`, 'अ'),
      document.fonts.load(`700 40px "Noto Serif Devanagari"`, 'ॐ'),
    ]);
  } catch {
    /* fall back to system fonts */
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth || !line) {
        line = test;
      } else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const HEADER_BOTTOM = 290;
const FOOTER_TOP = SHARE_CARD_HEIGHT - 24 - 150;
const PAD_X = 90;
const CONTENT_W = SHARE_CARD_WIDTH - PAD_X * 2;

/** Lays out the content area; returns the height used. Draws only when `draw` is true. */
function layoutContent(
  ctx: CanvasRenderingContext2D,
  model: ShareCardModel,
  scale: number,
  draw: boolean,
  offsetY = 0
): number {
  const cx = SHARE_CARD_WIDTH / 2;
  let y = HEADER_BOTTOM + 50 * scale + offsetY;

  // Title
  ctx.font = `700 ${Math.round(50 * scale)}px ${SANS}`;
  ctx.fillStyle = C.secondary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const line of model.title ? wrap(ctx, model.title, CONTENT_W) : []) {
    if (draw) ctx.fillText(line, cx, y);
    y += 64 * scale;
  }

  // Highlight box
  if (model.highlight) {
    y += 18 * scale;
    ctx.font = `700 ${Math.round(48 * scale)}px ${SERIF}`;
    const lines = wrap(ctx, model.highlight, CONTENT_W - 80);
    const lineH = 70 * scale;
    const pad = 22 * scale;
    const boxH = lines.length * lineH + pad * 2;
    if (draw) {
      ctx.fillStyle = C.accentSoft;
      roundRect(ctx, PAD_X, y, CONTENT_W, boxH, 28);
      ctx.fill();
      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = C.secondary;
      ctx.textBaseline = 'middle';
      lines.forEach((line, i) => ctx.fillText(line, cx, y + pad + i * lineH + lineH / 2));
      ctx.textBaseline = 'top';
    }
    y += boxH + 26 * scale;
  } else {
    y += 20 * scale;
  }

  // A trailing short row in stacked cards (lucky colour, deity) is drawn as a chip.
  const stackedCard = model.rowLayout === 'stacked';
  const last = model.rows[model.rows.length - 1];
  const chipRow = stackedCard && model.rows.length > 1 && last.label && last.value.length <= 24 ? last : null;
  const rows = chipRow ? model.rows.slice(0, -1) : model.rows;

  for (const row of rows) {
    if (!row.label) {
      // Lead paragraph
      ctx.font = `600 ${Math.round(38 * scale)}px ${SANS}`;
      ctx.fillStyle = C.text;
      ctx.textAlign = 'center';
      for (const line of wrap(ctx, row.value, CONTENT_W)) {
        if (draw) ctx.fillText(line, cx, y);
        y += 56 * scale;
      }
      y += 22 * scale;
    } else if (stackedCard) {
      // Section with a saffron accent bar
      const textX = PAD_X + 30 * scale;
      const top = y;
      ctx.font = `800 ${Math.round(31 * scale)}px ${SANS}`;
      ctx.fillStyle = C.secondary;
      ctx.textAlign = 'left';
      if (draw) ctx.fillText(row.label, textX, y + 4 * scale);
      y += 46 * scale;
      ctx.font = `500 ${Math.round(35 * scale)}px ${SANS}`;
      ctx.fillStyle = C.text;
      for (const line of wrap(ctx, row.value, CONTENT_W - 30 * scale)) {
        if (draw) ctx.fillText(line, textX, y);
        y += 50 * scale;
      }
      if (draw) {
        ctx.fillStyle = C.primary;
        ctx.fillRect(PAD_X, top, 7, y - top);
      }
      y += 22 * scale;
    } else {
      const rowH = 66 * scale;
      if (draw) {
        ctx.font = `500 ${Math.round(33 * scale)}px ${SANS}`;
        ctx.fillStyle = C.textMuted;
        ctx.textAlign = 'left';
        ctx.fillText(row.label, PAD_X, y + 12 * scale);
        ctx.font = `700 ${Math.round(35 * scale)}px ${SANS}`;
        ctx.fillStyle = C.secondary;
        ctx.textAlign = 'right';
        ctx.fillText(row.value, PAD_X + CONTENT_W, y + 11 * scale, CONTENT_W * 0.62);
        ctx.strokeStyle = C.border;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(PAD_X, y + rowH);
        ctx.lineTo(PAD_X + CONTENT_W, y + rowH);
        ctx.stroke();
      }
      y += rowH + 8 * scale;
    }
  }

  if (chipRow) {
    const labelText = `${chipRow.label}: `;
    ctx.font = `600 ${Math.round(32 * scale)}px ${SANS}`;
    const lw = ctx.measureText(labelText).width;
    ctx.font = `800 ${Math.round(32 * scale)}px ${SANS}`;
    const vw = ctx.measureText(chipRow.value).width;
    const padX = 28 * scale;
    const h = 62 * scale;
    const w = lw + vw + padX * 2;
    const x = cx - w / 2;
    if (draw) {
      ctx.fillStyle = C.accentSoft;
      roundRect(ctx, x, y, w, h, h / 2);
      ctx.fill();
      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(32 * scale)}px ${SANS}`;
      ctx.fillStyle = C.textMuted;
      ctx.fillText(labelText, x + padX, y + h / 2);
      ctx.font = `800 ${Math.round(32 * scale)}px ${SANS}`;
      ctx.fillStyle = C.secondary;
      ctx.fillText(chipRow.value, x + padX + lw, y + h / 2);
      ctx.textBaseline = 'top';
    }
    y += h + 10 * scale;
  }
  return y;
}

/** Draws the card on a canvas and returns it as a PNG blob. */
export async function renderShareCard(model: ShareCardModel): Promise<Blob> {
  await ensureFonts();
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Background and frame
  ctx.fillStyle = C.background;
  ctx.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

  // Header band
  const grad = ctx.createLinearGradient(0, 24, 0, HEADER_BOTTOM);
  grad.addColorStop(0, C.primary);
  grad.addColorStop(1, C.primaryHover);
  ctx.fillStyle = grad;
  ctx.fillRect(24, 24, SHARE_CARD_WIDTH - 48, HEADER_BOTTOM - 24);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 40px ${SERIF}`;
  ctx.fillText('ॐ  DainikMantra', SHARE_CARD_WIDTH / 2, 62);
  ctx.font = `700 66px ${SANS}`;
  ctx.fillText(model.eyebrow, SHARE_CARD_WIDTH / 2, 126);
  // Date in a soft pill
  ctx.font = `600 32px ${SANS}`;
  const dw = ctx.measureText(model.dateLabel).width + 56;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, (SHARE_CARD_WIDTH - dw) / 2, 208, dw, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(model.dateLabel, SHARE_CARD_WIDTH / 2, 233);
  ctx.textBaseline = 'top';
  // Golden rule under the header
  ctx.fillStyle = C.accent;
  ctx.fillRect(24, HEADER_BOTTOM - 8, SHARE_CARD_WIDTH - 48, 8);

  // Content, shrunk until it fits above the footer
  // Largest type scale (up to 1.2 for short content) that still fits above the footer.
  let scale = 1.2;
  while (scale > 0.5 && layoutContent(ctx, model, scale, false) > FOOTER_TOP - 30) scale -= 0.04;
  // Centre shorter content vertically between the header and footer bands.
  const used = layoutContent(ctx, model, scale, false);
  const offsetY = Math.max(0, (FOOTER_TOP - 30 - used) / 2);
  layoutContent(ctx, model, scale, true, offsetY);

  // Footer band
  ctx.fillStyle = C.secondary;
  ctx.fillRect(24, FOOTER_TOP, SHARE_CARD_WIDTH - 48, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 34px ${SANS}`;
  const [first, second] = model.footerLines;
  ctx.fillText(first ?? 'DainikMantra', SHARE_CARD_WIDTH / 2, FOOTER_TOP + (second ? 34 : 56));
  if (second) {
    ctx.fillStyle = C.accent;
    ctx.font = `600 30px ${SANS}`;
    ctx.fillText(second, SHARE_CARD_WIDTH / 2, FOOTER_TOP + 88);
  }

  // Golden frame on top
  ctx.strokeStyle = C.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, SHARE_CARD_WIDTH - 48, SHARE_CARD_HEIGHT - 48);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create image'))), 'image/png')
  );
}
