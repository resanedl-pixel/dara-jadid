import { LobbyTextConfig, TierLevel } from '../types/assets';
import {
  createCanvas,
  createGoldBevelFrameGradient,
  createGoldGradient,
  drawRoundedRectPath,
  drawSparkle,
  extractTransparentSprite,
  loadImage,
} from './imageProcessing';
import { LOADING_TIPS_FA, ROOM_LEVELS_500, USER_LEVELS_500 } from './luxurySystemsCatalog';
import { drawAnimatedVfxOverlay, renderTieredFrame } from './tieredRenderer';

const IMG_LOADING_SPLASH = '/src/assets/images/dara_loading_royal_splash_1796069954699.jpg';
const IMG_CROWN = '/src/assets/images/dara_crown_art_1796066233907.jpg';
const IMG_GIFT_CHEST = '/src/assets/images/dara_gift_chest_1796066674470.jpg';
const IMG_SHOP = '/src/assets/images/dara_shop_art_1796066234667.jpg';
const IMG_GIFT_RING = '/src/assets/images/dara_gift_ring_1796066674132.jpg';

const spriteCache = new Map<string, HTMLCanvasElement>();

async function getSprite(
  key: string,
  src: string,
  size: number,
  strategy: 'black' | 'magenta' | 'emerald_flood'
): Promise<HTMLCanvasElement> {
  const k = `${key}_${size}`;
  if (spriteCache.has(k)) return spriteCache.get(k)!;
  const img = await loadImage(src);
  const extracted = extractTransparentSprite(img, size, strategy);
  spriteCache.set(k, extracted);
  return extracted;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const scale = Math.max(dw / img.width, dh / img.height);
  const rw = dw / scale;
  const rh = dh / scale;
  const sx = (img.width - rw) / 2;
  const sy = (img.height - rh) / 2;
  ctx.drawImage(img, sx, sy, rw, rh, dx, dy, dw, dh);
}

function drawLuxuryModalPanel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topAccent = '#581C87',
  botAccent = '#13092B',
  radius = 48
) {
  const pad = 16;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  drawRoundedRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
  const bg = ctx.createLinearGradient(0, pad, 0, h - pad);
  bg.addColorStop(0, topAccent);
  bg.addColorStop(0.45, '#2E1065');
  bg.addColorStop(1, botAccent);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Inner arabesque diamond sheen
  ctx.save();
  ctx.clip();
  const rg = ctx.createRadialGradient(w / 2, h * 0.25, 20, w / 2, h * 0.25, w * 0.6);
  rg.addColorStop(0, 'rgba(250, 204, 21, 0.22)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  // Subtle geometric lattice
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1.5;
  for (let x = -h; x < w + h; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h * 0.6, h);
    ctx.stroke();
  }
  ctx.restore();

  // Thick metallic bevel frame
  drawRoundedRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
  ctx.lineWidth = 8;
  ctx.strokeStyle = createGoldBevelFrameGradient(ctx, pad, pad, w - pad, h - pad);
  ctx.stroke();

  drawRoundedRectPath(ctx, pad + 10, pad + 10, w - pad * 2 - 20, h - pad * 2 - 20, radius - 8);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.stroke();
  ctx.restore();
}

function drawMiniDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const w = size * 0.92;
  const h = size * 0.84;
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.48);
  ctx.lineTo(w * 0.3, -h * 0.48);
  ctx.lineTo(w * 0.5, -h * 0.12);
  ctx.lineTo(0, h * 0.52);
  ctx.lineTo(-w * 0.5, -h * 0.12);
  ctx.closePath();

  const g = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
  g.addColorStop(0, '#E0F2FE');
  g.addColorStop(0.4, '#38BDF8');
  g.addColorStop(1, '#0369A1');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E0F2FE';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-w * 0.18, -h * 0.12);
  ctx.lineTo(w * 0.18, -h * 0.12);
  ctx.lineTo(0, h * 0.52);
  ctx.closePath();
  ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
  ctx.fill();
  ctx.restore();
}

function drawMiniCoin(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = createGoldBevelFrameGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
  const ig = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 2, cx, cy, r * 0.76);
  ig.addColorStop(0, '#FEF08A');
  ig.addColorStop(0.6, '#F59E0B');
  ig.addColorStop(1, '#B45309');
  ctx.fillStyle = ig;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.strokeStyle = '#92400E';
  ctx.stroke();
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOut: number,
  rIn: number,
  pts = 5,
  colTop = '#FFFBEB',
  colBot = '#F59E0B'
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const a = (i * Math.PI) / pts - Math.PI / 2;
    const rad = i % 2 === 0 ? rOut : rIn;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(cx, cy - rOut, cx, cy + rOut);
  g.addColorStop(0, colTop);
  g.addColorStop(1, colBot);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#78350F';
  ctx.stroke();
  ctx.restore();
}

function drawHourglassBooster(
  hours: number,
  tier: TierLevel,
  animPhase?: number
): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(360, 360);
  const cx = 180;
  const cy = 176;
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;
  const pulse = isAnim ? Math.sin(p * Math.PI * 2) : 0;

  const palette =
    hours === 2
      ? { c1: '#A5F3FC', c2: '#06B6D4', c3: '#164E63', glow: 'rgba(34,211,238,0.5)' }
      : hours === 4
      ? { c1: '#F5D0FE', c2: '#9333EA', c3: '#3B0764', glow: 'rgba(192,132,252,0.55)' }
      : hours === 6
      ? { c1: '#FEF08A', c2: '#F59E0B', c3: '#78350F', glow: 'rgba(250,204,21,0.58)' }
      : { c1: '#FDE047', c2: '#E11D48', c3: '#4C0519', glow: 'rgba(244,63,94,0.6)' };

  ctx.save();
  // Energy aura
  const aura = ctx.createRadialGradient(cx, cy, 20, cx, cy, 145 + pulse * 6);
  aura.addColorStop(0, palette.glow);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 360, 360);

  // Speed wings behind hourglass for 4h..10h
  if (hours >= 4) {
    const wingCount = hours >= 10 ? 4 : 3;
    const wingG = createGoldGradient(ctx, 20, 90, 340, 260);
    for (const dir of [-1, 1] as const) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(dir, 1);
      ctx.rotate(isAnim ? pulse * 0.05 : 0);
      for (let f = 0; f < wingCount; f++) {
        ctx.beginPath();
        const a = -0.55 + f * 0.3;
        ctx.moveTo(54, Math.sin(a) * 28);
        ctx.quadraticCurveTo(118, Math.sin(a) * 58 - 34, 154 - f * 12, Math.sin(a) * 74 - 38 + f * 18);
        ctx.quadraticCurveTo(106, Math.sin(a) * 65 + 10, 58, Math.sin(a) * 32 + 16);
        ctx.closePath();
        ctx.fillStyle = wingG;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#78350F';
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Hourglass glass bulbs
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy - 84);
  ctx.lineTo(cx + 56, cy - 84);
  ctx.bezierCurveTo(cx + 56, cy - 16, cx + 10, cy - 8, cx + 8, cy);
  ctx.bezierCurveTo(cx + 10, cy + 8, cx + 56, cy + 16, cx + 56, cy + 84);
  ctx.lineTo(cx - 56, cy + 84);
  ctx.bezierCurveTo(cx - 56, cy + 16, cx - 10, cy + 8, cx - 8, cy);
  ctx.bezierCurveTo(cx - 10, cy - 8, cx - 56, cy - 16, cx - 56, cy - 84);
  ctx.closePath();

  const glassG = ctx.createLinearGradient(cx - 56, cy - 84, cx + 56, cy + 84);
  glassG.addColorStop(0, 'rgba(255,255,255,0.42)');
  glassG.addColorStop(0.5, palette.c2);
  glassG.addColorStop(1, palette.c3);
  ctx.fillStyle = glassG;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#FEF08A';
  ctx.stroke();

  // Golden glowing sand inside lower bulb
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy + 78);
  ctx.quadraticCurveTo(cx, cy + 28, cx + 42, cy + 78);
  ctx.closePath();
  ctx.fillStyle = '#FDE047';
  ctx.fill();

  // Top & bottom ornate metallic caps
  const capG = createGoldGradient(ctx, cx - 72, cy - 98, cx + 72, cy + 98);
  for (const cyCap of [cy - 96, cy + 78]) {
    drawRoundedRectPath(ctx, cx - 70, cyCap, 140, 22, 11);
    ctx.fillStyle = capG;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();
  }

  // Lightning Bolt emblem on center
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy - 38);
  ctx.lineTo(cx - 18, cy + 2);
  ctx.lineTo(cx + 2, cy + 2);
  ctx.lineTo(cx - 12, cy + 40);
  ctx.lineTo(cx + 22, cy - 4);
  ctx.lineTo(cx + 2, cy - 4);
  ctx.closePath();
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#B45309';
  ctx.stroke();

  // Hours pill crest at bottom
  drawRoundedRectPath(ctx, cx - 64, cy + 110, 128, 42, 21);
  ctx.fillStyle = '#1E1B4B';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FACC15';
  ctx.stroke();

  ctx.fillStyle = '#FEF08A';
  ctx.font = '900 22px "Vazirmatn", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${hours} ساعته`, cx, cy + 132);

  ctx.restore();
  if (isAnim) {
    drawAnimatedVfxOverlay(ctx, 360, 360, p, tier, '#FEF08A', palette.glow);
  }
  return canvas;
}

export async function renderLuxurySystemAsset(
  assetId: string,
  config: LobbyTextConfig,
  animPhase?: number
): Promise<HTMLCanvasElement | null> {
  const showText = !config.blankMode;
  const isAnim = animPhase !== undefined;
  const p = animPhase ?? 0;

  // 1. Room Level Free Exclusive Profile Frames (room_lvl_frame_001..500 — Architectural Crest/Shield/Archway distinct from Shop & User Frames)
  const roomFrameMatch = /^room_lvl_frame_(\d{2,3})$/.exec(assetId);
  if (roomFrameMatch) {
    const rawNum = parseInt(roomFrameMatch[1], 10);
    const level = Math.min(500, Math.max(1, rawNum));
    const milestone = ROOM_LEVELS_500[level - 1] ?? ROOM_LEVELS_500[0];
    const band = Math.min(9, Math.floor((level - 1) / 50)); // 0..9 across 1..500
    const sub = (level - 1) % 50; // 0..49

    const BAND_PALETTES = [
      { c1: '#FDE68A', c2: '#B45309', c3: '#451A03', glow: 'rgba(245,158,11,0.45)', gem: '#FBBF24' }, // 1-50 Bronze
      { c1: '#F8FAFC', c2: '#94A3B8', c3: '#1E293B', glow: 'rgba(148,163,184,0.45)', gem: '#E2E8F0' }, // 51-100 Silver
      { c1: '#A5F3FC', c2: '#0891B2', c3: '#164E63', glow: 'rgba(34,211,238,0.5)', gem: '#22D3EE' },  // 101-150 Turquoise
      { c1: '#86EFAC', c2: '#15803D', c3: '#052E16', glow: 'rgba(74,222,128,0.5)', gem: '#4ADE80' },  // 151-200 Emerald
      { c1: '#93C5FD', c2: '#1D4ED8', c3: '#172554', glow: 'rgba(96,165,250,0.52)', gem: '#60A5FA' }, // 201-250 Sapphire
      { c1: '#F5D0FE', c2: '#7E22CE', c3: '#2E1065', glow: 'rgba(192,132,252,0.55)', gem: '#C084FC' },// 251-300 Amethyst
      { c1: '#FDA4AF', c2: '#BE123C', c3: '#4C0519', glow: 'rgba(251,113,133,0.55)', gem: '#FB7185' },// 301-350 Ruby
      { c1: '#FEF08A', c2: '#EAB308', c3: '#713F12', glow: 'rgba(250,204,21,0.6)', gem: '#FACC15' },  // 351-400 Gold
      { c1: '#E0F2FE', c2: '#0284C7', c3: '#0C4A6E', glow: 'rgba(56,189,248,0.62)', gem: '#BAE6FD' }, // 401-450 Diamond
      { c1: '#FDE047', c2: '#9333EA', c3: '#1E1B4B', glow: 'rgba(236,72,153,0.65)', gem: '#F472B6' }, // 451-500 Emperor
    ];
    const pal = BAND_PALETTES[band];

    const [canvas, ctx] = createCanvas(340, 340);
    const cx = 170;
    const cy = 172;
    const innerR = 92;
    const pulse = isAnim ? Math.sin(p * Math.PI * 2) : 0;

    if (level >= 35) {
      const aura = ctx.createRadialGradient(cx, cy, innerR, cx, cy, 152 + pulse * 6);
      aura.addColorStop(0, pal.glow);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 340, 340);
    }

    // Stepped diamond corner flares for level 120+ (replaces spinning dashed ring)
    if (level >= 120) {
      ctx.save();
      const flareDist = 132 + (band >= 7 ? 4 : 0) + pulse * 3;
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        const fx = cx + Math.cos(a) * flareDist;
        const fy = cy + Math.sin(a) * flareDist;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(7, 0);
        ctx.lineTo(0, 10);
        ctx.lineTo(-7, 0);
        ctx.closePath();
        ctx.fillStyle = pal.c1;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = pal.gem;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Architectural Side Pillars / Wings distinct from shop rings & user frames
    if (level >= 75) {
      const pillarH = 72 + band * 5;
      for (const dir of [-1, 1] as const) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(dir, 1);
        ctx.beginPath();
        ctx.moveTo(100, -pillarH * 0.45);
        ctx.lineTo(132 + (sub % 4) * 5, -pillarH * 0.72);
        ctx.lineTo(146 + (band >= 7 ? 12 : 0), 0);
        ctx.lineTo(126, pillarH * 0.68);
        ctx.lineTo(96, pillarH * 0.45);
        ctx.closePath();
        const pg = ctx.createLinearGradient(96, -pillarH, 146, pillarH);
        pg.addColorStop(0, pal.c1);
        pg.addColorStop(0.5, pal.c2);
        pg.addColorStop(1, pal.c3);
        ctx.fillStyle = pg;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();
        ctx.restore();
      }
    }

    // Distinct Outer Silhouette per level across 500 levels
    const archVariant = (level - 1) % 4;
    const outerG = ctx.createLinearGradient(40, 40, 300, 300);
    outerG.addColorStop(0, pal.c1);
    outerG.addColorStop(0.45, pal.c2);
    outerG.addColorStop(1, pal.c3);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 14;
    if (archVariant === 0) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 134 - (sub % 4) * 3);
      ctx.quadraticCurveTo(cx + 126, cy - 92, cx + 122, cy + 16);
      ctx.quadraticCurveTo(cx + 114, cy + 114, cx, cy + 132);
      ctx.quadraticCurveTo(cx - 114, cy + 114, cx - 122, cy + 16);
      ctx.quadraticCurveTo(cx - 126, cy - 92, cx, cy - 134 - (sub % 4) * 3);
      ctx.closePath();
    } else if (archVariant === 1) {
      const sides = 8 + (sub % 2) * 2;
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides - Math.PI / 2;
        const rad = i % 2 === 0 ? 128 : 120 + (sub % 4) * 2;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else if (archVariant === 2) {
      ctx.beginPath();
      ctx.moveTo(cx - 116, cy - 94);
      ctx.quadraticCurveTo(cx, cy - 134, cx + 116, cy - 94);
      ctx.lineTo(cx + 122, cy + 28);
      ctx.quadraticCurveTo(cx + 96, cy + 110, cx, cy + 134);
      ctx.quadraticCurveTo(cx - 96, cy + 110, cx - 122, cy + 28);
      ctx.closePath();
    } else {
      const pts = 10 + (sub % 4) * 2;
      ctx.beginPath();
      for (let i = 0; i < pts * 2; i++) {
        const a = (i * Math.PI) / pts - Math.PI / 2;
        const rad = i % 2 === 0 ? 132 : 114;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
    ctx.fillStyle = outerG;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FEF08A';
    ctx.stroke();
    ctx.restore();

    const pipNodes = 6 + (sub % 12);
    for (let k = 0; k < pipNodes; k++) {
      const a = (k * Math.PI * 2) / pipNodes - Math.PI / 2;
      const rx = cx + Math.cos(a) * 108;
      const ry = cy + Math.sin(a) * 108;
      ctx.beginPath();
      ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = k % 2 === 0 ? '#FFFBEB' : pal.gem;
      ctx.fill();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = createGoldBevelFrameGradient(ctx, cx - innerR, cy - innerR, cx + innerR, cy + innerR);
    ctx.stroke();

    if (level >= 350) {
      const crown = await getSprite('crown', IMG_CROWN, 200, 'black');
      ctx.drawImage(crown, cx - 44, 0, 88, 88);
    } else if (level >= 150) {
      drawStar(ctx, cx, cy - 118, 22, 10, 6 + (sub % 2) * 2, '#FFFBEB', pal.c2);
    } else {
      drawMiniDiamond(ctx, cx, cy - 114, 28);
    }

    drawRoundedRectPath(ctx, 84, 284, 172, 40, 14);
    const rib = ctx.createLinearGradient(84, 284, 256, 324);
    rib.addColorStop(0, pal.c3);
    rib.addColorStop(0.5, pal.c2);
    rib.addColorStop(1, pal.c3);
    ctx.fillStyle = rib;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FEF08A';
    ctx.stroke();

    if (showText) {
      ctx.fillStyle = '#FFFBEB';
      ctx.font = '800 17px "Vazirmatn", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`اتاق · سطح ${level}`, 170, 305);
    }

    if (isAnim) {
      drawAnimatedVfxOverlay(
        ctx,
        340,
        340,
        p,
        milestone.tier,
        '#FEF08A',
        pal.glow,
        { cx, cy, r: innerR + 18 },
        level
      );
    }
    return canvas;
  }

  // 1B. User Level Free Exclusive Profile Frames (user_lvl_frame_001..500 — Celestial Lotus / Winged Star Crest distinct from Shop & Room Frames)
  const userFrameMatch = /^user_lvl_frame_(\d{2,3})$/.exec(assetId);
  if (userFrameMatch) {
    const rawNum = parseInt(userFrameMatch[1], 10);
    const level = Math.min(500, Math.max(1, rawNum));
    const milestone = USER_LEVELS_500[level - 1] ?? USER_LEVELS_500[0];
    const band = Math.min(9, Math.floor((level - 1) / 50)); // 0..9 across 1..500
    const sub = (level - 1) % 50;

    const USER_PALETTES = [
      { c1: '#FED7AA', c2: '#EA580C', c3: '#431407', glow: 'rgba(249,115,22,0.45)', gem: '#FDBA74' }, // 1-50 Amber Bronze
      { c1: '#F1F5F9', c2: '#64748B', c3: '#0F172A', glow: 'rgba(148,163,184,0.48)', gem: '#E2E8F0' }, // 51-100 Knight Silver
      { c1: '#99F6E4', c2: '#0D9488', c3: '#134E4A', glow: 'rgba(45,212,191,0.52)', gem: '#5EEAD4' }, // 101-150 Teal Lotus
      { c1: '#BBF7D0', c2: '#16A34A', c3: '#052E16', glow: 'rgba(74,222,128,0.52)', gem: '#4ADE80' }, // 151-200 Emerald Wing
      { c1: '#BFDBFE', c2: '#2563EB', c3: '#172554', glow: 'rgba(96,165,250,0.55)', gem: '#60A5FA' }, // 201-250 Sapphire Commander
      { c1: '#E9D5FF', c2: '#9333EA', c3: '#2E1065', glow: 'rgba(192,132,252,0.58)', gem: '#D8B4FE' }, // 251-300 Cosmic Amethyst
      { c1: '#FECDD3', c2: '#E11D48', c3: '#4C0519', glow: 'rgba(251,113,133,0.58)', gem: '#FB7185' }, // 301-350 Crimson Sultan
      { c1: '#FEF08A', c2: '#D97706', c3: '#451A03', glow: 'rgba(250,204,21,0.62)', gem: '#FDE047' }, // 351-400 Solar Emir
      { c1: '#E0F2FE', c2: '#0284C7', c3: '#082F49', glow: 'rgba(56,189,248,0.65)', gem: '#7DD3FC' }, // 401-450 Celestial Diamond
      { c1: '#FEF9C3', c2: '#EC4899', c3: '#1E1B4B', glow: 'rgba(236,72,153,0.68)', gem: '#FDE047' }, // 451-500 Emperor 500
    ];
    const pal = USER_PALETTES[band];

    const [canvas, ctx] = createCanvas(340, 340);
    const cx = 170;
    const cy = 172;
    const innerR = 90;
    const pulse = isAnim ? Math.sin(p * Math.PI * 2) : 0;

    // Luminous celestial aura
    const aura = ctx.createRadialGradient(cx, cy, innerR, cx, cy, 155 + pulse * 6);
    aura.addColorStop(0, pal.glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 340, 340);

    // Stepped Angelic / Phoenix Wings for User Level 51..500
    if (level >= 51) {
      const feathers = band >= 7 ? 5 : band >= 4 ? 4 : 3;
      const wg = ctx.createLinearGradient(cx - 160, cy - 60, cx + 160, cy + 60);
      wg.addColorStop(0, pal.c1);
      wg.addColorStop(0.55, pal.c2);
      wg.addColorStop(1, pal.c3);
      for (const dir of [-1, 1] as const) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(dir, 1);
        ctx.rotate(isAnim ? pulse * 0.045 : 0);
        for (let f = 0; f < feathers; f++) {
          const a = -0.62 + f * 0.25;
          ctx.beginPath();
          ctx.moveTo(86, Math.sin(a) * 28);
          ctx.quadraticCurveTo(136, Math.sin(a) * 55 - 32, 162 - f * 9, Math.sin(a) * 68 - 36 + f * 16);
          ctx.quadraticCurveTo(124, Math.sin(a) * 66 + 10, 88, Math.sin(a) * 32 + 16);
          ctx.closePath();
          ctx.fillStyle = wg;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = '#FEF08A';
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Celestial Top Halo Rays for User Level 101+ (no spinning dashed circle)
    if (level >= 101) {
      ctx.save();
      for (let r = -3; r <= 3; r++) {
        const a = -Math.PI / 2 + r * 0.22;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 102, cy + Math.sin(a) * 102);
        ctx.lineTo(cx + Math.cos(a) * (132 + band * 2), cy + Math.sin(a) * (132 + band * 2));
        ctx.strokeStyle = r % 2 === 0 ? '#FFFBEB' : pal.c1;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Distinct Celestial Lotus / Diamond Halo Geometry (5 rotating variants across 500 levels)
    const variant = (level - 1) % 5;
    const outerG = ctx.createLinearGradient(36, 36, 304, 304);
    outerG.addColorStop(0, pal.c1);
    outerG.addColorStop(0.5, pal.c2);
    outerG.addColorStop(1, pal.c3);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 14;
    const petals = variant === 0 ? 12 : variant === 1 ? 16 : variant === 2 ? 8 : variant === 3 ? 20 : 10;
    const rPeak = 128 + (sub % 3) * 3;
    const rValley = variant === 2 ? 112 : 114;
    ctx.beginPath();
    for (let i = 0; i < petals * 2; i++) {
      const a = (i * Math.PI) / petals - Math.PI / 2;
      const rad = i % 2 === 0 ? rPeak : rValley;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = outerG;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#FFFBEB';
    ctx.stroke();
    ctx.restore();

    // Inner faceted gems around the celestial bezel
    const gemNodes = 4 + (sub % 8);
    for (let k = 0; k < gemNodes; k++) {
      const a = (k * Math.PI * 2) / gemNodes + Math.PI / 4;
      const gx = cx + Math.cos(a) * 104;
      const gy = cy + Math.sin(a) * 104;
      drawMiniDiamond(ctx, gx, gy, 15 + (band >= 6 ? 3 : 0));
    }

    // Punch crisp hollow circular avatar opening
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = pal.c1;
    ctx.stroke();

    // Top Jewel / Crown Crest
    if (level >= 400) {
      const crown = await getSprite('crown', IMG_CROWN, 200, 'black');
      ctx.drawImage(crown, cx - 44, 0, 88, 88);
    } else {
      drawStar(ctx, cx, cy - 118, 22, 10, 5 + (band % 3), '#FFFBEB', pal.c2);
    }

    // Bottom User Level Ribbon (کاربر · سطح X)
    drawRoundedRectPath(ctx, 80, 284, 180, 40, 20);
    const rib = ctx.createLinearGradient(80, 284, 260, 324);
    rib.addColorStop(0, pal.c3);
    rib.addColorStop(0.5, pal.c2);
    rib.addColorStop(1, pal.c3);
    ctx.fillStyle = rib;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FFFBEB';
    ctx.stroke();

    if (showText) {
      ctx.fillStyle = '#FFFBEB';
      ctx.font = '800 17px "Vazirmatn", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`کاربر · سطح ${level}`, 170, 305);
    }

    if (isAnim) {
      drawAnimatedVfxOverlay(
        ctx,
        340,
        340,
        p,
        milestone.tier,
        pal.c1,
        pal.glow,
        { cx, cy, r: innerR + 18 },
        level + 3
      );
    }
    return canvas;
  }

  // 2. Toman Gem Packs (toman_gem_pack_01..06)
  const gemPackMatch = /^toman_gem_pack_(\d{2})$/.exec(assetId);
  if (gemPackMatch) {
    const tierIdx = parseInt(gemPackMatch[1], 10); // 1..6
    const [canvas, ctx] = createCanvas(320, 320);
    const tier = Math.min(5, tierIdx) as TierLevel;

    const aura = ctx.createRadialGradient(160, 155, 16, 160, 155, 130);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.5)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 320, 320);

    if (tierIdx >= 5) {
      const chest = await getSprite('gift_chest', IMG_GIFT_CHEST, 260, 'black');
      ctx.drawImage(chest, 40, 26, 240, 240);
    }
    const count = Math.min(7, tierIdx + 1);
    for (let i = 0; i < count; i++) {
      const ang = (i - (count - 1) / 2) * 0.42;
      const dx = 160 + Math.sin(ang) * (42 + tierIdx * 6);
      const dy = 160 + Math.abs(Math.sin(ang)) * 18 - (tierIdx >= 5 ? 10 : 0);
      drawMiniDiamond(ctx, dx, dy, 66 + tierIdx * 6);
    }
    drawMiniDiamond(ctx, 160, 148, 96 + tierIdx * 7);
    drawSparkle(ctx, 88, 76, 14, '#E0F2FE');
    drawSparkle(ctx, 232, 82, 12, '#FFFFFF');
    if (isAnim) drawAnimatedVfxOverlay(ctx, 320, 320, p, tier, '#E0F2FE', 'rgba(56,189,248,0.55)');
    return canvas;
  }

  // 3. Toman Coin Packs (toman_coin_pack_01..06)
  const coinPackMatch = /^toman_coin_pack_(\d{2})$/.exec(assetId);
  if (coinPackMatch) {
    const tierIdx = parseInt(coinPackMatch[1], 10); // 1..6
    const [canvas, ctx] = createCanvas(320, 320);
    const tier = Math.min(5, tierIdx) as TierLevel;

    const aura = ctx.createRadialGradient(160, 160, 16, 160, 160, 130);
    aura.addColorStop(0, 'rgba(250, 204, 21, 0.5)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 320, 320);

    if (tierIdx >= 4) {
      const chest = await getSprite('gift_chest', IMG_GIFT_CHEST, 280, 'black');
      ctx.drawImage(chest, 30, 20, 260, 260);
    }
    const coinCount = tierIdx + 2;
    for (let i = 0; i < coinCount; i++) {
      const a = (i * Math.PI * 2) / coinCount;
      const dist = tierIdx >= 4 ? 76 : 48;
      drawMiniCoin(ctx, 160 + Math.cos(a) * dist, 168 + Math.sin(a) * (dist * 0.52), 32 + tierIdx * 2);
    }
    drawMiniCoin(ctx, 160, 152, 54 + tierIdx * 4);
    drawSparkle(ctx, 82, 74, 14, '#FFFBEB');
    drawSparkle(ctx, 236, 78, 12, '#FEF08A');
    if (isAnim) drawAnimatedVfxOverlay(ctx, 320, 320, p, tier, '#FEF08A', 'rgba(250,204,21,0.55)');
    return canvas;
  }

  switch (assetId) {
    // ---- ROOM LEVELING ----
    case 'room_levelup_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 920);
      drawLuxuryModalPanel(ctx, 960, 920, '#6B21A8', '#15082E', 52);
      const crown = await getSprite('crown', IMG_CROWN, 240, 'black');
      ctx.drawImage(crown, 370, 26, 220, 220);

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 52px "Vazirmatn", sans-serif';
        ctx.fillText('تبریک! اتاق شما ارتقا یافت', 480, 290);
        ctx.fillStyle = '#BAE6FD';
        ctx.font = '600 28px "Vazirmatn", sans-serif';
        ctx.fillText('ارتقا با هدایای الماسی · قاب رایگان سطح ۱ تا ۵۰۰ آزاد شد', 480, 355);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 960, 920, p, 5, '#FEF08A', 'rgba(250,204,21,0.45)');
      return canvas;
    }

    // ---- USER LEVELING (1..500) ----
    case 'user_levelup_modal_9slice': {
      const [canvas, ctx] = createCanvas(960, 920);
      drawLuxuryModalPanel(ctx, 960, 920, '#0369A1', '#0F172A', 52);
      drawMiniDiamond(ctx, 480, 128, 128);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#E0F2FE';
        ctx.font = '900 52px "Vazirmatn", sans-serif';
        ctx.fillText('ارتقای سطح کاربر! 💎', 480, 290);
        ctx.fillStyle = '#FEF08A';
        ctx.font = '600 28px "Vazirmatn", sans-serif';
        ctx.fillText('میزهای جدید منچ و قاب رایگان کاربر (۱ تا ۵۰۰) باز شد', 480, 355);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 960, 920, p, 5, '#E0F2FE', 'rgba(56,189,248,0.5)');
      return canvas;
    }

    case 'user_level_badge_crest': {
      const [canvas, ctx] = createCanvas(260, 260);
      drawStar(ctx, 130, 130, 108, 76, 6, '#E0F2FE', '#0284C7');
      ctx.beginPath();
      ctx.arc(130, 130, 68, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#E0F2FE';
        ctx.font = '900 34px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('سطح ۵۰', 130, 132);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 260, 260, p, 4, '#E0F2FE', 'rgba(56,189,248,0.55)');
      return canvas;
    }

    case 'user_level_xp_bar_bg_9slice': {
      const [canvas, ctx] = createCanvas(720, 72);
      drawRoundedRectPath(ctx, 8, 8, 704, 56, 28);
      ctx.fillStyle = '#082F49';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#38BDF8';
      ctx.stroke();
      return canvas;
    }

    case 'room_level_badge_crest': {
      const [canvas, ctx] = createCanvas(260, 260);
      drawStar(ctx, 130, 130, 108, 76, 8, '#FEF08A', '#B45309');
      ctx.beginPath();
      ctx.arc(130, 130, 68, 0, Math.PI * 2);
      ctx.fillStyle = '#2E1065';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFBEB';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 38px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('سطح ۱۰', 130, 132);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 260, 260, p, 4, '#FEF08A', 'rgba(250,204,21,0.5)');
      return canvas;
    }

    case 'room_level_xp_bar_bg_9slice': {
      const [canvas, ctx] = createCanvas(720, 72);
      drawRoundedRectPath(ctx, 8, 8, 704, 56, 28);
      ctx.fillStyle = '#120826';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = createGoldGradient(ctx, 8, 8, 712, 64);
      ctx.stroke();
      return canvas;
    }

    case 'room_level_xp_bar_fill_9slice': {
      const [canvas, ctx] = createCanvas(680, 46);
      drawRoundedRectPath(ctx, 4, 4, 672, 38, 19);
      const g = ctx.createLinearGradient(0, 4, 680, 42);
      g.addColorStop(0, '#A855F7');
      g.addColorStop(0.55, '#F59E0B');
      g.addColorStop(1, '#FEF08A');
      ctx.fillStyle = g;
      ctx.fill();
      return canvas;
    }

    case 'room_free_frame_card_9slice': {
      const [canvas, ctx] = createCanvas(440, 320);
      drawLuxuryModalPanel(ctx, 440, 320, '#4C1D95', '#170B33', 36);
      if (showText) {
        ctx.fillStyle = '#4ADE80';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('هدیه رایگان ارتقای سطح اتاق', 220, 276);
      }
      return canvas;
    }

    // ---- LOADING SCREEN & TIPS ----
    case 'loading_screen_bg_royal': {
      const [canvas, ctx] = createCanvas(1080, 1920);
      const img = await loadImage(IMG_LOADING_SPLASH);
      drawCoverImage(ctx, img, 0, 0, 1080, 1920);
      return canvas;
    }

    case 'loading_progress_track_9slice': {
      const [canvas, ctx] = createCanvas(880, 76);
      drawRoundedRectPath(ctx, 10, 10, 860, 56, 28);
      ctx.fillStyle = 'rgba(13, 6, 30, 0.92)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 10, 10, 870, 66);
      ctx.stroke();
      drawMiniDiamond(ctx, 36, 38, 30);
      drawMiniDiamond(ctx, 844, 38, 30);
      return canvas;
    }

    case 'loading_progress_fill_9slice': {
      const [canvas, ctx] = createCanvas(840, 48);
      drawRoundedRectPath(ctx, 4, 4, 832, 40, 20);
      const g = ctx.createLinearGradient(0, 4, 840, 44);
      g.addColorStop(0, '#B45309');
      g.addColorStop(0.5, '#FACC15');
      g.addColorStop(1, '#FFFBEB');
      ctx.fillStyle = g;
      ctx.fill();
      if (isAnim) drawAnimatedVfxOverlay(ctx, 840, 48, p, 4, '#FFFFFF', 'rgba(253,224,71,0.55)');
      return canvas;
    }

    case 'loading_tip_banner_9slice': {
      const [canvas, ctx] = createCanvas(920, 160);
      drawLuxuryModalPanel(ctx, 920, 160, 'rgba(59, 7, 100, 0.92)', 'rgba(15, 10, 36, 0.96)', 34);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 26px "Vazirmatn", sans-serif';
        ctx.fillText(LOADING_TIPS_FA[0], 460, 82);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 920, 160, p, 3, '#FEF08A', 'rgba(250,204,21,0.4)');
      return canvas;
    }

    case 'loading_emblem_spinner': {
      const [canvas, ctx] = createCanvas(220, 220);
      ctx.save();
      ctx.translate(110, 110);
      ctx.rotate(p * Math.PI * 2);
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 1.6);
      ctx.strokeStyle = createGoldGradient(ctx, -82, -82, 82, 82);
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.rotate(-p * Math.PI * 4);
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 1.3);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
      drawStar(ctx, 110, 110, 30, 13, 6, '#FFFBEB', '#F59E0B');
      return canvas;
    }

    // ---- INVITE FRIENDS (1..30) ----
    case 'invite_modal_bg_9slice': {
      const [canvas, ctx] = createCanvas(980, 1420);
      drawLuxuryModalPanel(ctx, 980, 1420, '#581C87', '#110726', 52);
      return canvas;
    }

    case 'invite_header_banner_9slice': {
      const [canvas, ctx] = createCanvas(940, 240);
      drawLuxuryModalPanel(ctx, 940, 240, '#7E22CE', '#3B0764', 40);
      const shopArt = await getSprite('shop', IMG_SHOP, 200, 'emerald_flood');
      ctx.drawImage(shopArt, 36, 22, 190, 190);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 42px "Vazirmatn", sans-serif';
        ctx.fillText('دعوت دوستان · پاداش ۱ تا ۳۰ نفر', 890, 96);
        ctx.fillStyle = '#F3E8FF';
        ctx.font = '600 26px "Vazirmatn", sans-serif';
        ctx.fillText('با هر دعوت سکه، الماس و در ۳۰ دعوت قاب افسانه‌ای بگیرید', 890, 160);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 940, 240, p, 4, '#FEF08A', 'rgba(250,204,21,0.45)');
      return canvas;
    }

    case 'invite_code_box_9slice': {
      const [canvas, ctx] = createCanvas(860, 110);
      drawRoundedRectPath(ctx, 8, 8, 844, 94, 28);
      ctx.fillStyle = '#140A2D';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      drawRoundedRectPath(ctx, 24, 20, 210, 70, 35);
      ctx.fillStyle = createGoldGradient(ctx, 24, 20, 234, 90);
      ctx.fill();
      if (showText) {
        ctx.fillStyle = '#291503';
        ctx.font = '900 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('کپی کد دعوت', 129, 56);

        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 32px "JetBrains Mono", monospace';
        ctx.fillText('DARA-7788', 540, 56);
      }
      return canvas;
    }

    case 'invite_milestone_card_9slice': {
      const [canvas, ctx] = createCanvas(860, 160);
      drawLuxuryModalPanel(ctx, 860, 160, '#4C1D95', '#1E1B4B', 30);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 30px "Vazirmatn", sans-serif';
        ctx.fillText('دعوت ۱۰ دوست · ۱۵,۰۰۰ سکه + ۱۵۰ الماس', 810, 86);
      }
      return canvas;
    }

    case 'invite_progress_bar_9slice': {
      const [canvas, ctx] = createCanvas(860, 56);
      drawRoundedRectPath(ctx, 6, 6, 848, 44, 22);
      ctx.fillStyle = '#0F0724';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#A855F7';
      ctx.stroke();

      drawRoundedRectPath(ctx, 12, 12, 540, 32, 16);
      ctx.fillStyle = createGoldGradient(ctx, 12, 12, 552, 44);
      ctx.fill();
      return canvas;
    }

    case 'invite_reward_badge_claimed':
    case 'invite_reward_badge_locked': {
      const claimed = assetId === 'invite_reward_badge_claimed';
      const [canvas, ctx] = createCanvas(180, 72);
      drawRoundedRectPath(ctx, 6, 6, 168, 60, 30);
      ctx.fillStyle = claimed ? '#16A34A' : '#1E1B4B';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = claimed ? '#FEF08A' : 'rgba(148, 163, 184, 0.5)';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = claimed ? '#FFFFFF' : '#94A3B8';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(claimed ? 'دریافت شد ✓' : 'قفل است', 90, 37);
      }
      return canvas;
    }

    case 'invite_frame_exclusive_30': {
      const base = await renderTieredFrame(50, animPhase);
      const [canvas, ctx] = createCanvas(360, 360);
      ctx.drawImage(base, 10, 6);
      drawRoundedRectPath(ctx, 94, 296, 172, 40, 20);
      ctx.fillStyle = '#6B21A8';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 20px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('سفیر ۳۰ دعوت', 180, 317);
      }
      return canvas;
    }

    // ---- DAILY REWARDS (7 DAYS) ----
    case 'daily_reward_modal_bg_9slice': {
      const [canvas, ctx] = createCanvas(980, 1260);
      drawLuxuryModalPanel(ctx, 980, 1260, '#6B21A8', '#14082C', 54);
      const crown = await getSprite('crown', IMG_CROWN, 200, 'black');
      ctx.drawImage(crown, 390, 18, 200, 200);
      if (showText) {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 48px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('جایزه روزانه هفتگی DARA', 490, 245);
      }
      return canvas;
    }

    case 'daily_day_card_normal_9slice':
    case 'daily_day_card_active_9slice':
    case 'daily_day_card_claimed_9slice': {
      const isActive = assetId === 'daily_day_card_active_9slice';
      const isClaimed = assetId === 'daily_day_card_claimed_9slice';
      const [canvas, ctx] = createCanvas(290, 340);
      drawLuxuryModalPanel(
        ctx,
        290,
        340,
        isActive ? '#9333EA' : isClaimed ? '#064E3B' : '#3B0764',
        isActive ? '#4C1D95' : isClaimed ? '#022C22' : '#170B33',
        32
      );
      drawMiniCoin(ctx, 145, 165, 58);
      if (isClaimed) {
        ctx.beginPath();
        ctx.arc(235, 54, 24, 0, Math.PI * 2);
        ctx.fillStyle = '#22C55E';
        ctx.fill();
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(224, 54);
        ctx.lineTo(232, 62);
        ctx.lineTo(246, 44);
        ctx.stroke();
      }
      if (showText) {
        ctx.fillStyle = isActive ? '#FEF08A' : '#FFFFFF';
        ctx.font = '800 26px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isActive ? 'امروز آماده دریافت' : isClaimed ? 'دریافت شد' : 'روز سوم', 145, 62);
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.fillText('۵,۰۰۰ سکه', 145, 290);
      }
      if (isActive && isAnim) {
        drawAnimatedVfxOverlay(ctx, 290, 340, p, 4, '#FEF08A', 'rgba(250,204,21,0.55)');
      }
      return canvas;
    }

    case 'daily_day7_grand_card_9slice': {
      const [canvas, ctx] = createCanvas(900, 300);
      drawLuxuryModalPanel(ctx, 900, 300, '#9D174D', '#3B0764', 44);
      const chest = await getSprite('gift_chest', IMG_GIFT_CHEST, 240, 'black');
      ctx.drawImage(chest, 34, 30, 240, 240);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText('جایزه بزرگ روز هفتم ★', 840, 108);
        ctx.fillStyle = '#FBCFE8';
        ctx.font = '700 28px "Vazirmatn", sans-serif';
        ctx.fillText('۲۵,۰۰۰ سکه + ۵۰۰ الماس + قاب طلایی هفتگی', 840, 178);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 900, 300, p, 5, '#FEF08A', 'rgba(250,204,21,0.55)');
      return canvas;
    }

    case 'daily_claim_burst_vfx': {
      const [canvas, ctx] = createCanvas(420, 420);
      const cx = 210;
      const cy = 210;
      const rot = p * Math.PI * 2;
      const pulse = 0.88 + 0.16 * Math.sin(p * Math.PI * 2);

      // Sunburst rays
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot * 0.5);
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.08) * 195 * pulse, Math.sin(a - 0.08) * 195 * pulse);
        ctx.lineTo(Math.cos(a + 0.08) * 195 * pulse, Math.sin(a + 0.08) * 195 * pulse);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.38)' : 'rgba(192, 132, 252, 0.25)';
        ctx.fill();
      }
      ctx.restore();

      const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 150);
      halo.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
      halo.addColorStop(0.45, 'rgba(250, 204, 21, 0.45)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 150, 0, Math.PI * 2);
      ctx.fill();

      // Flying coins & gems & sparkles
      for (let i = 0; i < 6; i++) {
        const a = rot + (i * Math.PI * 2) / 6;
        const r = 95 + Math.sin(p * Math.PI * 4 + i) * 18;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i % 2 === 0) drawMiniCoin(ctx, px, py, 20);
        else drawMiniDiamond(ctx, px, py, 34);
      }
      drawStar(ctx, cx, cy, 48 * pulse, 20 * pulse, 8, '#FFFFFF', '#F59E0B');
      return canvas;
    }

    // ---- MENSCH HOURLY BOOSTERS & TOMAN PRICE BOX ----
    case 'booster_panel_card_9slice': {
      const [canvas, ctx] = createCanvas(440, 540);
      drawLuxuryModalPanel(ctx, 440, 540, '#581C87', '#13092B', 40);
      return canvas;
    }

    case 'shop_price_box_toman_9slice': {
      const [canvas, ctx] = createCanvas(300, 76);
      drawRoundedRectPath(ctx, 6, 6, 288, 64, 20);
      const bg = ctx.createLinearGradient(0, 6, 0, 70);
      bg.addColorStop(0, '#16A34A');
      bg.addColorStop(0.55, '#15803D');
      bg.addColorStop(1, '#052E16');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#FFFBEB';
        ctx.font = '900 26px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('۴۹,۰۰۰ تومان', 150, 40);
      }
      return canvas;
    }

    case 'booster_2h_royal':
      return drawHourglassBooster(2, 2, animPhase);
    case 'booster_4h_royal':
      return drawHourglassBooster(4, 3, animPhase);
    case 'booster_6h_royal':
      return drawHourglassBooster(6, 4, animPhase);
    case 'booster_10h_mythic':
      return drawHourglassBooster(10, 5, animPhase);

    case 'toman_shop_section_banner_9slice': {
      const [canvas, ctx] = createCanvas(980, 220);
      drawLuxuryModalPanel(ctx, 980, 220, '#065F46', '#1E1B4B', 40);
      const ring = await getSprite('gift_ring', IMG_GIFT_RING, 180, 'black');
      ctx.drawImage(ring, 38, 22, 176, 176);
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 42px "Vazirmatn", sans-serif';
        ctx.fillText('فروش ویژه الماس، سکه و شتاب‌دهنده (تومانی)', 920, 88);
        ctx.fillStyle = '#A7F3D0';
        ctx.font = '600 26px "Vazirmatn", sans-serif';
        ctx.fillText('تحویل آنی در حساب کاربری · قیمت به تومان با تخفیف پلکانی', 920, 152);
      }
      if (isAnim) drawAnimatedVfxOverlay(ctx, 980, 220, p, 4, '#FEF08A', 'rgba(74,222,128,0.45)');
      return canvas;
    }

    default:
      return null;
  }
}
