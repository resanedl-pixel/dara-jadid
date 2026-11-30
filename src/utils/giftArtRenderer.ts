import { TierLevel } from '../types/assets';
import {
  createCanvas,
  createGoldGradient,
  drawRoundedRectPath,
  drawSparkle,
  extractTransparentSprite,
  loadImage,
} from './imageProcessing';

const IMG_CROWN = '/src/assets/images/dara_crown_art_1796066233907.jpg';
const IMG_TROPHY = '/src/assets/images/dara_trophy_art_1796066234783.jpg';
const IMG_GIFT_ROSE = '/src/assets/images/dara_gift_rose_1796066672929.jpg';
const IMG_GIFT_CHEST = '/src/assets/images/dara_gift_chest_1796066674470.jpg';
const IMG_GIFT_LAMP = '/src/assets/images/dara_gift_lamp_1796066674325.jpg';
const IMG_GIFT_RING = '/src/assets/images/dara_gift_ring_1796066674132.jpg';
const IMG_GIFT_HEART = '/src/assets/images/dara_gift_heart_1796066674616.jpg';

const giftSpriteCache = new Map<string, HTMLCanvasElement>();

async function getExtractedGiftSprite(
  key: string,
  src: string,
  size: number,
  strategy: 'black' | 'magenta'
): Promise<HTMLCanvasElement> {
  const k = `${key}_${size}`;
  if (giftSpriteCache.has(k)) return giftSpriteCache.get(k)!;
  const img = await loadImage(src);
  const res = extractTransparentSprite(img, size, strategy);
  giftSpriteCache.set(k, res);
  return res;
}

function star(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOut: number,
  rIn: number,
  pts: number,
  topCol: string,
  botCol: string
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const a = (i * Math.PI) / pts - Math.PI / 2;
    const r = i % 2 === 0 ? rOut : rIn;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(cx, cy - rOut, cx, cy + rOut);
  g.addColorStop(0, topCol);
  g.addColorStop(1, botCol);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#78350F';
  ctx.stroke();
  ctx.restore();
}

function heart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, c1: string, c2: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.bezierCurveTo(-s * 1.05, s * 0.1, -s * 0.95, -s * 0.75, 0, -s * 0.34);
  ctx.bezierCurveTo(s * 0.95, -s * 0.75, s * 1.05, s * 0.1, 0, s * 0.72);
  ctx.closePath();
  const g = ctx.createLinearGradient(-s, -s, s, s);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FEF08A';
  ctx.stroke();
  ctx.restore();
}

function miniDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(-s * 0.35, -s * 0.48);
  ctx.lineTo(s * 0.35, -s * 0.48);
  ctx.lineTo(s * 0.55, -s * 0.1);
  ctx.lineTo(0, s * 0.52);
  ctx.lineTo(-s * 0.55, -s * 0.1);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -s * 0.5, 0, s * 0.5);
  g.addColorStop(0, '#E0F2FE');
  g.addColorStop(0.45, '#38BDF8');
  g.addColorStop(1, '#0369A1');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

function drawWings(ctx: CanvasRenderingContext2D, cx: number, cy: number, span: number, c1: string, c2: string) {
  const g = ctx.createLinearGradient(cx - span, cy - 60, cx + span, cy + 60);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  for (const dir of [-1, 1] as const) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dir, 1);
    for (let f = 0; f < 4; f++) {
      ctx.beginPath();
      const a = -0.6 + f * 0.28;
      ctx.moveTo(22, f * 10 - 12);
      ctx.quadraticCurveTo(span * 0.6, Math.sin(a) * 44 - 38, span - f * 14, Math.sin(a) * 60 - 24 + f * 18);
      ctx.quadraticCurveTo(span * 0.55, Math.sin(a) * 55 + 14, 24, f * 10 + 4);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#78350F';
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Renders each of the 50 gifts with an exact bespoke illustration matching its Persian name!
 */
export async function renderExactGiftSprite(
  idx: number,
  tier: TierLevel,
  animPhase?: number
): Promise<HTMLCanvasElement> {
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;

  // High-detail extracted raster sprites that match their exact titles:
  const spriteMap: Record<number, { key: string; src: string; strat: 'black' | 'magenta' }> = {
    21: { key: 'gift_rose', src: IMG_GIFT_ROSE, strat: 'black' }, // دسته گل رز سلطنتی
    26: { key: 'gift_lamp', src: IMG_GIFT_LAMP, strat: 'black' }, // چراغ جادوی طلایی
    27: { key: 'gift_heart', src: IMG_GIFT_HEART, strat: 'black' }, // قلب یاقوتی بال‌دار
    31: { key: 'gift_ring', src: IMG_GIFT_RING, strat: 'black' }, // انگشتر الماس
    32: { key: 'crown', src: IMG_CROWN, strat: 'black' }, // تاج پادشاهی
    33: { key: 'trophy', src: IMG_TROPHY, strat: 'magenta' }, // جام قهرمانی
    40: { key: 'gift_chest', src: IMG_GIFT_CHEST, strat: 'black' }, // صندوقچه گنج
  };

  if (spriteMap[idx]) {
    const s = spriteMap[idx];
    const base = await getExtractedGiftSprite(s.key, s.src, 320, s.strat);
    if (!isAnim) return base;
    const [canvas, ctx] = createCanvas(320, 320);
    const sc = 1 + Math.sin(p * Math.PI * 2) * 0.04;
    ctx.save();
    ctx.translate(160, 160);
    ctx.scale(sc, sc);
    ctx.drawImage(base, -160, -160);
    ctx.restore();
    return canvas;
  }

  const [canvas, ctx] = createCanvas(320, 320);
  const cx = 160;
  const cy = 164 + (isAnim ? Math.sin(p * Math.PI * 2) * 4 : 0);
  const gold = createGoldGradient(ctx, 40, 40, 280, 280);

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  // Backlight glow for Tier 3+
  if (tier >= 3) {
    const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, 134);
    aura.addColorStop(0, tier === 5 ? 'rgba(250,204,21,0.5)' : 'rgba(192,132,252,0.42)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 320, 320);
  }

  switch (idx) {
    case 1: {
      // فنجان قهوه
      ctx.beginPath();
      ctx.ellipse(cx, cy + 52, 82, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 56, cy - 36);
      ctx.lineTo(cx + 56, cy - 36);
      ctx.quadraticCurveTo(cx + 50, cy + 44, cx, cy + 50);
      ctx.quadraticCurveTo(cx - 50, cy + 44, cx - 56, cy - 36);
      ctx.closePath();
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, cy - 36, 54, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#451A03';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx + 56, cy - 4, 22, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#FEF3C7';
      ctx.stroke();

      // Steam swirls
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const sx of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.moveTo(cx + sx, cy - 56);
        ctx.quadraticCurveTo(cx + sx - 10, cy - 76, cx + sx + 6, cy - 96);
        ctx.stroke();
      }
      break;
    }

    case 2: {
      // شاخه گل رز
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 95);
      ctx.quadraticCurveTo(cx + 6, cy + 20, cx, cy - 20);
      ctx.stroke();

      // Leaves
      for (const [lx, ly, rot] of [[-24, 34, -0.6], [24, 14, 0.6]] as const) {
        ctx.save();
        ctx.translate(cx + lx, cy + ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#22C55E';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#14532D';
        ctx.stroke();
        ctx.restore();
      }
      // Rose petals
      for (const [ox, oy, rad, col] of [
        [-16, -42, 34, '#9F1239'],
        [16, -42, 34, '#BE123C'],
        [0, -56, 36, '#E11D48'],
        [0, -40, 24, '#FB7185'],
      ] as const) {
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#881337';
        ctx.stroke();
      }
      break;
    }

    case 3: {
      // قلب کوچک
      heart(ctx, cx, cy, 80, '#FB7185', '#9F1239');
      drawSparkle(ctx, cx - 28, cy - 24, 14, '#FFFFFF');
      break;
    }

    case 4: {
      // شیرینی سلطنتی
      ctx.beginPath();
      ctx.ellipse(cx, cy + 48, 86, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      drawRoundedRectPath(ctx, cx - 54, cy - 12, 108, 56, 14);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 12, 56, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      // Saffron/cherry topping
      ctx.beginPath();
      ctx.arc(cx, cy - 26, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      break;
    }

    case 5: {
      // کیک تولد
      drawRoundedRectPath(ctx, cx - 76, cy + 10, 152, 66, 14);
      ctx.fillStyle = '#F472B6';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 52, cy - 38, 104, 52, 12);
      ctx.fillStyle = '#FBBF24';
      ctx.fill();
      ctx.stroke();
      // Frosting drips
      ctx.fillStyle = '#FFFBEB';
      for (let x = cx - 44; x <= cx + 44; x += 22) {
        ctx.beginPath();
        ctx.arc(x, cy - 34, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      // 3 lit candles
      for (const ox of [-26, 0, 26]) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(cx + ox - 5, cy - 72, 10, 34);
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy - 82, 7, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FDE047';
        ctx.fill();
      }
      break;
    }

    case 6: {
      // بستنی خنک
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy - 6);
      ctx.lineTo(cx + 42, cy - 6);
      ctx.lineTo(cx, cy + 96);
      ctx.closePath();
      ctx.fillStyle = '#D97706';
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.stroke();

      for (const [sx, sy, col] of [[-24, -18, '#F472B6'], [24, -18, '#38BDF8'], [0, -48, '#FFFBEB']] as const) {
        ctx.beginPath();
        ctx.arc(cx + sx, cy + sy, 32, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy - 84, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      break;
    }

    case 7: {
      // ستاره آرزو
      star(ctx, cx, cy, 88, 38, 5, '#FFFBEB', '#F59E0B');
      drawSparkle(ctx, cx - 64, cy - 58, 16, '#FFFFFF');
      drawSparkle(ctx, cx + 68, cy - 48, 14, '#FEF08A');
      break;
    }

    case 8: {
      // بادکنک جشن
      const balloons = [
        { x: -38, y: -12, c1: '#F472B6', c2: '#9D174D' },
        { x: 38, y: -6, c1: '#38BDF8', c2: '#0369A1' },
        { x: 0, y: -42, c1: '#FEF08A', c2: '#D97706' },
      ];
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.5;
      for (const b of balloons) {
        ctx.beginPath();
        ctx.moveTo(cx + b.x, cy + b.y + 42);
        ctx.quadraticCurveTo(cx + b.x * 0.4, cy + 72, cx, cy + 96);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx + b.x, cy + b.y, 34, 44, 0, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(cx + b.x - 10, cy + b.y - 12, 4, cx + b.x, cy + b.y, 44);
        bg.addColorStop(0, '#FFFFFF');
        bg.addColorStop(0.35, b.c1);
        bg.addColorStop(1, b.c2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 9: {
      // نت موسیقی
      ctx.fillStyle = gold;
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx - 42, cy + 44, 24, 18, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 36, cy + 28, 24, 18, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(cx - 24, cy - 58, 12, 100);
      ctx.fillRect(cx + 54, cy - 72, 12, 100);
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 64);
      ctx.lineTo(cx + 66, cy - 82);
      ctx.lineTo(cx + 66, cy - 58);
      ctx.lineTo(cx - 24, cy - 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 10: {
      // شمع عاشقانه
      drawRoundedRectPath(ctx, cx - 26, cy - 26, 52, 92, 10);
      ctx.fillStyle = '#FFF1F2';
      ctx.fill();
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 3;
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 44, cy + 62, 88, 20, 10);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 58, 14, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fill();
      break;
    }

    case 11: {
      // جعبه شکلات
      heart(ctx, cx, cy + 6, 92, '#9D174D', '#4C0519');
      for (const [tx, ty] of [[-24, -14], [24, -14], [0, 12], [-18, 34], [18, 34]] as const) {
        ctx.beginPath();
        ctx.arc(cx + tx, cy + ty, 13, 0, Math.PI * 2);
        ctx.fillStyle = '#78350F';
        ctx.fill();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      break;
    }

    case 12: {
      // دسته گل لاله
      ctx.beginPath();
      ctx.moveTo(cx - 44, cy + 14);
      ctx.lineTo(cx + 44, cy + 14);
      ctx.lineTo(cx + 18, cy + 90);
      ctx.lineTo(cx - 18, cy + 90);
      ctx.closePath();
      ctx.fillStyle = '#F43F5E';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (const [tx, ty, col] of [[-32, -26, '#FB7185'], [32, -22, '#FACC15'], [0, -48, '#E11D48']] as const) {
        ctx.beginPath();
        ctx.ellipse(cx + tx, cy + ty, 22, 34, 0, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 13: {
      // عطر لوکس
      drawRoundedRectPath(ctx, cx - 52, cy - 22, 104, 102, 24);
      const pg = ctx.createLinearGradient(cx - 52, cy - 22, cx + 52, cy + 80);
      pg.addColorStop(0, '#FBCFE8');
      pg.addColorStop(0.5, '#C084FC');
      pg.addColorStop(1, '#581C87');
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 20, cy - 66, 40, 44, 8);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 14: {
      // خرس عروسکی
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 3;
      for (const ex of [-38, 38]) {
        ctx.beginPath();
        ctx.arc(cx + ex, cy - 58, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(cx, cy + 36, 48, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 28, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 16, 20, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE68A';
      ctx.fill();
      heart(ctx, cx, cy + 38, 24, '#FB7185', '#E11D48');
      break;
    }

    case 15: {
      // میکروفون طلا
      drawRoundedRectPath(ctx, cx - 30, cy - 82, 60, 102, 30);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 48, 0.15, Math.PI - 0.15);
      ctx.lineWidth = 10;
      ctx.strokeStyle = gold;
      ctx.stroke();
      ctx.fillRect(cx - 6, cy + 38, 12, 42);
      ctx.beginPath();
      ctx.ellipse(cx, cy + 82, 46, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      break;
    }

    case 16: {
      // ساعت شنی زرین
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 70);
      ctx.lineTo(cx + 46, cy - 70);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx + 46, cy + 70);
      ctx.lineTo(cx - 46, cy + 70);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 4;
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 58, cy - 84, 116, 18, 9);
      ctx.fillStyle = gold;
      ctx.fill();
      drawRoundedRectPath(ctx, cx - 58, cy + 66, 116, 18, 9);
      ctx.fill();
      break;
    }

    case 17: {
      // تاس خوش‌شانس
      for (const [dx, dy, ang] of [[-30, -10, -0.22], [30, 16, 0.2]] as const) {
        ctx.save();
        ctx.translate(cx + dx, cy + dy);
        ctx.rotate(ang);
        drawRoundedRectPath(ctx, -40, -40, 80, 80, 18);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#291503';
        for (const [px, py] of [[-18, -18], [18, -18], [0, 0], [-18, 18], [18, 18]] as const) {
          ctx.beginPath();
          ctx.arc(px, py, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    case 18: {
      // فانوس شب
      ctx.beginPath();
      ctx.arc(cx, cy - 82, 16, 0, Math.PI * 2);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 38, cy - 52);
      ctx.lineTo(cx + 38, cy - 52);
      ctx.lineTo(cx + 50, cy + 48);
      ctx.lineTo(cx - 50, cy + 48);
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 28, cy - 34, 56, 66, 10);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      drawRoundedRectPath(ctx, cx - 56, cy + 48, 112, 22, 11);
      ctx.fillStyle = gold;
      ctx.fill();
      break;
    }

    case 19: {
      // طوطی سخنگو
      ctx.beginPath();
      ctx.arc(cx, cy + 44, 44, 0, Math.PI * 2);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - 6, cy - 6, 34, 58, 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 12, cy + 4, 20, 44, 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#3B82F6';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 10, cy - 54, 26, 0, Math.PI * 2);
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy - 54);
      ctx.quadraticCurveTo(cx - 56, cy - 52, cx - 44, cy - 34);
      ctx.closePath();
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      break;
    }

    case 20: {
      // تاج کوچک
      ctx.beginPath();
      ctx.moveTo(cx - 64, cy + 44);
      ctx.lineTo(cx - 76, cy - 32);
      ctx.lineTo(cx - 30, cy + 4);
      ctx.lineTo(cx, cy - 56);
      ctx.lineTo(cx + 30, cy + 4);
      ctx.lineTo(cx + 76, cy - 32);
      ctx.lineTo(cx + 64, cy + 44);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.stroke();
      miniDiamond(ctx, cx, cy + 10, 26);
      break;
    }

    case 22: {
      // گیتار طلایی
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.45);
      ctx.beginPath();
      ctx.arc(0, 42, 42, 0, Math.PI * 2);
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillRect(-9, -98, 18, 88);
      ctx.beginPath();
      ctx.arc(0, 12, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#451A03';
      ctx.fill();
      ctx.restore();
      break;
    }

    case 23: {
      // کلاه جادوگر
      ctx.beginPath();
      ctx.ellipse(cx, cy + 48, 92, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#581C87';
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 56, cy + 44);
      ctx.quadraticCurveTo(cx - 26, cy - 42, cx + 18, cy - 86);
      ctx.quadraticCurveTo(cx + 26, cy - 28, cx + 56, cy + 44);
      ctx.closePath();
      ctx.fillStyle = '#6B21A8';
      ctx.fill();
      ctx.stroke();
      star(ctx, cx, cy + 2, 16, 7, 5, '#FFFBEB', '#F59E0B');
      break;
    }

    case 24: {
      // شمشیر افسانه‌ای
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.75);
      ctx.beginPath();
      ctx.moveTo(0, -108);
      ctx.lineTo(16, -78);
      ctx.lineTo(14, 34);
      ctx.lineTo(-14, 34);
      ctx.lineTo(-16, -78);
      ctx.closePath();
      ctx.fillStyle = '#E2E8F0';
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.stroke();
      drawRoundedRectPath(ctx, -46, 30, 92, 18, 9);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.fillRect(-10, 48, 20, 44);
      ctx.restore();
      break;
    }

    case 25: {
      // پر طاووس
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, -10, 48, 86, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#10B981';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -34, 24, 36, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#2563EB';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -36, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#1E1B4B';
      ctx.fill();
      ctx.restore();
      break;
    }

    case 28: {
      // اسب تک‌شاخ رویایی (Unicorn!)
      // Rainbow glowing wings behind unicorn
      drawWings(ctx, cx, cy + 16, 108, '#F5D0FE', '#9333EA');

      // Flowing purple/pink mane waves
      for (const [mx, my, col] of [
        [-28, -28, '#EC4899'],
        [-38, -2, '#A855F7'],
        [-42, 24, '#38BDF8'],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(cx + mx, cy + my, 26, 18, -0.4, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      }

      // Unicorn neck & majestic head (white pearl)
      const ug = ctx.createLinearGradient(cx - 40, cy - 60, cx + 60, cy + 75);
      ug.addColorStop(0, '#FFFFFF');
      ug.addColorStop(0.7, '#F3E8FF');
      ug.addColorStop(1, '#CBD5E1');

      ctx.beginPath();
      ctx.moveTo(cx - 42, cy + 78);
      ctx.quadraticCurveTo(cx - 38, cy - 18, cx - 12, cy - 52);
      ctx.lineTo(cx + 22, cy - 48);
      ctx.quadraticCurveTo(cx + 68, cy - 22, cx + 64, cy + 4);
      ctx.quadraticCurveTo(cx + 50, cy + 20, cx + 22, cy + 14);
      ctx.quadraticCurveTo(cx + 18, cy + 46, cx + 24, cy + 78);
      ctx.closePath();
      ctx.fillStyle = ug;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#C084FC';
      ctx.stroke();

      // Ear
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 48);
      ctx.lineTo(cx - 22, cy - 76);
      ctx.lineTo(cx + 6, cy - 52);
      ctx.closePath();
      ctx.fillStyle = '#FBCFE8';
      ctx.fill();
      ctx.stroke();

      // Golden spiral horn on forehead!
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy - 48);
      ctx.lineTo(cx + 42, cy - 108);
      ctx.lineTo(cx + 22, cy - 40);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#78350F';
      ctx.stroke();

      // Sparkling eye & rosy cheek
      ctx.beginPath();
      ctx.arc(cx + 22, cy - 22, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#3B0764';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 20, cy - 24, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      drawSparkle(ctx, cx + 48, cy - 102, 14, '#FEF08A');
      drawSparkle(ctx, cx - 58, cy - 54, 12, '#FFFFFF');
      break;
    }

    case 29: {
      // طبل شادی
      ctx.beginPath();
      ctx.ellipse(cx, cy + 48, 56, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#9F1239';
      ctx.fill();
      ctx.fillRect(cx - 56, cy - 34, 112, 82);
      ctx.beginPath();
      ctx.ellipse(cx, cy - 34, 56, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case 30: {
      // پیانو لوکس
      drawRoundedRectPath(ctx, cx - 72, cy - 42, 144, 96, 16);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Open lid
      ctx.beginPath();
      ctx.moveTo(cx - 64, cy - 42);
      ctx.lineTo(cx + 68, cy - 92);
      ctx.lineTo(cx + 72, cy - 42);
      ctx.closePath();
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.stroke();
      // White keys
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 62, cy + 16, 124, 30);
      ctx.fillStyle = '#020617';
      for (let kx = cx - 52; kx <= cx + 44; kx += 18) {
        ctx.fillRect(kx, cy + 16, 9, 18);
      }
      break;
    }

    case 34: {
      // عقاب طلایی
      drawWings(ctx, cx, cy, 124, '#FEF08A', '#B45309');
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 28, 48, 0, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 44, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      break;
    }

    case 35: {
      // بال فرشته
      drawWings(ctx, cx, cy + 10, 126, '#FFFFFF', '#BAE6FD');
      ctx.beginPath();
      ctx.ellipse(cx, cy - 66, 46, 13, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 6;
      ctx.stroke();
      break;
    }

    case 36: {
      // ماشین اسپرت طلایی
      ctx.beginPath();
      ctx.moveTo(cx - 104, cy + 28);
      ctx.lineTo(cx - 94, cy - 4);
      ctx.lineTo(cx - 38, cy - 36);
      ctx.lineTo(cx + 36, cy - 36);
      ctx.lineTo(cx + 98, cy + 4);
      ctx.lineTo(cx + 106, cy + 28);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy - 28);
      ctx.lineTo(cx + 28, cy - 28);
      ctx.lineTo(cx + 62, cy - 4);
      ctx.lineTo(cx - 56, cy - 4);
      ctx.closePath();
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      for (const wx of [-58, 58]) {
        ctx.beginPath();
        ctx.arc(cx + wx, cy + 32, 22, 0, Math.PI * 2);
        ctx.fillStyle = '#1E293B';
        ctx.fill();
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }

    case 37: {
      // موتور سوپرلوکس
      for (const wx of [-62, 62]) {
        ctx.beginPath();
        ctx.arc(cx + wx, cy + 32, 28, 0, Math.PI * 2);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 64, cy + 16);
      ctx.lineTo(cx - 16, cy - 26);
      ctx.lineTo(cx + 56, cy - 34);
      ctx.lineTo(cx + 76, cy + 14);
      ctx.closePath();
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }

    case 38: {
      // قایق تفریحی
      ctx.beginPath();
      ctx.moveTo(cx - 96, cy + 24);
      ctx.lineTo(cx + 98, cy + 8);
      ctx.lineTo(cx + 68, cy + 54);
      ctx.lineTo(cx - 78, cy + 54);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy + 16);
      ctx.lineTo(cx - 20, cy - 26);
      ctx.lineTo(cx + 42, cy - 26);
      ctx.lineTo(cx + 62, cy + 12);
      ctx.closePath();
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 39: {
      // بالون سلطنتی
      ctx.beginPath();
      ctx.ellipse(cx, cy - 24, 62, 74, 0, 0, Math.PI * 2);
      const bg = ctx.createLinearGradient(cx - 62, cy - 90, cx + 62, cy + 50);
      bg.addColorStop(0, '#FACC15');
      bg.addColorStop(0.5, '#9333EA');
      bg.addColorStop(1, '#E11D48');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 22, cy + 64, 44, 32, 8);
      ctx.fillStyle = '#B45309';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 41: {
      // کالسکه پادشاهی
      for (const wx of [-54, 54]) {
        ctx.beginPath();
        ctx.arc(cx + wx, cy + 50, 26, 0, Math.PI * 2);
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 62, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 26, cy - 32, 52, 46, 12);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
      break;
    }

    case 42: {
      // اژدهای طلایی
      drawWings(ctx, cx, cy - 8, 126, '#FDE047', '#DC2626');
      ctx.beginPath();
      ctx.arc(cx, cy + 10, 44, 0, Math.PI * 2);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Horned dragon head
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 68);
      ctx.lineTo(cx, cy - 36);
      ctx.lineTo(cx + 24, cy - 68);
      ctx.lineTo(cx + 34, cy - 22);
      ctx.lineTo(cx - 34, cy - 22);
      ctx.closePath();
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 43: {
      // جت شخصی VIP
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.beginPath();
      ctx.moveTo(-104, 16);
      ctx.lineTo(86, -12);
      ctx.lineTo(114, 0);
      ctx.lineTo(84, 18);
      ctx.lineTo(-96, 30);
      ctx.closePath();
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Wing & gold stripe
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(-56, 68);
      ctx.lineTo(-14, 24);
      ctx.closePath();
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.restore();
      break;
    }

    case 44: {
      // جزیره رویایی
      ctx.beginPath();
      ctx.ellipse(cx, cy + 54, 96, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0EA5E9';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 36, 68, 22, 0, Math.PI, 0);
      ctx.fillStyle = '#FDE047';
      ctx.fill();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 28);
      ctx.quadraticCurveTo(cx - 20, cy - 20, cx - 4, cy - 56);
      ctx.stroke();
      ctx.fillStyle = '#22C55E';
      for (const a of [-0.8, -0.3, 0.3, 0.8]) {
        ctx.save();
        ctx.translate(cx - 4, cy - 56);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(26, 0, 28, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 45: {
      // ققنوس نورانی
      drawWings(ctx, cx, cy, 130, '#FEF08A', '#EA580C');
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 28, 56, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      star(ctx, cx, cy - 52, 24, 10, 5, '#FFFBEB', '#DC2626');
      break;
    }

    case 46: {
      // کاخ افسانه‌ای DARA
      drawRoundedRectPath(ctx, cx - 82, cy - 4, 164, 74, 10);
      ctx.fillStyle = '#581C87';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      for (const [dx, dw, dh] of [[-52, 28, 40], [52, 28, 40], [0, 46, 64]] as const) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy - dh * 0.4, dw, Math.PI, 0);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 47: {
      // شهاب‌باران الماس
      for (const [dx, dy, s] of [[-54, -44, 48], [46, -28, 54], [-6, 28, 66]] as const) {
        miniDiamond(ctx, cx + dx, cy + dy, s);
      }
      drawSparkle(ctx, cx - 64, cy + 44, 16, '#FFFFFF');
      drawSparkle(ctx, cx + 68, cy + 44, 16, '#E0F2FE');
      break;
    }

    case 48: {
      // تخت امپراتوری
      drawRoundedRectPath(ctx, cx - 54, cy - 78, 108, 114, 24);
      ctx.fillStyle = '#9F1239';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 6;
      ctx.stroke();
      drawRoundedRectPath(ctx, cx - 68, cy + 16, 136, 46, 12);
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 49: {
      // تاج کیهانی
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 106, 30, -0.22, 0, Math.PI * 2);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 5;
      ctx.stroke();
      const crown = await getExtractedGiftSprite('crown', IMG_CROWN, 220, 'black');
      ctx.drawImage(crown, cx - 88, cy - 92, 176, 176);
      drawSparkle(ctx, cx - 72, cy - 58, 14, '#FFFFFF');
      drawSparkle(ctx, cx + 76, cy - 58, 14, '#FEF08A');
      break;
    }

    case 50: {
      // هدیه جاودانه سلطان
      drawWings(ctx, cx, cy + 10, 132, '#FEF08A', '#9333EA');
      const chest = await getExtractedGiftSprite('gift_chest', IMG_GIFT_CHEST, 230, 'black');
      ctx.drawImage(chest, cx - 96, cy - 82, 192, 192);
      star(ctx, cx, cy - 84, 26, 11, 6, '#FFFFFF', '#F59E0B');
      break;
    }

    default: {
      star(ctx, cx, cy, 80, 34, 6, '#FEF08A', '#D97706');
      break;
    }
  }

  ctx.restore();
  return canvas;
}
