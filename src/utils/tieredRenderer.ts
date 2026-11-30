import { LobbyTextConfig, TierLevel } from '../types/assets';
import { getTierForIndex } from './tieredCatalogGenerator';
import {
  createCanvas,
  createGoldBevelFrameGradient,
  createGoldGradient,
  drawRoundedRectPath,
  drawSparkle,
  extractTransparentSprite,
  loadImage,
} from './imageProcessing';

const IMG_CROWN = '/src/assets/images/dara_crown_art_1796066233907.jpg';
const IMG_TROPHY = '/src/assets/images/dara_trophy_art_1796066234783.jpg';
const IMG_SHOP = '/src/assets/images/dara_shop_art_1796066234667.jpg';
const IMG_GIFT_ROSE = '/src/assets/images/dara_gift_rose_1796066672929.jpg';
const IMG_GIFT_CHEST = '/src/assets/images/dara_gift_chest_1796066674470.jpg';
const IMG_GIFT_LAMP = '/src/assets/images/dara_gift_lamp_1796066674325.jpg';
const IMG_GIFT_RING = '/src/assets/images/dara_gift_ring_1796066674132.jpg';
const IMG_GIFT_HEART = '/src/assets/images/dara_gift_heart_1796066674616.jpg';

const cache = new Map<string, HTMLCanvasElement>();

async function getSprite(
  key: string,
  src: string,
  size: number,
  strategy: 'black' | 'magenta' | 'emerald_flood'
): Promise<HTMLCanvasElement> {
  const k = `${key}_${size}`;
  if (cache.has(k)) return cache.get(k)!;
  const img = await loadImage(src);
  const res = extractTransparentSprite(img, size, strategy);
  cache.set(k, res);
  return res;
}

interface MaterialTheme {
  light: string;
  mid: string;
  dark: string;
  accent: string;
  glow: string;
  rim: string;
}

const THEMES: MaterialTheme[] = [
  { light: '#FCD34D', mid: '#B45309', dark: '#451A03', accent: '#F59E0B', glow: 'rgba(245,158,11,0.42)', rim: '#FEF3C7' }, // Bronze-Gold
  { light: '#F8FAFC', mid: '#94A3B8', dark: '#334155', accent: '#E2E8F0', glow: 'rgba(148,163,184,0.42)', rim: '#FFFFFF' }, // Silver
  { light: '#A5F3FC', mid: '#06B6D4', dark: '#164E63', accent: '#22D3EE', glow: 'rgba(34,211,238,0.48)', rim: '#ECFEFF' }, // Turquoise
  { light: '#86EFAC', mid: '#16A34A', dark: '#052E16', accent: '#4ADE80', glow: 'rgba(74,222,128,0.48)', rim: '#DCFCE7' }, // Emerald
  { light: '#93C5FD', mid: '#2563EB', dark: '#172554', accent: '#60A5FA', glow: 'rgba(96,165,250,0.5)', rim: '#EFF6FF' }, // Sapphire
  { light: '#F5D0FE', mid: '#9333EA', dark: '#3B0764', accent: '#C084FC', glow: 'rgba(192,132,252,0.52)', rim: '#FAF5FF' }, // Amethyst
  { light: '#FDA4AF', mid: '#E11D48', dark: '#4C0519', accent: '#FB7185', glow: 'rgba(251,113,133,0.52)', rim: '#FFF1F2' }, // Ruby
  { light: '#FEF08A', mid: '#EAB308', dark: '#713F12', accent: '#FACC15', glow: 'rgba(250,204,21,0.58)', rim: '#FFFBEB' }, // Imperial Gold
  { light: '#E0F2FE', mid: '#38BDF8', dark: '#0C4A6E', accent: '#7DD3FC', glow: 'rgba(125,211,252,0.58)', rim: '#F0F9FF' }, // Celestial Ice
  { light: '#FDE047', mid: '#A855F7', dark: '#1E1B4B', accent: '#EC4899', glow: 'rgba(236,72,153,0.58)', rim: '#FEF9C3' }, // Cosmic Mythic
];

function getTheme(index1to50: number): MaterialTheme {
  const tier = getTierForIndex(index1to50);
  const offset = (index1to50 - 1) % THEMES.length;
  if (tier === 5 && index1to50 >= 47) return THEMES[9];
  if (tier === 4 && offset < 2) return THEMES[7];
  return THEMES[offset];
}

function drawMiniStar(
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
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.85)';
  ctx.stroke();
  ctx.restore();
}

function drawGemstone(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  theme: MaterialTheme
) {
  ctx.save();
  const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 1, cx, cy, r);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.35, theme.light);
  g.addColorStop(0.85, theme.mid);
  g.addColorStop(1, theme.dark);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#FEF08A';
  ctx.stroke();
  ctx.restore();
}

function drawDiamondCutGem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  theme: MaterialTheme
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.85, 0);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.85, 0);
  ctx.closePath();
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.35, theme.light);
  g.addColorStop(0.75, theme.mid);
  g.addColorStop(1, theme.dark);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#FFFBEB';
  ctx.stroke();
  ctx.restore();
}

function drawLaurelArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  count: number,
  topColor: string,
  botColor: string
) {
  for (const dir of [-1, 1] as const) {
    for (let i = 0; i < count; i++) {
      const ang = Math.PI * 0.72 - i * (1.25 / Math.max(4, count));
      const lx = cx + dir * Math.sin(ang) * radius;
      const ly = cy + Math.cos(ang) * radius;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(dir * (-ang + 0.55));
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 7.5, 0, 0, Math.PI * 2);
      const lg = ctx.createLinearGradient(-12, -6, 12, 6);
      lg.addColorStop(0, topColor);
      lg.addColorStop(1, botColor);
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#78350F';
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawWingPair(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  feathers: number,
  theme: MaterialTheme,
  flapOffset = 0
) {
  const wingG = ctx.createLinearGradient(cx - 170, cy - 60, cx + 170, cy + 60);
  wingG.addColorStop(0, theme.light);
  wingG.addColorStop(0.5, theme.accent);
  wingG.addColorStop(1, theme.mid);

  for (const dir of [-1, 1] as const) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dir, 1);
    ctx.rotate(flapOffset);
    for (let f = 0; f < feathers; f++) {
      ctx.beginPath();
      const baseA = -0.6 + f * 0.28;
      const len = outerR + 48 - f * 9;
      ctx.moveTo(outerR * 0.74, Math.sin(baseA) * 32);
      ctx.quadraticCurveTo(
        outerR + 30,
        Math.sin(baseA) * 58 - 32,
        len,
        Math.sin(baseA) * 74 - 36 + f * 15
      );
      ctx.quadraticCurveTo(
        outerR + 18,
        Math.sin(baseA) * 74 + 12,
        outerR * 0.78,
        Math.sin(baseA) * 36 + 16
      );
      ctx.closePath();
      ctx.fillStyle = wingG;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = theme.dark;
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Shared animated graphic VFX overlay for sprites & UI elements.
 * Uses 4 distinct, non-repetitive effects (Aurora Ribbons, Royal Rays & Rising Embers,
 * Floating Prismatic Crystal Shards, Cross-Beam Light Needles) — zero spinning dashed circles!
 */
export function drawAnimatedVfxOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  tier: TierLevel,
  accentColor = '#FEF08A',
  glowColor = 'rgba(250, 204, 21, 0.55)',
  hollowRadius?: { cx: number; cy: number; r: number },
  variantSeed = 1
) {
  const p = ((phase % 1) + 1) % 1;
  const cx = hollowRadius ? hollowRadius.cx : w / 2;
  const cy = hollowRadius ? hollowRadius.cy : h / 2;
  const styleIdx = Math.abs(variantSeed) % 4;

  // 1. Diagonal sweeping specular gloss masked strictly onto existing opaque pixels
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const sweepX = -w * 0.4 + p * (w * 1.8);
  const beamW = 44 + tier * 11;
  const beam = ctx.createLinearGradient(sweepX - beamW, 0, sweepX + beamW, h);
  beam.addColorStop(0, 'rgba(255,255,255,0)');
  beam.addColorStop(0.44, 'rgba(255,255,255,0.16)');
  beam.addColorStop(0.5, `rgba(255,255,255,${0.34 + tier * 0.05})`);
  beam.addColorStop(0.56, 'rgba(255,255,255,0.16)');
  beam.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // 2. Ambient breathing back-glow (never obscures hollow center)
  if (tier >= 2 && !hollowRadius) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    const auraR = Math.min(w, h) * (0.42 + 0.04 * Math.sin(p * Math.PI * 2));
    const aura = ctx.createRadialGradient(cx, cy, auraR * 0.18, cx, cy, auraR);
    aura.addColorStop(0, glowColor);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Four Distinct Cool VFX Styles (Zero circular dashed ring + stars)
  ctx.save();
  const safeMinR = hollowRadius ? hollowRadius.r + 12 : Math.min(w, h) * 0.28;

  if (styleIdx === 0) {
    // Style A: Flowing Aurora Light Ribbons & Vertical Lens-Flare Needles
    for (let wave = 0; wave < 2 + Math.floor(tier / 2); wave++) {
      const yBase = cy + (wave - 0.5) * (h * 0.16);
      const amp = 12 + tier * 3;
      ctx.beginPath();
      for (let t = 0; t <= 16; t++) {
        const u = t / 16;
        const x = w * 0.12 + u * (w * 0.76);
        const y = yBase + Math.sin(u * Math.PI * 2.5 + p * Math.PI * 2 + wave * 1.4) * amp;
        if (hollowRadius && Math.hypot(x - cx, y - cy) < safeMinR - 4) continue;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = wave % 2 === 0 ? glowColor : accentColor;
      ctx.globalAlpha = 0.45 + 0.25 * Math.sin(p * Math.PI * 2 + wave);
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (styleIdx === 1) {
    // Style B: Rising Royal Embers & Diagonal Light Pillars
    const emberCount = 4 + tier * 2;
    for (let i = 0; i < emberCount; i++) {
      const frac = ((p + i / emberCount) % 1);
      const ex = cx + Math.sin(i * 2.4 + frac * 4) * (w * 0.34);
      const ey = h * 0.88 - frac * (h * 0.76);
      if (hollowRadius && Math.hypot(ex - cx, ey - cy) < safeMinR - 4) continue;
      const alpha = Math.sin(frac * Math.PI);
      const er = 3 + (i % 3) * 1.6;
      const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, er * 2.5);
      eg.addColorStop(0, '#FFFFFF');
      eg.addColorStop(0.45, accentColor);
      eg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (styleIdx === 2) {
    // Style C: Levitating Geometric Crystal Shards (Faceted Diamonds drifting smoothly)
    const shardCount = 3 + tier;
    for (let i = 0; i < shardCount; i++) {
      const angle = (i * 2.399) + variantSeed * 0.7;
      const dist = safeMinR + 10 + (i % 3) * 9;
      const bob = Math.sin(p * Math.PI * 2 + i * 1.3) * 7;
      const sx = cx + Math.cos(angle) * dist;
      const sy = cy + Math.sin(angle) * dist + bob;
      if (sx < 10 || sx > w - 10 || sy < 10 || sy > h - 10) continue;

      const sR = 5 + tier * 1.3;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(bob * 0.04 + i * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -sR);
      ctx.lineTo(sR * 0.65, 0);
      ctx.lineTo(0, sR);
      ctx.lineTo(-sR * 0.65, 0);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : accentColor;
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(p * Math.PI * 2 + i);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  } else {
    // Style D: Cross-Beam Prismatic Flares & Side Light Wings
    const flareCount = 2 + tier;
    for (let i = 0; i < flareCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const span = safeMinR + 12 + Math.floor(i / 2) * 14;
      const fx = cx + side * Math.min(w * 0.42, span);
      const fy = cy + (((i * 47 + Math.round(p * 120)) % Math.round(h * 0.64)) - h * 0.32);
      if (hollowRadius && Math.hypot(fx - cx, fy - cy) < safeMinR - 4) continue;
      const len = 10 + tier * 3 * (0.5 + 0.5 * Math.sin(p * Math.PI * 4 + i));
      ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : accentColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(fx - len, fy);
      ctx.lineTo(fx + len, fy);
      ctx.moveTo(fx, fy - len * 0.7);
      ctx.lineTo(fx, fy + len * 0.7);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// =========================================================================
// 1. 50 TIERED AVATAR FRAMES (PATTERNED, STEPPED & ANIMATED HOLLOW RINGS)
// =========================================================================
export async function renderTieredFrame(
  idx: number,
  animPhase?: number
): Promise<HTMLCanvasElement> {
  const tier = getTierForIndex(idx);
  const theme = getTheme(idx);
  const w = 340;
  const h = 340;
  const [canvas, ctx] = createCanvas(w, h);
  const cx = 170;
  const cy = 182;
  const outerR = 115 + tier * 2.2;
  const innerR = 96;
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;
  const pulse = isAnim ? Math.sin(p * Math.PI * 2) : 0;

  ctx.save();

  // Pulsing outer aura for Tier 3..5
  if (tier >= 3) {
    const auraR = outerR + 28 + pulse * 5;
    const aura = ctx.createRadialGradient(cx, cy, outerR - 8, cx, cy, auraR);
    aura.addColorStop(0, theme.glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowColor = 'rgba(0,0,0,0.52)';
  ctx.shadowBlur = 14;

  // Tier 4 & 5 Wings (with subtle flap when animated)
  if (tier >= 4 && (idx % 2 === 1 || tier === 5)) {
    drawWingPair(
      ctx,
      cx,
      cy,
      outerR - 6,
      tier === 5 ? 4 : 3,
      theme,
      isAnim ? Math.sin(p * Math.PI * 2) * 0.05 : 0
    );
  }

  // Tier 3..5 Laurel Wreaths
  if (tier >= 3 && (idx % 3 === 0 || tier >= 4)) {
    drawLaurelArc(ctx, cx, cy, outerR + 9, tier + 2, '#FEF08A', theme.mid);
  }

  // Tier 4 & 5 Side Geometric Crown Spires (replacing spinning dashed circle)
  if (tier >= 4) {
    for (const dir of [-1, 1] as const) {
      ctx.save();
      ctx.translate(cx + dir * (outerR + 8), cy);
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(dir * 12, 0);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fillStyle = theme.accent;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#FFFBEB';
      ctx.stroke();
      ctx.restore();
    }
  }

  // Main outer metallic ring body (patterned silhouette varies per item)
  const rg = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
  rg.addColorStop(0, theme.light);
  rg.addColorStop(0.35, theme.accent);
  rg.addColorStop(0.7, theme.mid);
  rg.addColorStop(1, theme.rim);

  const shapeVariant = idx % 4;
  if (shapeVariant === 2 && tier >= 2) {
    // Scalloped Arabesque Lotus Frame
    const petals = 16;
    ctx.beginPath();
    for (let s = 0; s < petals * 2; s++) {
      const a = (s * Math.PI) / petals;
      const rad = s % 2 === 0 ? outerR + 5 : outerR - 3;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shapeVariant === 3 && tier >= 3) {
    // Faceted Royal Shield / Octagon Bezel
    const sides = 12;
    ctx.beginPath();
    for (let s = 0; s < sides; s++) {
      const a = (s * Math.PI * 2) / sides;
      const rad = outerR + (s % 2 === 0 ? 4 : -1);
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  }
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Intricate Guilloché / Braided Rope Engraving Pattern inside ring band
  const midR = (outerR + innerR) / 2;
  ctx.save();
  // Engraved circular groove
  ctx.beginPath();
  ctx.arc(cx, cy, midR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20, 8, 42, 0.35)';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Diagonal braided notches or filigree dots around the ring
  const notchCount = 24 + tier * 8;
  for (let n = 0; n < notchCount; n++) {
    const a = (n * Math.PI * 2) / notchCount;
    const x1 = cx + Math.cos(a) * (innerR + 3);
    const y1 = cy + Math.sin(a) * (innerR + 3);
    const x2 = cx + Math.cos(a + 0.08) * (outerR - 3);
    const y2 = cy + Math.sin(a + 0.08) * (outerR - 3);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle =
      n % 2 === 0 ? 'rgba(255, 251, 235, 0.42)' : 'rgba(40, 15, 70, 0.32)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Arabesque filigree arches along inner border for Tier 2+
  if (tier >= 2) {
    const archCount = 12 + tier * 2;
    for (let k = 0; k < archCount; k++) {
      const a = (k * Math.PI * 2) / archCount;
      const ax = cx + Math.cos(a) * (innerR + 6);
      const ay = cy + Math.sin(a) * (innerR + 6);
      ctx.beginPath();
      ctx.arc(ax, ay, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
    }
  }
  ctx.restore();

  // Punch crisp hollow center BEFORE final rim strokes & animated gloss
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Inner & Outer Metallic Rims
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 1, 0, Math.PI * 2);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = theme.rim;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = tier >= 3 ? '#FEF08A' : theme.rim;
  ctx.stroke();

  // Progressive gemstones around the ring
  const gemCount =
    tier === 1 ? (idx % 2 === 0 ? 4 : 2) : tier === 2 ? 4 : tier === 3 ? 6 : tier === 4 ? 8 : 10;
  for (let g = 0; g < gemCount; g++) {
    const a = (g * Math.PI * 2) / gemCount + Math.PI / 2;
    const gx = cx + Math.cos(a) * midR;
    const gy = cy + Math.sin(a) * midR;
    if (tier >= 4 && g % 2 === 0) {
      drawDiamondCutGem(ctx, gx, gy, 7 + tier * 0.7, theme);
    } else {
      drawGemstone(ctx, gx, gy, 5.5 + tier * 0.7, theme);
    }
  }

  // Bottom filigree ribbon accent for Tier 3+
  if (tier >= 3) {
    drawRoundedRectPath(ctx, cx - 52, cy + outerR - 16, 104, 24, 12);
    ctx.fillStyle = theme.dark;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FDE047';
    ctx.stroke();
    drawDiamondCutGem(ctx, cx, cy + outerR - 4, 9, theme);
  }

  // Top Crown / Crest for Tier 3..5
  if (tier === 5 && idx >= 45) {
    const crown = await getSprite('crown', IMG_CROWN, 256, 'black');
    ctx.drawImage(crown, cx - 54, 4, 108, 108);
  } else if (tier >= 4) {
    drawMiniStar(ctx, cx, cy - outerR + 2, 24, 11, 5, '#FFFBEB', theme.mid);
    drawSparkle(ctx, cx - 44, cy - outerR + 18, 11, '#FFFFFF');
    drawSparkle(ctx, cx + 44, cy - outerR + 18, 11, '#FFFFFF');
  } else if (tier === 3) {
    drawDiamondCutGem(ctx, cx, cy - outerR + 2, 14, theme);
    drawSparkle(ctx, cx, cy - outerR - 12, 10, '#FFFFFF');
  }

  // Animated VFX pass (distinct per item via idx seed, keeping inner hollow clean!)
  if (isAnim) {
    drawAnimatedVfxOverlay(
      ctx,
      w,
      h,
      p,
      tier,
      theme.rim,
      theme.glow,
      { cx, cy, r: outerR - 6 },
      idx
    );
  }

  ctx.restore();
  return canvas;
}

// =========================================================================
// 2. 50 TIERED DICE SKINS (PATTERNED ENGRAVED FACES + GRAPHIC VFX)
// =========================================================================
export function renderTieredDice(idx: number, animPhase?: number): HTMLCanvasElement {
  const tier = getTierForIndex(idx);
  const theme = getTheme(idx);
  const [canvas, ctx] = createCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  const half = 72 + tier * 1.5;
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;
  const pulse = isAnim ? Math.sin(p * Math.PI * 2) : 0;

  ctx.save();
  ctx.translate(cx, cy);

  // Graphic VFX Aura behind dice for Tier 2..5 (no spinning dashed ring)
  if (tier >= 2) {
    const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 122 + pulse * 6);
    aura.addColorStop(0, theme.glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(-128, -128, 256, 256);
  }

  if (tier === 5) {
    // Radiating crown burst lines
    ctx.save();
    for (let r = 0; r < 12; r++) {
      const a = (r * Math.PI * 2) / 12 + (idx * 0.15);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (half + 8), Math.sin(a) * (half + 8));
      ctx.lineTo(Math.cos(a) * (half + 26 + pulse * 3), Math.sin(a) * (half + 26 + pulse * 3));
      ctx.strokeStyle = r % 2 === 0 ? '#FEF08A' : theme.light;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.rotate(((idx % 5) - 2) * 0.06 - 0.1 + (isAnim ? Math.sin(p * Math.PI * 2) * 0.05 : 0));

  ctx.shadowColor = 'rgba(0,0,0,0.48)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;

  const bg = ctx.createLinearGradient(-half, -half, half, half);
  bg.addColorStop(0, theme.light);
  bg.addColorStop(0.45, theme.mid);
  bg.addColorStop(1, theme.dark);

  const cornerR = 24 + (idx % 3) * 4;
  drawRoundedRectPath(ctx, -half, -half, half * 2, half * 2, cornerR);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Engraved Surface Patterns inside the Dice Face (clipped to dice body)
  ctx.save();
  ctx.clip();
  const patternType = idx % 5;

  if (patternType === 0) {
    // Royal Mandala Rosette Rings
    for (let r = 26; r <= half + 15; r += 20) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  } else if (patternType === 1) {
    // Diagonal Lattice / Dragon Scale Diamond Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    for (let k = -half * 2; k <= half * 2; k += 22) {
      ctx.beginPath();
      ctx.moveTo(k, -half);
      ctx.lineTo(k + half * 1.4, half);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(k, -half);
      ctx.lineTo(k - half * 1.4, half);
      ctx.stroke();
    }
  } else if (patternType === 2) {
    // Lightning Veins / Cracked Crystal Pattern
    ctx.strokeStyle = 'rgba(255,251,235,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-half, -half * 0.4);
    ctx.lineTo(-half * 0.25, -half * 0.1);
    ctx.lineTo(0, -half * 0.35);
    ctx.lineTo(half * 0.45, half * 0.15);
    ctx.lineTo(half, -half * 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-half * 0.3, half);
    ctx.lineTo(0, half * 0.35);
    ctx.lineTo(half * 0.4, half * 0.55);
    ctx.stroke();
  } else if (patternType === 3) {
    // Radial Sunburst / Starburst Engraving
    for (let s = 0; s < 16; s++) {
      const a = (s * Math.PI * 2) / 16;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * half * 1.3, Math.sin(a) * half * 1.3);
      ctx.strokeStyle = s % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else {
    // Cosmic Nebula Orbs & Constellation
    const neb = ctx.createRadialGradient(-20, -20, 4, 0, 0, half);
    neb.addColorStop(0, 'rgba(255,255,255,0.25)');
    neb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb;
    ctx.fillRect(-half, -half, half * 2, half * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-half * 0.68, -half * 0.68, half * 1.36, half * 1.36);
  }

  // Top gloss sheen
  drawRoundedRectPath(ctx, -half + 8, -half + 7, half * 2 - 16, 40, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fill();
  ctx.restore();

  // Outer Metallic Bevel Border
  drawRoundedRectPath(ctx, -half, -half, half * 2, half * 2, cornerR);
  ctx.lineWidth = 2.8 + tier * 0.65;
  ctx.strokeStyle = tier >= 3 ? '#FEF08A' : theme.rim;
  ctx.stroke();

  // Ornate Corner Filigree Brackets for Tier 2+
  if (tier >= 2) {
    drawRoundedRectPath(ctx, -half + 9, -half + 9, half * 2 - 18, half * 2 - 18, 18);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.stroke();

    const cOff = half - 14;
    for (const [cx0, cy0] of [
      [-cOff, -cOff],
      [cOff, -cOff],
      [-cOff, cOff],
      [cOff, cOff],
    ]) {
      ctx.beginPath();
      ctx.arc(cx0, cy0, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
    }
  }

  // Pip pattern varies 1..6 across items
  const pipCount = ((idx - 1) % 6) + 1;
  const off = half * 0.48;
  const pipMap: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [
      [-off, -off],
      [off, off],
    ],
    3: [
      [-off, -off],
      [0, 0],
      [off, off],
    ],
    4: [
      [-off, -off],
      [off, -off],
      [-off, off],
      [off, off],
    ],
    5: [
      [-off, -off],
      [off, -off],
      [0, 0],
      [-off, off],
      [off, off],
    ],
    6: [
      [-off, -off],
      [off, -off],
      [-off, 0],
      [off, 0],
      [-off, off],
      [off, off],
    ],
  };

  for (const [px, py] of pipMap[pipCount]) {
    if (tier >= 4) {
      drawMiniStar(ctx, px, py, pipCount === 1 ? 22 : 14, 6, 5, '#FFFBEB', '#F59E0B');
    } else if (tier === 3) {
      drawDiamondCutGem(ctx, px, py, pipCount === 1 ? 19 : 12, theme);
    } else {
      ctx.beginPath();
      ctx.arc(px, py, pipCount === 1 ? 20 : 12, 0, Math.PI * 2);
      ctx.fillStyle = tier >= 2 ? '#FEF08A' : '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme.dark;
      ctx.stroke();
    }
  }

  if (tier >= 3) {
    drawSparkle(ctx, -half + 18, -half + 18, 11 + tier, '#FFFFFF');
    if (tier === 5) drawSparkle(ctx, half - 18, half - 18, 12, '#FEF08A');
  }

  ctx.restore();

  if (isAnim) {
    drawAnimatedVfxOverlay(ctx, 256, 256, p, tier, theme.rim, theme.glow, undefined, idx);
  }

  return canvas;
}

// =========================================================================
// 3. 50 TIERED MENSCH PAWN SETS
// =========================================================================
export function renderTieredPawnSet(idx: number, animPhase?: number): HTMLCanvasElement {
  const tier = getTierForIndex(idx);
  const theme = getTheme(idx);
  const [canvas, ctx] = createCanvas(380, 240);
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;

  const palettes =
    idx % 3 === 0
      ? ['#EF4444', '#3B82F6', '#FACC15', '#22C55E']
      : idx % 3 === 1
      ? ['#EC4899', '#8B5CF6', '#06B6D4', '#F59E0B']
      : [theme.accent, '#38BDF8', '#F472B6', '#FDE047'];

  palettes.forEach((col, pIdx) => {
    const px = 68 + pIdx * 81;
    const bounce = isAnim ? Math.sin(p * Math.PI * 2 + pIdx * 0.9) * 4 : 0;
    const py = (pIdx === 1 || pIdx === 2 ? 124 : 138) + bounce;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;

    const g = ctx.createLinearGradient(px - 25, py - 70, px + 25, py + 55);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.28, col);
    g.addColorStop(1, '#0F172A');

    // Base disc
    ctx.beginPath();
    ctx.ellipse(px, py + 48, 30, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = tier >= 3 ? 2.5 : 1.5;
    ctx.strokeStyle = tier >= 3 ? '#FDE047' : 'rgba(255,255,255,0.6)';
    ctx.stroke();

    // Cone body
    ctx.beginPath();
    ctx.moveTo(px - 24, py + 45);
    ctx.quadraticCurveTo(px - 10, py - 8, px - 9, py - 32);
    ctx.lineTo(px + 9, py - 32);
    ctx.quadraticCurveTo(px + 10, py - 8, px + 24, py + 45);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Decorative filigree belt on pawn body for Tier 3+
    if (tier >= 3) {
      ctx.beginPath();
      ctx.ellipse(px, py + 12, 16, 4.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Gold collar ring for Tier 2+
    if (tier >= 2) {
      ctx.beginPath();
      ctx.ellipse(px, py - 28, 12, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
    }

    // Head sphere
    ctx.beginPath();
    ctx.arc(px, py - 48, 20, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.stroke();

    // Tiny crown / star atop pawn for Tier 4..5
    if (tier >= 4) {
      drawMiniStar(ctx, px, py - 72, 10, 4.5, 5, '#FFFBEB', '#F59E0B');
    }

    ctx.beginPath();
    ctx.arc(px - 6, py - 54, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fill();
    ctx.restore();
  });

  if (tier === 5) {
    drawSparkle(ctx, 40, 45, 13, '#FEF08A');
    drawSparkle(ctx, 340, 45, 13, '#FEF08A');
  }

  if (isAnim) {
    drawAnimatedVfxOverlay(ctx, 380, 240, p, tier, '#FEF08A', theme.glow, undefined, idx);
  }

  return canvas;
}

// =========================================================================
// 4. 50 TIERED VIRTUAL GIFTS (EXACT BESPOKE ART PER GIFT NAME)
// =========================================================================
export async function renderTieredGift(
  idx: number,
  animPhase?: number
): Promise<HTMLCanvasElement> {
  const tier = getTierForIndex(idx);
  const theme = getTheme(idx);
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;

  const { renderExactGiftSprite } = await import('./giftArtRenderer');
  const sprite = await renderExactGiftSprite(idx, tier, animPhase);

  if (!isAnim) return sprite;

  const [canvas, ctx] = createCanvas(320, 320);
  const floatY = Math.sin(p * Math.PI * 2) * (2 + tier * 1.2);
  const breath = 1 + Math.sin(p * Math.PI * 2) * (0.015 + tier * 0.006);

  // Back stepped energy halo
  const aura = ctx.createRadialGradient(160, 160, 18, 160, 160, 118 + tier * 8);
  aura.addColorStop(0, theme.glow);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 320, 320);

  ctx.save();
  ctx.translate(160, 160 + floatY);
  ctx.scale(breath, breath);
  ctx.drawImage(sprite, -160, -160, 320, 320);
  ctx.restore();

  drawAnimatedVfxOverlay(ctx, 320, 320, p, tier, theme.rim, theme.glow, undefined, idx);
  return canvas;
}

// =========================================================================
// 5. 50 TIERED CHAT BUBBLES (PATTERNED + 9-SLICE READY)
// =========================================================================
export function renderTieredBubble(
  idx: number,
  config: LobbyTextConfig,
  animPhase?: number
): HTMLCanvasElement {
  const tier = getTierForIndex(idx);
  const theme = getTheme(idx);
  const [canvas, ctx] = createCanvas(520, 130);
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  drawRoundedRectPath(ctx, 14, 14, 492, 102, 28 + (idx % 3) * 6);
  const bg = ctx.createLinearGradient(14, 14, 506, 116);
  bg.addColorStop(0, theme.dark);
  bg.addColorStop(0.5, theme.mid);
  bg.addColorStop(1, theme.dark);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Inner filigree lattice pattern clipped to bubble
  if (tier >= 2) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5;
    for (let x = 20; x < 500; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x + 24, 116);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.lineWidth = 2.5 + tier * 0.6;
  ctx.strokeStyle = tier >= 3 ? createGoldGradient(ctx, 14, 14, 506, 116) : theme.light;
  ctx.stroke();

  if (tier >= 2) {
    drawDiamondCutGem(ctx, 32, 32, 8 + tier, theme);
    if (tier >= 3) drawDiamondCutGem(ctx, 488, 32, 8 + tier, theme);
    if (tier >= 4) drawMiniStar(ctx, 260, 14, 15, 7, 5, '#FFFBEB', '#F59E0B');
  }

  if (!config.blankMode) {
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 23px "Vazirmatn", sans-serif';
    ctx.fillText(`سلام به همه! حباب چت سطح ${tier}`, 470, 72);
  }
  ctx.restore();

  if (isAnim) {
    drawAnimatedVfxOverlay(ctx, 520, 130, p, tier, theme.rim, theme.glow, undefined, idx);
  }

  return canvas;
}

// =========================================================================
// 6. 50 TIERED VIP & PRESTIGE BADGES
// =========================================================================
export function renderTieredVipBadge(
  idx: number,
  config: LobbyTextConfig,
  animPhase?: number
): HTMLCanvasElement {
  const tier = getTierForIndex(idx);
  const theme = getTheme(idx);
  const [canvas, ctx] = createCanvas(240, 240);
  const cx = 120;
  const cy = 124;
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;

  ctx.save();
  if (tier >= 4) {
    drawWingPair(
      ctx,
      cx,
      cy,
      58,
      tier === 5 ? 3 : 2,
      theme,
      isAnim ? Math.sin(p * Math.PI * 2) * 0.05 : 0
    );
  }

  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;

  const pts = 6 + (tier >= 4 ? 2 : 0);
  ctx.beginPath();
  for (let i = 0; i < pts; i++) {
    const a = (i * Math.PI * 2) / pts - Math.PI / 2;
    const rad = 66 + tier * 3;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const bg = ctx.createLinearGradient(cx, cy - 75, cx, cy + 75);
  bg.addColorStop(0, theme.light);
  bg.addColorStop(0.5, theme.mid);
  bg.addColorStop(1, theme.dark);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.lineWidth = 3.5;
  ctx.strokeStyle = tier >= 3 ? '#FEF08A' : theme.rim;
  ctx.stroke();

  // Inner faceted octagon rim
  if (tier >= 2) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rr = 48 + tier * 2;
      const rx = cx + Math.cos(a) * rr;
      const ry = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  if (!config.blankMode) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`V${idx}`, cx, cy + 2);
  } else {
    drawMiniStar(ctx, cx, cy, 28, 12, 5, '#FFFBEB', '#F59E0B');
  }

  if (tier >= 3) drawSparkle(ctx, cx + 44, cy - 52, 12, '#FFFFFF');
  ctx.restore();

  if (isAnim) {
    drawAnimatedVfxOverlay(ctx, 240, 240, p, tier, theme.rim, theme.glow, undefined, idx);
  }

  return canvas;
}

// =========================================================================
// 7. 50 TIERED ENTRANCE BANNERS (ORNATELY PATTERNED + STEPPED VFX)
// =========================================================================
export function renderTieredEntrance(
  idx: number,
  config: LobbyTextConfig,
  animPhase?: number
): HTMLCanvasElement {
  const tier = getTierForIndex(idx);
  const theme = getTheme(idx);
  const [canvas, ctx] = createCanvas(840, 170);
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;
  const pulse = isAnim ? Math.sin(p * Math.PI * 2) : 0;

  ctx.save();

  // Tier 3..5 Backlight energy aura
  if (tier >= 3) {
    const aura = ctx.createRadialGradient(420, 85, 40, 420, 85, 420);
    aura.addColorStop(0, theme.glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 840, 170);
  }

  // Flowing Silk Ribbon Tails on Left & Right (Tier 2+)
  if (tier >= 2) {
    for (const dir of [-1, 1] as const) {
      const baseX = dir === -1 ? 85 : 755;
      const tipX = dir === -1 ? 8 : 832;
      const wave = isAnim ? Math.sin(p * Math.PI * 2 + dir) * 6 : 0;
      ctx.beginPath();
      ctx.moveTo(baseX, 34);
      ctx.quadraticCurveTo((baseX + tipX) / 2, 20 + wave, tipX, 38 + wave);
      ctx.lineTo(tipX + dir * -22, 85);
      ctx.lineTo(tipX, 132 - wave);
      ctx.quadraticCurveTo((baseX + tipX) / 2, 150 - wave, baseX, 136);
      ctx.closePath();

      const tailG = ctx.createLinearGradient(baseX, 30, tipX, 140);
      tailG.addColorStop(0, theme.mid);
      tailG.addColorStop(1, theme.dark);
      ctx.fillStyle = tailG;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
    }
  }

  ctx.shadowColor = 'rgba(0,0,0,0.52)';
  ctx.shadowBlur = 14;

  // Main Ornate Tapered Banner Body
  ctx.beginPath();
  ctx.moveTo(90, 20);
  ctx.quadraticCurveTo(420, 8, 750, 20);
  ctx.lineTo(812, 85);
  ctx.lineTo(750, 150);
  ctx.quadraticCurveTo(420, 162, 90, 150);
  ctx.lineTo(28, 85);
  ctx.closePath();

  const bg = ctx.createLinearGradient(28, 20, 812, 150);
  bg.addColorStop(0, theme.dark);
  bg.addColorStop(0.28, theme.mid);
  bg.addColorStop(0.5, theme.accent);
  bg.addColorStop(0.72, theme.mid);
  bg.addColorStop(1, theme.dark);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Intricate Geometric Arabesque / Chevron Pattern Inside Banner
  ctx.save();
  ctx.clip();
  const pat = idx % 3;
  if (pat === 0) {
    // Diamond lattice & energy streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.6;
    for (let x = 40; x < 810; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x + 28, 85);
      ctx.lineTo(x, 158);
      ctx.stroke();
    }
  } else if (pat === 1) {
    // Imperial horizontal filigree speed-lines
    for (let y = 30; y <= 140; y += 18) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(800, y);
      ctx.strokeStyle = 'rgba(255,251,235,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else {
    // Scalloped royal medallions background
    for (let x = 130; x <= 710; x += 58) {
      ctx.beginPath();
      ctx.arc(x, 85, 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Animated sweeping particle trails inside banner
  if (isAnim) {
    for (let k = 0; k < 4 + tier; k++) {
      const px = ((p * 840 + k * 140) % 760) + 40;
      const py = 38 + ((k * 29) % 95);
      drawSparkle(ctx, px, py, 5 + tier, '#FFFBEB');
    }
  }
  ctx.restore();

  // Outer Gold / Theme Bevel Rim
  ctx.beginPath();
  ctx.moveTo(90, 20);
  ctx.quadraticCurveTo(420, 8, 750, 20);
  ctx.lineTo(812, 85);
  ctx.lineTo(750, 150);
  ctx.quadraticCurveTo(420, 162, 90, 150);
  ctx.lineTo(28, 85);
  ctx.closePath();
  ctx.lineWidth = 3.5 + tier * 0.55;
  ctx.strokeStyle = tier >= 3 ? createGoldGradient(ctx, 28, 20, 812, 150) : theme.rim;
  ctx.stroke();

  // Inner Engraved Border Line
  ctx.beginPath();
  ctx.moveTo(100, 30);
  ctx.quadraticCurveTo(420, 18, 740, 30);
  ctx.lineTo(796, 85);
  ctx.lineTo(740, 140);
  ctx.quadraticCurveTo(420, 152, 100, 140);
  ctx.lineTo(44, 85);
  ctx.closePath();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.55)';
  ctx.stroke();

  // Tier 4 & 5 Side Wings on Crests
  if (tier >= 4) {
    drawWingPair(ctx, 88, 85, 20, 3, theme, pulse * 0.04);
    drawWingPair(ctx, 752, 85, 20, 3, theme, pulse * 0.04);
  }

  // Side Heraldic Crests
  if (tier >= 3) {
    drawDiamondCutGem(ctx, 88, 85, 20 + tier * 1.5, theme);
    drawDiamondCutGem(ctx, 752, 85, 20 + tier * 1.5, theme);
  }
  drawMiniStar(ctx, 88, 85, 19 + tier * 2, 9, 5, '#FFFBEB', theme.mid);
  drawMiniStar(ctx, 752, 85, 19 + tier * 2, 9, 5, '#FFFBEB', theme.mid);

  // Top & Bottom Center Medallions on Tier 3+
  if (tier >= 3) {
    drawDiamondCutGem(ctx, 420, 16, 12, theme);
    drawDiamondCutGem(ctx, 420, 154, 12, theme);
  }

  if (!config.blankMode) {
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 31px "Vazirmatn", sans-serif';
    ctx.fillText(`ورود باشکوه ${config.playerName} · سطح ${tier}`, 420, 88);
  }
  ctx.restore();

  if (isAnim) {
    drawAnimatedVfxOverlay(ctx, 840, 170, p, tier, '#FEF08A', theme.glow, undefined, idx);
  }

  return canvas;
}

// =========================================================================
// 8. DEDICATED SHOP PRICE BOXES, RECOMMENDED BANNERS & BUNDLES
// =========================================================================
export async function renderShopUiAndBundles(
  assetId: string,
  config: LobbyTextConfig,
  animPhase?: number
): Promise<HTMLCanvasElement | null> {
  const showText = !config.blankMode;
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;

  switch (assetId) {
    case 'shop_price_box_coin_9slice':
    case 'shop_price_box_gem_9slice':
    case 'shop_price_box_vip_9slice': {
      const [canvas, ctx] = createCanvas(300, 76);
      drawRoundedRectPath(ctx, 6, 6, 288, 64, 20);
      const bg = ctx.createLinearGradient(0, 6, 0, 70);
      if (assetId === 'shop_price_box_gem_9slice') {
        bg.addColorStop(0, '#1E3A8A');
        bg.addColorStop(1, '#0F172A');
      } else if (assetId === 'shop_price_box_vip_9slice') {
        bg.addColorStop(0, '#FACC15');
        bg.addColorStop(1, '#B45309');
      } else {
        bg.addColorStop(0, '#3B0764');
        bg.addColorStop(1, '#170B33');
      }
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle =
        assetId === 'shop_price_box_gem_9slice'
          ? '#38BDF8'
          : assetId === 'shop_price_box_vip_9slice'
          ? '#FFFBEB'
          : '#FACC15';
      ctx.stroke();

      if (showText) {
        ctx.fillStyle = assetId === 'shop_price_box_vip_9slice' ? '#291503' : '#FEF08A';
        ctx.font = '800 28px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          assetId === 'shop_price_box_gem_9slice'
            ? '۱,۲۵۰ الماس'
            : assetId === 'shop_price_box_vip_9slice'
            ? 'پیشنهاد ویژه · ۹۹۰'
            : '۴,۵۰۰ سکه',
          150,
          40
        );
      }
      return canvas;
    }

    case 'badge_recommended_ribbon': {
      const [canvas, ctx] = createCanvas(170, 68);
      drawRoundedRectPath(ctx, 6, 6, 158, 56, 18);
      const g = ctx.createLinearGradient(0, 6, 170, 62);
      g.addColorStop(0, '#FDE047');
      g.addColorStop(0.5, '#F59E0B');
      g.addColorStop(1, '#B45309');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFBEB';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#291503';
        ctx.font = '900 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('پیشنهادی ★', 85, 35);
      }
      return canvas;
    }

    case 'shop_recommended_banner_9slice': {
      const [canvas, ctx] = createCanvas(980, 280);
      drawRoundedRectPath(ctx, 12, 12, 956, 256, 40);
      const bg = ctx.createLinearGradient(12, 12, 968, 268);
      bg.addColorStop(0, '#6B21A8');
      bg.addColorStop(0.5, '#4C1D95');
      bg.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 12, 12, 968, 268);
      ctx.stroke();

      const chest = await getSprite('gift_chest', IMG_GIFT_CHEST, 260, 'black');
      ctx.drawImage(chest, 34, 16, 240, 240);

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText('پیشنهادی ویژه امروز · پک افسانه‌ای', 920, 96);

        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 26px "Vazirmatn", sans-serif';
        ctx.fillText('۵۰٪ تخفیف روی قاب بال‌دار + ۲۵,۰۰۰ سکه + ۵۰۰ الماس', 920, 158);

        drawRoundedRectPath(ctx, 640, 190, 280, 56, 28);
        ctx.fillStyle = '#16A34A';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 26px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('خرید · ۱,۴۹۰ الماس', 780, 226);
      }
      if (isAnim) {
        drawAnimatedVfxOverlay(ctx, 980, 280, p, 4, '#FEF08A', 'rgba(250,204,21,0.45)');
      }
      return canvas;
    }

    case 'shop_royal_pass_banner': {
      const [canvas, ctx] = createCanvas(980, 260);
      drawRoundedRectPath(ctx, 12, 12, 956, 236, 40);
      const bg = ctx.createLinearGradient(12, 12, 968, 248);
      bg.addColorStop(0, '#9D174D');
      bg.addColorStop(0.55, '#581C87');
      bg.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 12, 12, 968, 248);
      ctx.stroke();

      const crown = await getSprite('crown', IMG_CROWN, 240, 'black');
      ctx.drawImage(crown, 42, 20, 210, 210);

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFBEB';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText('رویال پس VIP فصل جدید', 920, 96);
        ctx.fillStyle = '#FBCFE8';
        ctx.font = '600 26px "Vazirmatn", sans-serif';
        ctx.fillText('آزادسازی ۵۰ جایزه پلکانی، قاب امپراتور و نشان VIP', 920, 162);
      }
      if (isAnim) {
        drawAnimatedVfxOverlay(ctx, 980, 260, p, 5, '#FEF08A', 'rgba(236,72,153,0.45)');
      }
      return canvas;
    }

    case 'shop_bundle_starter': {
      const base = await getSprite('shop', IMG_SHOP, 360, 'emerald_flood');
      if (!isAnim) return base;
      const [canvas, ctx] = createCanvas(360, 360);
      ctx.drawImage(base, 0, Math.sin(p * Math.PI * 2) * 5);
      drawAnimatedVfxOverlay(ctx, 360, 360, p, 4, '#FEF08A', 'rgba(74,222,128,0.45)');
      return canvas;
    }

    case 'shop_bundle_mega_gems': {
      const base = await getSprite('gift_ring', IMG_GIFT_RING, 360, 'black');
      if (!isAnim) return base;
      const [canvas, ctx] = createCanvas(360, 360);
      ctx.drawImage(base, 0, Math.sin(p * Math.PI * 2) * 5);
      drawAnimatedVfxOverlay(ctx, 360, 360, p, 5, '#E0F2FE', 'rgba(56,189,248,0.5)');
      return canvas;
    }

    case 'shop_category_strip_all': {
      const [canvas, ctx] = createCanvas(1040, 110);
      const labels = ['پیشنهادی', 'قاب‌ها', 'تاس‌ها', 'مهره‌ها', 'هدایا', 'حباب چت', 'VIP', 'ورود'];
      const w = 118;
      const gap = 10;
      labels.forEach((lbl, i) => {
        const x = 1040 - (i + 1) * w - i * gap;
        const active = i === 0;
        drawRoundedRectPath(ctx, x, 18, w, 72, 36);
        if (active) {
          ctx.fillStyle = createGoldGradient(ctx, x, 18, x + w, 90);
        } else {
          ctx.fillStyle = 'rgba(26, 17, 60, 0.9)';
        }
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = active ? '#FFFBEB' : 'rgba(192, 132, 252, 0.5)';
        ctx.stroke();

        if (showText) {
          ctx.fillStyle = active ? '#291503' : '#F1F5F9';
          ctx.font = `${active ? '900' : '700'} 22px "Vazirmatn", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, x + w / 2, 56);
        }
      });
      return canvas;
    }

    default:
      return null;
  }
}

// =========================================================================
// 9. 50 DISTINCT PROFILE AVATARS (256x256 RGBA EXPRESSIVE PORTRAITS)
// =========================================================================
export function renderTieredAvatar(idx: number, animPhase?: number): HTMLCanvasElement {
  const safeIdx = Math.max(1, Math.min(50, idx));
  const [canvas, ctx] = createCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  const p = animPhase ?? 0;
  const isAnim = animPhase !== undefined;
  const pulse = isAnim ? Math.sin(p * Math.PI * 2) : 0;
  const tier = getTierForIndex(safeIdx);
  const theme = getTheme(safeIdx);

  const skinPalette = [
    ['#FFE4C9', '#F2B890'],
    ['#F8D0AF', '#DE9B72'],
    ['#E8B68F', '#BD7F56'],
    ['#D5976C', '#9E613D'],
    ['#9C6644', '#6D4127'],
    ['#EEF2FF', '#A5B4FC'], // Celestial fair
  ];
  const hairColors = [
    '#1E1B4B', '#3B1D0A', '#7C2D12', '#D97706', '#FDE047',
    '#BE123C', '#7E22CE', '#0F766E', '#E2E8F0', '#0284C7',
  ];
  const outfitColors = [
    ['#6D28D9', '#3B0764'],
    ['#BE123C', '#4C0519'],
    ['#0369A1', '#0F172A'],
    ['#15803D', '#052E16'],
    ['#B45309', '#451A03'],
    ['#0F766E', '#042F2E'],
    ['#9D174D', '#3B0764'],
  ];

  const skin = skinPalette[(safeIdx * 3) % skinPalette.length];
  const hairCol = hairColors[(safeIdx * 7 + 2) % hairColors.length];
  const outfit = outfitColors[(safeIdx * 5 + 1) % outfitColors.length];
  const hairStyle = (safeIdx - 1) % 10; // 0..9 distinct hair silhouettes
  const accessory = Math.floor((safeIdx - 1) / 5) % 10; // 0..9 distinct crowns/hats/glasses/masks/turbans
  const bgStyle = (safeIdx - 1) % 6;
  const isFeminine = safeIdx % 2 === 1;
  const hasBeard = !isFeminine && safeIdx % 4 === 0;
  const hasGlasses = safeIdx % 7 === 0;
  const eyeCol = ['#1E293B', '#0369A1', '#15803D', '#7E22CE', '#B45309'][safeIdx % 5];

  // Clip circular portrait medallion
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.clip();

  // Backdrop gradient & unique pattern
  const bg = ctx.createRadialGradient(cx, cy - 30, 12, cx, cy, 130);
  bg.addColorStop(0, theme.light);
  bg.addColorStop(0.55, theme.mid);
  bg.addColorStop(1, theme.dark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  if (bgStyle === 0 || bgStyle === 3) {
    // Sunburst rays
    ctx.save();
    ctx.translate(cx, cy);
    for (let r = 0; r < 12; r++) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -135);
      ctx.lineTo(10, -135);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();
    }
    ctx.restore();
  } else if (bgStyle === 1 || bgStyle === 4) {
    // Geometric diamond lattice
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    for (let k = -128; k < 256; k += 28) {
      ctx.beginPath();
      ctx.moveTo(k, 0);
      ctx.lineTo(k + 128, 256);
      ctx.stroke();
    }
  } else {
    // Starry bokeh glow
    for (let b = 0; b < 6; b++) {
      ctx.beginPath();
      ctx.arc(40 + ((b * 43 + safeIdx * 17) % 180), 34 + ((b * 37 + safeIdx * 13) % 170), 8 + (b % 3) * 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,251,235,0.14)';
      ctx.fill();
    }
  }

  // Back hair layer for long styles
  if (isFeminine || hairStyle === 3 || hairStyle === 8) {
    ctx.fillStyle = hairCol;
    ctx.beginPath();
    if (hairStyle % 3 === 0) {
      ctx.ellipse(cx, cy + 12, 64, 78, 0, 0, Math.PI * 2);
    } else if (hairStyle % 3 === 1) {
      ctx.moveTo(cx - 58, cy - 10);
      ctx.quadraticCurveTo(cx - 72, cy + 75, cx - 42, cy + 108);
      ctx.lineTo(cx + 42, cy + 108);
      ctx.quadraticCurveTo(cx + 72, cy + 75, cx + 58, cy - 10);
      ctx.closePath();
    } else {
      // Twin high buns / braids
      ctx.arc(cx - 52, cy - 36, 26, 0, Math.PI * 2);
      ctx.arc(cx + 52, cy - 36, 26, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  // Shoulders & Royal Garment
  const og = ctx.createLinearGradient(cx, cy + 40, cx, 256);
  og.addColorStop(0, outfit[0]);
  og.addColorStop(1, outfit[1]);
  ctx.beginPath();
  ctx.moveTo(cx - 88, 256);
  ctx.quadraticCurveTo(cx - 76, cy + 56, cx - 24, cy + 52);
  ctx.lineTo(cx + 24, cy + 52);
  ctx.quadraticCurveTo(cx + 76, cy + 56, cx + 88, 256);
  ctx.closePath();
  ctx.fillStyle = og;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FDE047';
  ctx.stroke();

  // Golden Collar / Scarf detail
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy + 54);
  ctx.quadraticCurveTo(cx, cy + 84, cx + 34, cy + 54);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#FEF08A';
  ctx.stroke();
  drawDiamondCutGem(ctx, cx, cy + 76, 8, theme);

  // Neck
  ctx.fillStyle = skin[1];
  drawRoundedRectPath(ctx, cx - 18, cy + 28, 36, 36, 12);
  ctx.fill();

  // Ears & optional gold earrings
  for (const dir of [-1, 1] as const) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * 50, cy + 6, 9, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = skin[1];
    ctx.fill();
    if (isFeminine || safeIdx % 5 === 0) {
      ctx.beginPath();
      ctx.arc(cx + dir * 50, cy + 22, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fill();
    }
  }

  // Head oval
  const headG = ctx.createRadialGradient(cx - 10, cy - 16, 10, cx, cy, 56);
  headG.addColorStop(0, skin[0]);
  headG.addColorStop(1, skin[1]);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 48, 56, 0, 0, Math.PI * 2);
  ctx.fillStyle = headG;
  ctx.fill();

  // Blush
  ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
  ctx.beginPath();
  ctx.ellipse(cx - 26, cy + 12, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 26, cy + 12, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Beard / Goatee
  if (hasBeard) {
    ctx.fillStyle = hairCol;
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy + 12);
    ctx.quadraticCurveTo(cx, cy + 68, cx + 42, cy + 12);
    ctx.quadraticCurveTo(cx, cy + 44, cx - 42, cy + 12);
    ctx.fill();
  }

  // Eyes & Brows
  for (const dir of [-1, 1] as const) {
    const ex = cx + dir * 19;
    const ey = cy - 4;
    // Eyebrow
    ctx.beginPath();
    ctx.moveTo(ex - 11, ey - 14);
    ctx.quadraticCurveTo(ex, ey - 18, ex + 11, ey - 14);
    ctx.strokeStyle = hairCol;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Eye white & iris
    ctx.beginPath();
    ctx.ellipse(ex, ey, 9, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = eyeCol;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 2, ey - 2, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }

  // Optional Luxury Glasses
  if (hasGlasses) {
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(cx - 32, cy - 12, 26, 16);
    ctx.strokeRect(cx + 6, cy - 12, 26, 16);
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 5);
    ctx.lineTo(cx + 6, cy - 5);
    ctx.stroke();
  }

  // Mouth / Smile
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy + 25);
  ctx.quadraticCurveTo(cx, cy + (safeIdx % 3 === 0 ? 34 : 31), cx + 11, cy + 25);
  ctx.strokeStyle = isFeminine ? '#E11D48' : '#7C2D12';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Front Hair Bangs / Crown Cut
  ctx.fillStyle = hairCol;
  ctx.beginPath();
  if (hairStyle % 4 === 0) {
    // Side sweep
    ctx.moveTo(cx - 50, cy - 14);
    ctx.quadraticCurveTo(cx - 44, cy - 64, cx + 6, cy - 64);
    ctx.quadraticCurveTo(cx + 52, cy - 60, cx + 50, cy - 12);
    ctx.quadraticCurveTo(cx + 12, cy - 42, cx - 50, cy - 14);
  } else if (hairStyle % 4 === 1) {
    // Royal parted bangs
    ctx.moveTo(cx - 52, cy - 8);
    ctx.quadraticCurveTo(cx - 42, cy - 66, cx, cy - 62);
    ctx.quadraticCurveTo(cx + 42, cy - 66, cx + 52, cy - 8);
    ctx.quadraticCurveTo(cx + 18, cy - 38, cx, cy - 26);
    ctx.quadraticCurveTo(cx - 18, cy - 38, cx - 52, cy - 8);
  } else if (hairStyle % 4 === 2) {
    // Spiky / Prince wave
    ctx.moveTo(cx - 48, cy - 16);
    ctx.lineTo(cx - 36, cy - 62);
    ctx.lineTo(cx - 14, cy - 48);
    ctx.lineTo(cx, cy - 68);
    ctx.lineTo(cx + 18, cy - 48);
    ctx.lineTo(cx + 40, cy - 62);
    ctx.lineTo(cx + 48, cy - 16);
    ctx.quadraticCurveTo(cx, cy - 38, cx - 48, cy - 16);
  } else {
    // Sleek bob / halo fringe
    ctx.arc(cx, cy - 16, 51, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(cx, cy - 36, cx - 50, cy - 10);
  }
  ctx.closePath();
  ctx.fill();

  // Distinct Headwear / Royal Accessories (10 variants)
  if (accessory === 1 || accessory === 7) {
    // Imperial Crown
    ctx.fillStyle = createGoldGradient(ctx, cx - 34, cy - 86, cx + 34, cy - 46);
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 48);
    ctx.lineTo(cx - 34, cy - 78);
    ctx.lineTo(cx - 14, cy - 64);
    ctx.lineTo(cx, cy - 86);
    ctx.lineTo(cx + 14, cy - 64);
    ctx.lineTo(cx + 34, cy - 78);
    ctx.lineTo(cx + 30, cy - 48);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FFFBEB';
    ctx.stroke();
    drawDiamondCutGem(ctx, cx, cy - 60, 7, theme);
  } else if (accessory === 2 || accessory === 8) {
    // Persian Turban with Feather & Gem
    ctx.beginPath();
    ctx.ellipse(cx, cy - 48, 52, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    drawDiamondCutGem(ctx, cx, cy - 52, 9, theme);
  } else if (accessory === 3) {
    // Tiara Diadem
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 48);
    ctx.quadraticCurveTo(cx, cy - 74, cx + 32, cy - 48);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 4;
    ctx.stroke();
    drawMiniStar(ctx, cx, cy - 62, 11, 5, 5, '#FFFBEB', theme.mid);
  } else if (accessory === 4 || accessory === 9) {
    // Royal Knight / Wizard Hood Rim
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 62, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
  } else if (accessory === 5) {
    // Masquerade Venetian Mask
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    drawRoundedRectPath(ctx, cx - 36, cy - 16, 72, 22, 11);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
  } else if (accessory === 6) {
    // Golden Headphones (Voice Room Star)
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 54, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    drawRoundedRectPath(ctx, cx - 60, cy - 16, 12, 32, 6);
    drawRoundedRectPath(ctx, cx + 48, cy - 16, 12, 32, 6);
    ctx.fillStyle = theme.accent;
    ctx.fill();
  }

  ctx.restore();

  // Outer Medallion Gold Rim
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.lineWidth = 5 + tier * 0.4;
  ctx.strokeStyle = tier >= 3 ? createGoldBevelFrameGradient(ctx, 8, 8, 248, 248) : theme.rim;
  ctx.stroke();

  if (tier >= 4) {
    drawSparkle(ctx, cx + 88, cy - 86, 11 + pulse * 2, '#FFFBEB');
    drawSparkle(ctx, cx - 88, cy + 84, 9, theme.light);
  }
  if (isAnim) {
    drawAnimatedVfxOverlay(ctx, 256, 256, p, tier, theme.rim, theme.glow, { cx, cy, r: 92 }, safeIdx);
  }
  return canvas;
}

