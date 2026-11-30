import { LobbyTextConfig } from '../types/assets';
import {
  createCanvas,
  createGoldBevelFrameGradient,
  createGoldGradient,
  drawGlossyPlusBadge,
  drawRoundedRectPath,
  drawSparkle,
  extractTransparentSprite,
  loadImage,
} from './imageProcessing';
import { renderLuxurySystemAsset } from './luxurySystemsRenderer';
import { renderMenschAndSocialAsset } from './menschAndSocialRenderer';
import {
  drawAnimatedVfxOverlay,
  renderShopUiAndBundles,
  renderTieredAvatar,
  renderTieredBubble,
  renderTieredDice,
  renderTieredEntrance,
  renderTieredFrame,
  renderTieredGift,
  renderTieredPawnSet,
  renderTieredVipBadge,
} from './tieredRenderer';

const IMG_PALACE = '/src/assets/images/dara_palace_bg_1796066231283.jpg';
const IMG_BG_SUNSET = '/src/assets/images/dara_bg_sunset_palace_1796068229724.jpg';
const IMG_BG_EMERALD = '/src/assets/images/dara_bg_emerald_garden_1796068228734.jpg';
const IMG_BG_RUBY = '/src/assets/images/dara_bg_ruby_throne_1796068230293.jpg';
const IMG_BG_CRYSTAL = '/src/assets/images/dara_bg_crystal_citadel_1796068230429.jpg';
const IMG_BG_COSMIC = '/src/assets/images/dara_bg_cosmic_arena_1796068230206.jpg';
const IMG_AVATAR = '/src/assets/images/dara_queen_avatar_1796066232835.jpg';
const IMG_MENSCH = '/src/assets/images/dara_mensch_art_1796066233370.jpg';
const IMG_CROWN = '/src/assets/images/dara_crown_art_1796066233907.jpg';
const IMG_TROPHY = '/src/assets/images/dara_trophy_art_1796066234783.jpg';
const IMG_SHOP = '/src/assets/images/dara_shop_art_1796066234667.jpg';
const IMG_GIFT_ROSE = '/src/assets/images/dara_gift_rose_1796066672929.jpg';
const IMG_GIFT_CHEST = '/src/assets/images/dara_gift_chest_1796066674470.jpg';
const IMG_GIFT_LAMP = '/src/assets/images/dara_gift_lamp_1796066674325.jpg';
const IMG_GIFT_RING = '/src/assets/images/dara_gift_ring_1796066674132.jpg';
const IMG_GIFT_HEART = '/src/assets/images/dara_gift_heart_1796066674616.jpg';
const IMG_VOICE_BG = '/src/assets/images/dara_voice_stage_bg_1796066675983.jpg';

const BG_THEME_CONFIG: Record<
  string,
  { src: string; topTint: string; midTint?: string; botTint: string; glowColor?: string; stars?: boolean }
> = {
  bg_palace_lobby: {
    src: IMG_PALACE,
    topTint: 'rgba(15, 7, 36, 0.55)',
    botTint: 'rgba(12, 6, 28, 0.72)',
  },
  bg_sunset_palace: {
    src: IMG_BG_SUNSET,
    topTint: 'rgba(69, 26, 3, 0.42)',
    botTint: 'rgba(46, 16, 101, 0.72)',
    glowColor: 'rgba(251, 191, 36, 0.22)',
  },
  bg_emerald_garden: {
    src: IMG_BG_EMERALD,
    topTint: 'rgba(5, 46, 22, 0.48)',
    botTint: 'rgba(6, 35, 24, 0.76)',
    glowColor: 'rgba(74, 222, 128, 0.2)',
  },
  bg_ruby_throne: {
    src: IMG_BG_RUBY,
    topTint: 'rgba(76, 5, 25, 0.5)',
    botTint: 'rgba(24, 8, 32, 0.78)',
    glowColor: 'rgba(244, 63, 94, 0.2)',
  },
  bg_crystal_citadel: {
    src: IMG_BG_CRYSTAL,
    topTint: 'rgba(12, 74, 110, 0.45)',
    botTint: 'rgba(15, 23, 42, 0.78)',
    glowColor: 'rgba(56, 189, 248, 0.22)',
    stars: true,
  },
  bg_cosmic_arena: {
    src: IMG_BG_COSMIC,
    topTint: 'rgba(30, 27, 75, 0.45)',
    botTint: 'rgba(10, 5, 26, 0.78)',
    glowColor: 'rgba(192, 132, 252, 0.24)',
    stars: true,
  },
  bg_voice_terrace: {
    src: IMG_VOICE_BG,
    topTint: 'rgba(15, 7, 36, 0.48)',
    botTint: 'rgba(10, 5, 26, 0.76)',
    stars: true,
  },
  bg_moonlight_courtyard: {
    src: IMG_PALACE,
    topTint: 'rgba(15, 23, 42, 0.62)',
    midTint: 'rgba(30, 58, 138, 0.34)',
    botTint: 'rgba(2, 6, 23, 0.85)',
    glowColor: 'rgba(96, 165, 250, 0.25)',
    stars: true,
  },
  bg_golden_royal_hall: {
    src: IMG_BG_SUNSET,
    topTint: 'rgba(113, 63, 18, 0.42)',
    midTint: 'rgba(217, 119, 6, 0.2)',
    botTint: 'rgba(41, 21, 3, 0.8)',
    glowColor: 'rgba(253, 224, 71, 0.28)',
    stars: true,
  },
  bg_emerald_vip_lounge: {
    src: IMG_BG_EMERALD,
    topTint: 'rgba(2, 44, 34, 0.56)',
    midTint: 'rgba(16, 185, 129, 0.18)',
    botTint: 'rgba(3, 24, 18, 0.84)',
    glowColor: 'rgba(52, 211, 153, 0.22)',
  },
  bg_sapphire_tournament: {
    src: IMG_BG_CRYSTAL,
    topTint: 'rgba(23, 37, 84, 0.55)',
    midTint: 'rgba(37, 99, 235, 0.24)',
    botTint: 'rgba(10, 15, 42, 0.85)',
    glowColor: 'rgba(56, 189, 248, 0.25)',
    stars: true,
  },
  bg_rose_dusk_palace: {
    src: IMG_BG_RUBY,
    topTint: 'rgba(88, 28, 135, 0.45)',
    midTint: 'rgba(190, 24, 93, 0.22)',
    botTint: 'rgba(28, 7, 54, 0.82)',
    glowColor: 'rgba(244, 114, 182, 0.24)',
    stars: true,
  },
};

async function renderAtmosphereBackground(
  cfg: (typeof BG_THEME_CONFIG)[string]
): Promise<HTMLCanvasElement> {
  const [canvas, ctx] = createCanvas(1080, 1920);
  const img = await loadImage(cfg.src);
  drawCoverImage(ctx, img, 0, 0, 1080, 1920);

  if (cfg.midTint) {
    ctx.fillStyle = cfg.midTint;
    ctx.fillRect(0, 0, 1080, 1920);
  }

  if (cfg.glowColor) {
    const rg = ctx.createRadialGradient(540, 640, 40, 540, 640, 760);
    rg.addColorStop(0, cfg.glowColor);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 1080, 1920);
  }

  if (cfg.stars) {
    const starCoords = [
      [140, 220, 9], [920, 190, 11], [290, 390, 7], [780, 360, 8],
      [180, 720, 10], [900, 760, 9], [520, 160, 12], [650, 480, 7],
    ];
    for (const [sx, sy, sr] of starCoords) {
      drawSparkle(ctx, sx, sy, sr, 'rgba(255, 251, 235, 0.85)');
    }
  }

  const topVig = ctx.createLinearGradient(0, 0, 0, 340);
  topVig.addColorStop(0, cfg.topTint);
  topVig.addColorStop(1, 'rgba(15, 7, 36, 0)');
  ctx.fillStyle = topVig;
  ctx.fillRect(0, 0, 1080, 340);

  const botVig = ctx.createLinearGradient(0, 1460, 0, 1920);
  botVig.addColorStop(0, 'rgba(15, 7, 36, 0)');
  botVig.addColorStop(1, cfg.botTint);
  ctx.fillStyle = botVig;
  ctx.fillRect(0, 1460, 1080, 460);
  return canvas;
}

const spriteCache = new Map<string, HTMLCanvasElement>();

async function getExtractedSprite(
  key: string,
  src: string,
  size: number,
  strategy: 'black' | 'magenta' | 'emerald_flood'
): Promise<HTMLCanvasElement> {
  const cacheKey = `${key}_${size}`;
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;
  const img = await loadImage(src);
  const extracted = extractTransparentSprite(img, size, strategy);
  spriteCache.set(cacheKey, extracted);
  return extracted;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const sw = img.width;
  const sh = img.height;
  const scale = Math.max(dw / sw, dh / sh);
  const rw = dw / scale;
  const rh = dh / scale;
  const sx = (sw - rw) / 2;
  const sy = (sh - rh) / 2;
  ctx.drawImage(img, sx, sy, rw, rh, dx, dy, dw, dh);
}

// ---------- ICON & EMBLEM PAINTERS ----------

function draw3DDice(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, angleRad: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);

  const half = size * 0.42;
  ctx.shadowColor = 'rgba(15, 5, 35, 0.55)';
  ctx.shadowBlur = size * 0.16;
  ctx.shadowOffsetY = size * 0.08;

  // Main front face
  const faceGrad = ctx.createLinearGradient(-half, -half, half, half);
  faceGrad.addColorStop(0, '#FFFFFF');
  faceGrad.addColorStop(0.65, '#F1F5F9');
  faceGrad.addColorStop(1, '#CBD5E1');

  drawRoundedRectPath(ctx, -half, -half, half * 2, half * 2, size * 0.15);
  ctx.fillStyle = faceGrad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(2, size * 0.025);
  ctx.strokeStyle = '#94A3B8';
  ctx.stroke();

  // Subtle top-right bevel rim
  drawRoundedRectPath(ctx, -half + 3, -half + 3, half * 2 - 6, half * 2 - 6, size * 0.12);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 5-pip layout
  const pipR = size * 0.078;
  const off = half * 0.52;
  const pips: [number, number][] = [
    [-off, -off],
    [off, -off],
    [0, 0],
    [-off, off],
    [off, off],
  ];
  for (const [px, py] of pips) {
    const pg = ctx.createRadialGradient(px - pipR * 0.2, py - pipR * 0.2, 1, px, py, pipR);
    pg.addColorStop(0, '#334155');
    pg.addColorStop(0.5, '#0F172A');
    pg.addColorStop(1, '#020617');
    ctx.beginPath();
    ctx.arc(px, py, pipR, 0, Math.PI * 2);
    ctx.fillStyle = pg;
    ctx.fill();
  }
  ctx.restore();
}

function drawGoldCoin(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = r * 0.22;
  ctx.shadowOffsetY = r * 0.1;

  // Outer edge rim
  const rimGrad = createGoldBevelFrameGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = rimGrad;
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Recessed inner circle
  const innerR = r * 0.78;
  const innerGrad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.08, cx, cy, innerR);
  innerGrad.addColorStop(0, '#FEF08A');
  innerGrad.addColorStop(0.55, '#F59E0B');
  innerGrad.addColorStop(1, '#B45309');
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = innerGrad;
  ctx.fill();

  ctx.lineWidth = r * 0.06;
  ctx.strokeStyle = '#92400E';
  ctx.stroke();

  // Embossed Star in center
  drawStarShape(ctx, cx, cy, innerR * 0.56, innerR * 0.25, 5, '#FFFBEB', '#D97706');

  // Gloss specular
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.22, cy - r * 0.42, r * 0.42, r * 0.18, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.fill();
  ctx.restore();
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  fillTop: string,
  fillBot: string
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = (i * Math.PI) / points - Math.PI / 2;
    const radLen = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(rad) * radLen;
    const y = cy + Math.sin(rad) * radLen;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(cx, cy - outerR, cx, cy + outerR);
  g.addColorStop(0, fillTop);
  g.addColorStop(1, fillBot);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, outerR * 0.08);
  ctx.strokeStyle = '#92400E';
  ctx.stroke();
  ctx.restore();
}

function drawBlueDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
  ctx.shadowBlur = size * 0.18;

  const w = size * 0.92;
  const h = size * 0.82;

  // Outer silhouette
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.48);
  ctx.lineTo(w * 0.3, -h * 0.48);
  ctx.lineTo(w * 0.5, -h * 0.12);
  ctx.lineTo(0, h * 0.52);
  ctx.lineTo(-w * 0.5, -h * 0.12);
  ctx.closePath();

  const baseG = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.52);
  baseG.addColorStop(0, '#BAE6FD');
  baseG.addColorStop(0.35, '#38BDF8');
  baseG.addColorStop(0.75, '#0284C7');
  baseG.addColorStop(1, '#0369A1');
  ctx.fillStyle = baseG;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(2, size * 0.025);
  ctx.strokeStyle = '#E0F2FE';
  ctx.stroke();

  // Facets
  const facets: { pts: [number, number][]; color: string }[] = [
    { pts: [[-w * 0.3, -h * 0.48], [w * 0.3, -h * 0.48], [w * 0.18, -h * 0.12], [-w * 0.18, -h * 0.12]], color: 'rgba(224,242,254,0.75)' },
    { pts: [[-w * 0.5, -h * 0.12], [-w * 0.18, -h * 0.12], [0, h * 0.52]], color: 'rgba(14,165,233,0.65)' },
    { pts: [[w * 0.5, -h * 0.12], [w * 0.18, -h * 0.12], [0, h * 0.52]], color: 'rgba(3,105,161,0.75)' },
    { pts: [[-w * 0.18, -h * 0.12], [w * 0.18, -h * 0.12], [0, h * 0.52]], color: 'rgba(56,189,248,0.85)' },
  ];
  for (const f of facets) {
    ctx.beginPath();
    f.pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = f.color;
    ctx.fill();
  }

  drawSparkle(ctx, -w * 0.22, -h * 0.35, size * 0.14, '#FFFFFF');
  ctx.restore();
}

function drawRedBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, count: string) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;

  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, '#FF6B6B');
  g.addColorStop(0.45, '#EF4444');
  g.addColorStop(1, '#991B1B');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.strokeStyle = '#FECACA';
  ctx.stroke();

  if (count) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(r * 1.15)}px "Vazirmatn", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(count, cx, cy + r * 0.06);
  }
  ctx.restore();
}

function drawCircleHudButton(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  type: 'bell' | 'gear',
  badgeText?: string
) {
  const cx = w * 0.48;
  const cy = h * 0.54;
  const r = Math.min(w, h) * 0.38;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  // Outer gold ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = createGoldBevelFrameGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Inner dark royal navy circle
  const bg = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.1, cx, cy, r * 0.88);
  bg.addColorStop(0, '#312E81');
  bg.addColorStop(0.6, '#1E1B4B');
  bg.addColorStop(1, '#0F172A');
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();

  // Inner subtle highlight
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.stroke();

  const gold = createGoldGradient(ctx, cx - r * 0.5, cy - r * 0.5, cx + r * 0.5, cy + r * 0.5);

  if (type === 'bell') {
    ctx.fillStyle = gold;
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;

    // Clapper
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.36, r * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Bell dome
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.36, cy + r * 0.24);
    ctx.quadraticCurveTo(cx - r * 0.28, cy + r * 0.12, cx - r * 0.26, cy - r * 0.12);
    ctx.bezierCurveTo(cx - r * 0.26, cy - r * 0.42, cx + r * 0.26, cy - r * 0.42, cx + r * 0.26, cy - r * 0.12);
    ctx.quadraticCurveTo(cx + r * 0.28, cy + r * 0.12, cx + r * 0.36, cy + r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top knob
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.39, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Gear icon
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = gold;
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;

    const teeth = 8;
    const outerR = r * 0.48;
    const innerR = r * 0.34;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a0 = (i * Math.PI) / teeth;
      const a1 = ((i + 0.55) * Math.PI) / teeth;
      const rad = i % 2 === 0 ? outerR : innerR;
      const x0 = Math.cos(a0) * rad;
      const y0 = Math.sin(a0) * rad;
      const x1 = Math.cos(a1) * rad;
      const y1 = Math.sin(a1) * rad;
      if (i === 0) ctx.moveTo(x0, y0);
      else ctx.lineTo(x0, y0);
      ctx.lineTo(x1, y1);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center hole
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.17, 0, Math.PI * 2);
    ctx.fillStyle = '#1E1B4B';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  if (badgeText) {
    drawRedBadge(ctx, cx + r * 0.72, cy - r * 0.72, r * 0.34, badgeText);
  }
}

function drawGoldMicrophone(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w * 0.44;
  const cy = h * 0.5;
  const s = Math.min(w, h) * 0.38;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;

  const gold = createGoldGradient(ctx, cx - s * 0.5, cy - s, cx + s * 0.5, cy + s);

  // Mic capsule
  const capW = s * 0.56;
  const capH = s * 0.96;
  drawRoundedRectPath(ctx, cx - capW / 2, cy - s * 0.85, capW, capH, capW / 2);
  ctx.fillStyle = gold;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#78350F';
  ctx.stroke();

  // Horizontal grill slots
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.75)';
  ctx.lineWidth = Math.max(2.5, s * 0.045);
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const ly = cy - s * 0.37 + i * s * 0.14;
    ctx.beginPath();
    ctx.moveTo(cx - capW * 0.34, ly);
    ctx.lineTo(cx + capW * 0.34, ly);
    ctx.stroke();
  }

  // U-Cradle
  ctx.beginPath();
  ctx.arc(cx, cy - s * 0.12, s * 0.42, 0.15, Math.PI - 0.15);
  ctx.lineWidth = s * 0.11;
  ctx.strokeStyle = gold;
  ctx.stroke();

  // Vertical stand + Base
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.3);
  ctx.lineTo(cx, cy + s * 0.78);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.8, s * 0.44, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#78350F';
  ctx.stroke();

  // Sound wave arcs on right
  ctx.strokeStyle = '#FDE047';
  ctx.lineCap = 'round';
  [0.62, 0.84, 1.06].forEach((rMul, idx) => {
    ctx.beginPath();
    ctx.arc(cx + s * 0.25, cy - s * 0.35, s * rMul * 0.72, -0.58, 0.58);
    ctx.lineWidth = s * (0.08 - idx * 0.012);
    ctx.globalAlpha = 1 - idx * 0.16;
    ctx.stroke();
  });

  ctx.restore();
}

function drawSocialPeopleGold(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w * 0.48;
  const cy = h * 0.52;
  const s = Math.min(w, h) * 0.38;

  const drawPerson = (px: number, py: number, scale: number, dim = false) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);

    const g = ctx.createLinearGradient(0, -s, 0, s);
    if (dim) {
      g.addColorStop(0, '#FDE68A');
      g.addColorStop(0.55, '#D97706');
      g.addColorStop(1, '#92400E');
    } else {
      g.addColorStop(0, '#FFFBEB');
      g.addColorStop(0.35, '#FCD34D');
      g.addColorStop(1, '#B45309');
    }

    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    // Head
    ctx.beginPath();
    ctx.arc(0, -s * 0.34, s * 0.27, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();

    // Shoulders
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.44);
    ctx.quadraticCurveTo(-s * 0.48, -s * 0.02, 0, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.48, -s * 0.02, s * 0.5, s * 0.44);
    ctx.quadraticCurveTo(0, s * 0.54, -s * 0.5, s * 0.44);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  // Back side characters
  drawPerson(cx - s * 0.65, cy + s * 0.04, 0.72, true);
  drawPerson(cx + s * 0.65, cy + s * 0.04, 0.72, true);
  // Center hero character
  drawPerson(cx, cy + s * 0.08, 1.0, false);

  // Cyan-blue Plus badge
  ctx.save();
  const bx = cx + s * 0.56;
  const by = cy + s * 0.44;
  const br = s * 0.26;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  const bg = ctx.createLinearGradient(bx, by - br, bx, by + br);
  bg.addColorStop(0, '#7DD3FC');
  bg.addColorStop(0.5, '#0EA5E9');
  bg.addColorStop(1, '#0369A1');
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#E0F2FE';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  const arm = br * 0.52;
  const th = br * 0.24;
  drawRoundedRectPath(ctx, bx - arm, by - th / 2, arm * 2, th, th / 2);
  ctx.fill();
  drawRoundedRectPath(ctx, bx - th / 2, by - arm, th, arm * 2, th / 2);
  ctx.fill();
  ctx.restore();
}

function drawBottomNavIcon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  type: 'home' | 'games' | 'leaderboard' | 'messages' | 'profile',
  badge?: string
) {
  const cx = w / 2;
  const cy = h / 2;
  const s = Math.min(w, h) * 0.34;
  const gold = createGoldGradient(ctx, cx - s, cy - s, cx + s, cy + s);

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = gold;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = Math.max(2, s * 0.06);

  if (type === 'home') {
    // Roof
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.95);
    ctx.lineTo(cx + s * 0.95, cy - s * 0.12);
    ctx.lineTo(cx + s * 0.72, cy - s * 0.12);
    ctx.lineTo(cx + s * 0.72, cy + s * 0.82);
    ctx.lineTo(cx - s * 0.72, cy + s * 0.82);
    ctx.lineTo(cx - s * 0.72, cy - s * 0.12);
    ctx.lineTo(cx - s * 0.95, cy - s * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Door cutout
    drawRoundedRectPath(ctx, cx - s * 0.22, cy + s * 0.15, s * 0.44, s * 0.67, s * 0.1);
    ctx.fillStyle = '#4C1D95';
    ctx.fill();
    ctx.stroke();
  } else if (type === 'games') {
    // Controller body
    drawRoundedRectPath(ctx, cx - s * 0.98, cy - s * 0.5, s * 1.96, s * 1.05, s * 0.52);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // D-Pad left
    ctx.fillStyle = '#1E1B4B';
    drawRoundedRectPath(ctx, cx - s * 0.66, cy - s * 0.08, s * 0.42, s * 0.16, 4);
    ctx.fill();
    drawRoundedRectPath(ctx, cx - s * 0.53, cy - s * 0.21, s * 0.16, s * 0.42, 4);
    ctx.fill();

    // Buttons right
    [
      [0.44, -0.15],
      [0.64, 0.02],
      [0.44, 0.19],
      [0.24, 0.02],
    ].forEach(([ox, oy]) => {
      ctx.beginPath();
      ctx.arc(cx + s * ox, cy + s * oy, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (type === 'leaderboard') {
    // Trophy cup
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.55, cy - s * 0.75);
    ctx.lineTo(cx + s * 0.55, cy - s * 0.75);
    ctx.quadraticCurveTo(cx + s * 0.52, cy + s * 0.18, cx, cy + s * 0.26);
    ctx.quadraticCurveTo(cx - s * 0.52, cy + s * 0.18, cx - s * 0.55, cy - s * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Handles
    ctx.lineWidth = s * 0.12;
    ctx.strokeStyle = gold;
    ctx.beginPath();
    ctx.arc(cx - s * 0.56, cy - s * 0.38, s * 0.26, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + s * 0.56, cy - s * 0.38, s * 0.26, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // Stem + Pedestal
    ctx.fillStyle = gold;
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - s * 0.12, cy + s * 0.24, s * 0.24, s * 0.36);
    drawRoundedRectPath(ctx, cx - s * 0.45, cy + s * 0.56, s * 0.9, s * 0.26, 6);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'messages') {
    const ew = s * 1.78;
    const eh = s * 1.18;
    drawRoundedRectPath(ctx, cx - ew / 2, cy - eh / 2, ew, eh, s * 0.18);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - ew * 0.46, cy - eh * 0.42);
    ctx.lineTo(cx, cy + eh * 0.08);
    ctx.lineTo(cx + ew * 0.46, cy - eh * 0.42);
    ctx.lineWidth = s * 0.11;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();

    if (badge) {
      drawRedBadge(ctx, cx + ew * 0.44, cy - eh * 0.44, s * 0.38, badge);
    }
  } else {
    // Profile user silhouette
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.42, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - s * 0.72, cy + s * 0.78);
    ctx.quadraticCurveTo(cx - s * 0.68, cy + s * 0.08, cx, cy + s * 0.08);
    ctx.quadraticCurveTo(cx + s * 0.68, cy + s * 0.08, cx + s * 0.72, cy + s * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// ---------- CARD & FRAME BUILDERS ----------

type CardTheme = 'purple' | 'blue' | 'green' | 'magenta';

const CARD_PALETTES: Record<
  CardTheme,
  { top: string; mid: string; bot: string; borderTop: string; borderBot: string; glow: string }
> = {
  purple: {
    top: '#7E22CE',
    mid: '#581C87',
    bot: '#3B0764',
    borderTop: '#F5D0FE',
    borderBot: '#A855F7',
    glow: 'rgba(192, 132, 252, 0.35)',
  },
  blue: {
    top: '#1D4ED8',
    mid: '#1E3A8A',
    bot: '#0F172A',
    borderTop: '#BAE6FD',
    borderBot: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.35)',
  },
  green: {
    top: '#15803D',
    mid: '#14532D',
    bot: '#052E16',
    borderTop: '#FEF08A',
    borderBot: '#22C55E',
    glow: 'rgba(74, 222, 128, 0.32)',
  },
  magenta: {
    top: '#BE185D',
    mid: '#831843',
    bot: '#4A044E',
    borderTop: '#FBCFE8',
    borderBot: '#F472B6',
    glow: 'rgba(244, 114, 182, 0.35)',
  },
};

function drawFeatureCardBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: CardTheme
) {
  const pal = CARD_PALETTES[theme];
  const pad = 12;
  const cw = w - pad * 2;
  const ch = h - pad * 2;
  const radius = 38;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;

  drawRoundedRectPath(ctx, pad, pad, cw, ch, radius);
  const bg = ctx.createLinearGradient(pad, pad, pad, pad + ch);
  bg.addColorStop(0, pal.top);
  bg.addColorStop(0.55, pal.mid);
  bg.addColorStop(1, pal.bot);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Inner radial glow
  ctx.save();
  ctx.clip();
  const rg = ctx.createRadialGradient(pad + cw * 0.28, pad + ch * 0.45, 10, pad + cw * 0.28, pad + ch * 0.45, cw * 0.55);
  rg.addColorStop(0, pal.glow);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(pad, pad, cw, ch);

  // Diagonal subtle sheen
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad + cw * 0.65, pad);
  ctx.lineTo(pad + cw * 0.35, pad + ch);
  ctx.lineTo(pad, pad + ch);
  ctx.closePath();
  ctx.fill();

  // Top edge specular
  drawRoundedRectPath(ctx, pad + 6, pad + 6, cw - 12, ch - 12, radius - 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Outer metallic bevel border
  drawRoundedRectPath(ctx, pad, pad, cw, ch, radius);
  const bGrad = ctx.createLinearGradient(pad, pad, pad + cw, pad + ch);
  bGrad.addColorStop(0, pal.borderTop);
  bGrad.addColorStop(0.5, pal.borderBot);
  bGrad.addColorStop(1, pal.borderTop);
  ctx.lineWidth = 5;
  ctx.strokeStyle = bGrad;
  ctx.stroke();

  ctx.restore();
}

function drawCardPersianLabels(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  title: string,
  subtitle: string
) {
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';

  const rx = w - 34;

  // Title
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px "Vazirmatn", sans-serif';
  ctx.fillText(title, rx, h * 0.44);

  // Subtitle + Chevron
  ctx.shadowBlur = 4;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '500 20px "Vazirmatn", sans-serif';
  ctx.fillText(`‹  ${subtitle}`, rx, h * 0.67);

  ctx.restore();
}

function drawGoldCapsuleButton(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string
) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  const r = h / 2;
  drawRoundedRectPath(ctx, x, y, w, h, r);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#FEF08A');
  bg.addColorStop(0.28, '#FACC15');
  bg.addColorStop(0.75, '#EAB308');
  bg.addColorStop(1, '#CA8A04');
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#FFFBEB';
  ctx.stroke();

  // Top gloss reflection
  drawRoundedRectPath(ctx, x + 10, y + 6, w - 20, h * 0.36, r * 0.7);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();

  if (label) {
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#291503';
    ctx.font = `900 ${Math.round(h * 0.42)}px "Vazirmatn", sans-serif`;
    ctx.fillText(`‹  ${label}`, x + w / 2, y + h * 0.52);
  }
  ctx.restore();
}

function drawHeroBannerFrame(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const pad = 14;
  const bw = w - pad * 2;
  const bh = h - pad * 2;
  const r = 46;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;

  drawRoundedRectPath(ctx, pad, pad, bw, bh, r);
  const bg = ctx.createLinearGradient(pad, pad, pad + bw, pad + bh);
  bg.addColorStop(0, '#4C1D95');
  bg.addColorStop(0.45, '#3B0764');
  bg.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Inner starburst rays
  ctx.save();
  ctx.clip();
  const rg = ctx.createRadialGradient(pad + bw * 0.35, pad + bh * 0.5, 20, pad + bw * 0.35, pad + bh * 0.5, bw * 0.65);
  rg.addColorStop(0, 'rgba(168, 85, 247, 0.38)');
  rg.addColorStop(1, 'rgba(15, 10, 40, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(pad, pad, bw, bh);
  ctx.restore();

  // Thick outer double-bevel gold frame
  drawRoundedRectPath(ctx, pad, pad, bw, bh, r);
  ctx.lineWidth = 10;
  ctx.strokeStyle = createGoldBevelFrameGradient(ctx, pad, pad, pad + bw, pad + bh);
  ctx.stroke();

  drawRoundedRectPath(ctx, pad + 7, pad + 7, bw - 14, bh - 14, r - 6);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
  ctx.stroke();

  ctx.restore();
}

function drawPurpleRibbon(ctx: CanvasRenderingContext2D, w: number, h: number, slogan: string) {
  const cx = w / 2;
  const cy = h * 0.48;
  const rw = w * 0.68;
  const rh = h * 0.54;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  // Left & Right curled tails
  const drawTail = (dir: -1 | 1) => {
    ctx.beginPath();
    ctx.moveTo(cx + dir * (rw * 0.44), cy - rh * 0.25);
    ctx.lineTo(cx + dir * (rw * 0.66), cy - rh * 0.38);
    ctx.lineTo(cx + dir * (rw * 0.59), cy + rh * 0.05);
    ctx.lineTo(cx + dir * (rw * 0.66), cy + rh * 0.46);
    ctx.lineTo(cx + dir * (rw * 0.44), cy + rh * 0.32);
    ctx.closePath();

    const tg = ctx.createLinearGradient(0, cy - rh * 0.4, 0, cy + rh * 0.45);
    tg.addColorStop(0, '#581C87');
    tg.addColorStop(1, '#2E1065');
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
  };

  drawTail(-1);
  drawTail(1);

  // Main arched center ribbon
  ctx.beginPath();
  ctx.moveTo(cx - rw * 0.48, cy - rh * 0.44);
  ctx.quadraticCurveTo(cx, cy - rh * 0.25, cx + rw * 0.48, cy - rh * 0.44);
  ctx.lineTo(cx + rw * 0.48, cy + rh * 0.42);
  ctx.quadraticCurveTo(cx, cy + rh * 0.6, cx - rw * 0.48, cy + rh * 0.42);
  ctx.closePath();

  const mg = ctx.createLinearGradient(0, cy - rh * 0.5, 0, cy + rh * 0.5);
  mg.addColorStop(0, '#7E22CE');
  mg.addColorStop(0.5, '#6B21A8');
  mg.addColorStop(1, '#3B0764');
  ctx.fillStyle = mg;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4;
  ctx.strokeStyle = createGoldGradient(ctx, cx - rw * 0.5, cy, cx + rw * 0.5, cy);
  ctx.stroke();

  if (slogan) {
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(h * 0.2)}px "Vazirmatn", sans-serif`;
    ctx.fillText(slogan, cx, cy + h * 0.03);
  }
  ctx.restore();
}

function drawDaraWordmark(ctx: CanvasRenderingContext2D, cx: number, cy: number, fontSize: number, text: string) {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Cinzel", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Deep 3D extrusion shadow layers
  for (let i = 10; i >= 1; i--) {
    ctx.fillStyle = i > 5 ? '#2E1065' : '#78350F';
    ctx.fillText(text, cx, cy + i * 1.4);
  }

  // Dark outline
  ctx.lineWidth = fontSize * 0.09;
  ctx.strokeStyle = '#3B0764';
  ctx.strokeText(text, cx, cy);

  // Gold metallic face
  const tg = ctx.createLinearGradient(cx, cy - fontSize * 0.45, cx, cy + fontSize * 0.45);
  tg.addColorStop(0, '#FFFBEB');
  tg.addColorStop(0.32, '#FDE047');
  tg.addColorStop(0.65, '#F59E0B');
  tg.addColorStop(1, '#B45309');
  ctx.fillStyle = tg;
  ctx.fillText(text, cx, cy);

  // Specular rim
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.8)';
  ctx.strokeText(text, cx, cy);
  ctx.restore();
}

// ---------- MASTER ASSET RENDERER ----------

export async function renderAssetToCanvas(
  assetId: string,
  config: LobbyTextConfig,
  animPhase?: number
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const showText = !config.blankMode;
  const isAnim = animPhase !== undefined;
  const p = animPhase ?? 0;

  // Dispatch 50-tier progressive items, avatars & shop bundles
  const match50 = /^(frame|dice|pawn|gift|bubble|vip|entrance|avatar)_(\d{2})$/.exec(assetId);
  if (match50) {
    const [, kind, numStr] = match50;
    const idx = parseInt(numStr, 10);
    if (kind === 'frame') return renderTieredFrame(idx, animPhase);
    if (kind === 'dice') return renderTieredDice(idx, animPhase);
    if (kind === 'pawn') return renderTieredPawnSet(idx, animPhase);
    if (kind === 'gift') return renderTieredGift(idx, animPhase);
    if (kind === 'bubble') return renderTieredBubble(idx, config, animPhase);
    if (kind === 'vip') return renderTieredVipBadge(idx, config, animPhase);
    if (kind === 'entrance') return renderTieredEntrance(idx, config, animPhase);
    if (kind === 'avatar') return renderTieredAvatar(idx, animPhase);
  }

  const shopBundleCanvas = await renderShopUiAndBundles(assetId, config, animPhase);
  if (shopBundleCanvas) return shopBundleCanvas;

  const luxurySysCanvas = await renderLuxurySystemAsset(assetId, config, animPhase);
  if (luxurySysCanvas) return luxurySysCanvas;

  const menschSocialCanvas = await renderMenschAndSocialAsset(assetId, config, animPhase);
  if (menschSocialCanvas) return menschSocialCanvas;

  if (BG_THEME_CONFIG[assetId]) {
    return renderAtmosphereBackground(BG_THEME_CONFIG[assetId]);
  }

  switch (assetId) {
    case 'logo_crown_only': {
      const base = await getExtractedSprite('crown', IMG_CROWN, 512, 'black');
      if (!isAnim) return base;
      const [canvas, ctx] = createCanvas(512, 512);
      ctx.drawImage(base, 0, Math.sin(p * Math.PI * 2) * 8);
      drawAnimatedVfxOverlay(ctx, 512, 512, p, 5, '#FEF08A', 'rgba(250,204,21,0.55)');
      return canvas;
    }

    case 'icon_dice_3d': {
      const [canvas, ctx] = createCanvas(256, 256);
      draw3DDice(
        ctx,
        128,
        128 + (isAnim ? Math.sin(p * Math.PI * 2) * 6 : 0),
        175,
        -0.22 + (isAnim ? Math.sin(p * Math.PI * 2) * 0.08 : 0)
      );
      if (isAnim) drawAnimatedVfxOverlay(ctx, 256, 256, p, 3, '#FEF08A', 'rgba(250,204,21,0.45)');
      return canvas;
    }

    case 'logo_ribbon_banner': {
      const [canvas, ctx] = createCanvas(880, 200);
      drawPurpleRibbon(ctx, 880, 200, showText ? config.slogan : '');
      return canvas;
    }

    case 'logo_dara_wordmark': {
      const [canvas, ctx] = createCanvas(760, 260);
      drawDaraWordmark(ctx, 380, 130, 165, config.gameTitle || 'DARA');
      return canvas;
    }

    case 'logo_dara_full': {
      const [canvas, ctx] = createCanvas(980, 560);
      const crown = await getExtractedSprite('crown', IMG_CROWN, 512, 'black');

      // Cosmic shield aura behind logo
      ctx.save();
      const rg = ctx.createRadialGradient(490, 270, 40, 490, 270, 340);
      rg.addColorStop(0, 'rgba(88, 28, 135, 0.92)');
      rg.addColorStop(0.55, 'rgba(46, 16, 101, 0.8)');
      rg.addColorStop(1, 'rgba(46, 16, 101, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(80, 40, 820, 460);
      ctx.restore();

      // Crown sitting atop wordmark
      ctx.drawImage(crown, 490 - 150, 10, 300, 300);

      // Wordmark
      drawDaraWordmark(ctx, 490, 300, 168, config.gameTitle || 'DARA');

      // Flanking 3D dice
      draw3DDice(ctx, 185, 330, 125, -0.32);
      draw3DDice(ctx, 795, 225, 118, 0.28);

      // Ribbon underneath
      ctx.save();
      ctx.translate(65, 360);
      drawPurpleRibbon(ctx, 850, 185, showText ? config.slogan : '');
      ctx.restore();

      // Sparkles
      drawSparkle(ctx, 270, 130, 16);
      drawSparkle(ctx, 720, 120, 14);
      drawSparkle(ctx, 845, 340, 12);
      if (isAnim) {
        drawAnimatedVfxOverlay(ctx, 980, 560, p, 5, '#FEF08A', 'rgba(250,204,21,0.5)');
      }
      return canvas;
    }

    case 'hud_avatar_portrait': {
      const [canvas, ctx] = createCanvas(256, 256);
      const img = await loadImage(IMG_AVATAR);
      ctx.save();
      ctx.beginPath();
      ctx.arc(128, 128, 122, 0, Math.PI * 2);
      ctx.clip();
      // Zoom slightly inside the generated ring
      ctx.drawImage(img, img.width * 0.08, img.height * 0.08, img.width * 0.84, img.height * 0.84, 0, 0, 256, 256);
      ctx.restore();
      return canvas;
    }

    case 'hud_avatar_ring_blank':
    case 'hud_avatar_full': {
      const [canvas, ctx] = createCanvas(300, 340);
      const cx = 150;
      const cy = 148;
      const r = 114;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;

      // Outer gold circle
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = createGoldBevelFrameGradient(ctx, cx - r, cy - r, cx + r, cy + r);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      if (assetId === 'hud_avatar_full') {
        const img = await loadImage(IMG_AVATAR);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(
          img,
          img.width * 0.08,
          img.height * 0.08,
          img.width * 0.84,
          img.height * 0.84,
          cx - (r - 11),
          cy - (r - 11),
          (r - 11) * 2,
          (r - 11) * 2
        );
        ctx.restore();
      } else {
        // Punch transparent center hole for Unity Mask
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Inner gold rim stroke
      ctx.beginPath();
      ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();

      // Bottom Level capsule badge
      const bw = 152;
      const bh = 46;
      const bx = cx - bw / 2;
      const by = cy + r - 24;
      drawRoundedRectPath(ctx, bx, by, bw, bh, bh / 2);
      const lg = ctx.createLinearGradient(bx, by, bx, by + bh);
      lg.addColorStop(0, '#581C87');
      lg.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = createGoldGradient(ctx, bx, by, bx + bw, by);
      ctx.stroke();

      if (showText && assetId === 'hud_avatar_full') {
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(config.levelText, cx, by + bh * 0.53);
      }
      ctx.restore();
      return canvas;
    }

    case 'hud_nameplate_panel': {
      const [canvas, ctx] = createCanvas(440, 140);
      const pad = 10;
      drawRoundedRectPath(ctx, pad, pad, 440 - pad * 2, 140 - pad * 2, 32);
      const bg = ctx.createLinearGradient(0, pad, 440, 140 - pad);
      bg.addColorStop(0, 'rgba(30, 27, 75, 0.9)');
      bg.addColorStop(1, 'rgba(59, 7, 100, 0.82)');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = createGoldGradient(ctx, 0, pad, 440, 140);
      ctx.stroke();

      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 28px "Vazirmatn", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(config.playerName, 36, 48);

        drawStarShape(ctx, 54, 96, 17, 7.5, 5, '#FEF08A', '#F59E0B');
        ctx.fillStyle = '#FDE047';
        ctx.font = '800 28px "Vazirmatn", sans-serif';
        ctx.fillText(config.starScore, 84, 98);
      }
      return canvas;
    }

    case 'hud_currency_bar_blank':
    case 'hud_coin_bar':
    case 'hud_gem_bar': {
      const [canvas, ctx] = createCanvas(420, 96);
      // Dark pill body
      const bx = 36;
      const by = 14;
      const bw = 356;
      const bh = 68;
      drawRoundedRectPath(ctx, bx, by, bw, bh, bh / 2);
      const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
      bg.addColorStop(0, 'rgba(23, 18, 54, 0.92)');
      bg.addColorStop(1, 'rgba(15, 10, 36, 0.95)');
      ctx.fillStyle = bg;
      ctx.fill();

      ctx.lineWidth = 3;
      ctx.strokeStyle = createGoldGradient(ctx, bx, by, bx + bw, by);
      ctx.stroke();

      // Plus button on right
      drawGlossyPlusBadge(ctx, bx + bw - 22, by + bh / 2, 26);

      if (assetId === 'hud_coin_bar') {
        drawGoldCoin(ctx, 48, 48, 38);
        if (showText) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 32px "Vazirmatn", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(config.coins, 212, 50);
        }
      } else if (assetId === 'hud_gem_bar') {
        drawBlueDiamond(ctx, 48, 48, 76);
        if (showText) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 32px "Vazirmatn", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(config.gems, 212, 50);
        }
      }
      return canvas;
    }

    case 'btn_circle_bell': {
      const [canvas, ctx] = createCanvas(160, 160);
      drawCircleHudButton(ctx, 160, 160, 'bell', showText ? config.notifCount : undefined);
      return canvas;
    }

    case 'btn_circle_gear': {
      const [canvas, ctx] = createCanvas(160, 160);
      drawCircleHudButton(ctx, 160, 160, 'gear');
      return canvas;
    }

    case 'badge_count_red': {
      const [canvas, ctx] = createCanvas(96, 96);
      drawRedBadge(ctx, 48, 48, 38, showText ? config.notifCount : '');
      return canvas;
    }

    case 'banner_mensch_9slice_blank': {
      const [canvas, ctx] = createCanvas(980, 410);
      drawHeroBannerFrame(ctx, 980, 410);
      return canvas;
    }

    case 'art_mensch_pawns': {
      const [canvas, ctx] = createCanvas(640, 420);
      const img = await loadImage(IMG_MENSCH);
      drawCoverImage(ctx, img, 0, 0, 640, 420);
      // Smooth left-side and perimeter feather alpha mask so it drops cleanly onto any card
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      const horizMask = ctx.createLinearGradient(0, 0, 640, 0);
      horizMask.addColorStop(0, 'rgba(0,0,0,0)');
      horizMask.addColorStop(0.24, 'rgba(0,0,0,1)');
      horizMask.addColorStop(0.95, 'rgba(0,0,0,1)');
      horizMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = horizMask;
      ctx.fillRect(0, 0, 640, 420);

      const vertMask = ctx.createLinearGradient(0, 0, 0, 420);
      vertMask.addColorStop(0, 'rgba(0,0,0,0)');
      vertMask.addColorStop(0.12, 'rgba(0,0,0,1)');
      vertMask.addColorStop(0.88, 'rgba(0,0,0,1)');
      vertMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = vertMask;
      ctx.fillRect(0, 0, 640, 420);
      ctx.restore();
      return canvas;
    }

    case 'banner_mensch_full': {
      const [canvas, ctx] = createCanvas(980, 410);
      drawHeroBannerFrame(ctx, 980, 410);

      const menschImg = await loadImage(IMG_MENSCH);
      ctx.save();
      drawRoundedRectPath(ctx, 20, 20, 940, 370, 40);
      ctx.clip();

      // Right-half artwork seamlessly blended on left edge
      const [artCanvas, artCtx] = createCanvas(610, 370);
      drawCoverImage(artCtx, menschImg, 0, 0, 610, 370);
      artCtx.globalCompositeOperation = 'destination-in';
      const fade = artCtx.createLinearGradient(0, 0, 610, 0);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(0.32, 'rgba(0,0,0,0.92)');
      fade.addColorStop(1, 'rgba(0,0,0,1)');
      artCtx.fillStyle = fade;
      artCtx.fillRect(0, 0, 610, 370);

      ctx.drawImage(artCanvas, 350, 20);
      ctx.restore();

      // Re-stroke top inner gold border cleanly over clipped art
      drawRoundedRectPath(ctx, 14, 14, 952, 382, 46);
      ctx.lineWidth = 10;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 14, 14, 966, 396);
      ctx.stroke();

      if (showText) {
        ctx.save();
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.shadowColor = 'rgba(0,0,0,0.65)';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 56px "Vazirmatn", sans-serif';
        ctx.fillText(config.heroTitle, 535, 132);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = '600 26px "Vazirmatn", sans-serif';
        ctx.fillText(config.heroSubtitle, 535, 198);
        ctx.restore();
      }

      drawGoldCapsuleButton(ctx, 118, 245, 390, 96, showText ? config.heroCta : '');
      return canvas;
    }

    case 'btn_gold_cta_full': {
      const [canvas, ctx] = createCanvas(440, 112);
      drawGoldCapsuleButton(ctx, 14, 10, 412, 92, showText ? config.heroCta : '');
      return canvas;
    }

    case 'btn_gold_9slice_blank': {
      const [canvas, ctx] = createCanvas(440, 112);
      drawGoldCapsuleButton(ctx, 14, 10, 412, 92, '');
      return canvas;
    }

    case 'card_purple_9slice': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'purple');
      return canvas;
    }

    case 'card_blue_9slice': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'blue');
      return canvas;
    }

    case 'card_green_9slice': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'green');
      return canvas;
    }

    case 'card_magenta_9slice': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'magenta');
      return canvas;
    }

    case 'icon_mic_gold': {
      const [canvas, ctx] = createCanvas(320, 320);
      drawGoldMicrophone(ctx, 320, 320);
      if (isAnim) drawAnimatedVfxOverlay(ctx, 320, 320, p, 4, '#FEF08A', 'rgba(250,204,21,0.45)');
      return canvas;
    }

    case 'icon_social_gold': {
      const [canvas, ctx] = createCanvas(320, 320);
      drawSocialPeopleGold(ctx, 320, 320);
      if (isAnim) drawAnimatedVfxOverlay(ctx, 320, 320, p, 4, '#BAE6FD', 'rgba(56,189,248,0.45)');
      return canvas;
    }

    case 'icon_shop_bag_diamond': {
      const base = await getExtractedSprite('shop', IMG_SHOP, 320, 'emerald_flood');
      if (!isAnim) return base;
      const [canvas, ctx] = createCanvas(320, 320);
      ctx.drawImage(base, 0, Math.sin(p * Math.PI * 2) * 5);
      drawAnimatedVfxOverlay(ctx, 320, 320, p, 4, '#FEF08A', 'rgba(74,222,128,0.45)');
      return canvas;
    }

    case 'icon_trophy_laurel': {
      const base = await getExtractedSprite('trophy', IMG_TROPHY, 320, 'magenta');
      if (!isAnim) return base;
      const [canvas, ctx] = createCanvas(320, 320);
      ctx.drawImage(base, 0, Math.sin(p * Math.PI * 2) * 5);
      drawAnimatedVfxOverlay(ctx, 320, 320, p, 5, '#FEF08A', 'rgba(250,204,21,0.5)');
      return canvas;
    }

    case 'icon_coin_gold': {
      const [canvas, ctx] = createCanvas(256, 256);
      drawGoldCoin(ctx, 128, 128, 108);
      if (isAnim) drawAnimatedVfxOverlay(ctx, 256, 256, p, 3, '#FFFBEB', 'rgba(250,204,21,0.5)');
      return canvas;
    }

    case 'icon_diamond_blue': {
      const [canvas, ctx] = createCanvas(256, 256);
      drawBlueDiamond(ctx, 128, 128, 210);
      if (isAnim) drawAnimatedVfxOverlay(ctx, 256, 256, p, 4, '#E0F2FE', 'rgba(56,189,248,0.55)');
      return canvas;
    }

    case 'icon_star_gold': {
      const [canvas, ctx] = createCanvas(128, 128);
      drawStarShape(ctx, 64, 64, 52, 23, 5, '#FEF08A', '#D97706');
      return canvas;
    }

    case 'card_voice_full': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'purple');
      const [iconCanvas, iconCtx] = createCanvas(220, 220);
      drawGoldMicrophone(iconCtx, 220, 220);
      ctx.drawImage(iconCanvas, 16, 22);
      if (showText) drawCardPersianLabels(ctx, 480, 260, config.cardVoiceTitle, config.cardVoiceSub);
      return canvas;
    }

    case 'card_social_full': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'blue');
      const [iconCanvas, iconCtx] = createCanvas(220, 220);
      drawSocialPeopleGold(iconCtx, 220, 220);
      ctx.drawImage(iconCanvas, 18, 24);
      if (showText) drawCardPersianLabels(ctx, 480, 260, config.cardSocialTitle, config.cardSocialSub);
      return canvas;
    }

    case 'card_shop_full': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'green');
      const shopSprite = await getExtractedSprite('shop', IMG_SHOP, 320, 'emerald_flood');
      ctx.drawImage(shopSprite, 14, 24, 210, 210);
      if (showText) drawCardPersianLabels(ctx, 480, 260, config.cardShopTitle, config.cardShopSub);
      return canvas;
    }

    case 'card_tournaments_full': {
      const [canvas, ctx] = createCanvas(480, 260);
      drawFeatureCardBase(ctx, 480, 260, 'magenta');
      const trophySprite = await getExtractedSprite('trophy', IMG_TROPHY, 320, 'magenta');
      ctx.drawImage(trophySprite, 14, 24, 210, 210);
      if (showText) drawCardPersianLabels(ctx, 480, 260, config.cardTourneyTitle, config.cardTourneySub);
      return canvas;
    }

    case 'nav_active_orb': {
      const [canvas, ctx] = createCanvas(210, 210);
      const cx = 105;
      const cy = 105;
      const r = 92;

      ctx.save();
      ctx.shadowColor = 'rgba(250, 204, 21, 0.35)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      const bg = ctx.createRadialGradient(cx, cy - 25, 10, cx, cy, r);
      bg.addColorStop(0, '#9333EA');
      bg.addColorStop(0.65, '#6B21A8');
      bg.addColorStop(1, '#3B0764');
      ctx.fillStyle = bg;
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 4;
      ctx.strokeStyle = createGoldGradient(ctx, cx - r, cy - r, cx + r, cy + r);
      ctx.stroke();
      ctx.restore();
      if (isAnim) {
        drawAnimatedVfxOverlay(ctx, 210, 210, p, 4, '#FEF08A', 'rgba(250,204,21,0.5)');
      }
      return canvas;
    }

    case 'nav_dock_bg_9slice': {
      const [canvas, ctx] = createCanvas(1080, 195);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 32);
      ctx.quadraticCurveTo(108, 0, 216, 32);
      ctx.lineTo(1080, 32);
      ctx.lineTo(1080, 195);
      ctx.lineTo(0, 195);
      ctx.closePath();

      const bg = ctx.createLinearGradient(0, 24, 0, 195);
      bg.addColorStop(0, 'rgba(30, 20, 62, 0.96)');
      bg.addColorStop(1, 'rgba(13, 8, 32, 0.99)');
      ctx.fillStyle = bg;
      ctx.fill();

      // Top gold trim arch
      ctx.beginPath();
      ctx.moveTo(0, 32);
      ctx.quadraticCurveTo(108, 2, 216, 32);
      ctx.lineTo(1080, 32);
      ctx.lineWidth = 4;
      ctx.strokeStyle = createGoldGradient(ctx, 0, 32, 1080, 32);
      ctx.stroke();
      ctx.restore();
      return canvas;
    }

    case 'nav_icon_home': {
      const [canvas, ctx] = createCanvas(160, 160);
      drawBottomNavIcon(ctx, 160, 160, 'home');
      return canvas;
    }
    case 'nav_icon_games': {
      const [canvas, ctx] = createCanvas(160, 160);
      drawBottomNavIcon(ctx, 160, 160, 'games');
      return canvas;
    }
    case 'nav_icon_leaderboard': {
      const [canvas, ctx] = createCanvas(160, 160);
      drawBottomNavIcon(ctx, 160, 160, 'leaderboard');
      return canvas;
    }
    case 'nav_icon_messages': {
      const [canvas, ctx] = createCanvas(160, 160);
      drawBottomNavIcon(ctx, 160, 160, 'messages', showText ? config.msgCount : undefined);
      return canvas;
    }
    case 'nav_icon_profile': {
      const [canvas, ctx] = createCanvas(160, 160);
      drawBottomNavIcon(ctx, 160, 160, 'profile');
      return canvas;
    }

    case 'nav_dock_full': {
      const [canvas, ctx] = createCanvas(1080, 230);
      const dockBg = await renderAssetToCanvas('nav_dock_bg_9slice', config);
      ctx.drawImage(dockBg, 0, 35);

      const orb = await renderAssetToCanvas('nav_active_orb', config);
      // Active tab on far left (RTL: home is leftmost in reference screenshot!)
      ctx.drawImage(orb, 22, 8, 194, 194);

      const items: {
        id: 'home' | 'games' | 'leaderboard' | 'messages' | 'profile';
        x: number;
        label: string;
        active?: boolean;
      }[] = [
        { id: 'home', x: 119, label: config.navHome, active: true },
        { id: 'games', x: 334, label: config.navGames },
        { id: 'leaderboard', x: 540, label: config.navRank },
        { id: 'messages', x: 748, label: config.navMessages },
        { id: 'profile', x: 960, label: config.navProfile },
      ];

      for (const item of items) {
        const [ic, icCtx] = createCanvas(120, 120);
        drawBottomNavIcon(
          icCtx,
          120,
          120,
          item.id,
          item.id === 'messages' && showText ? config.msgCount : undefined
        );
        ctx.drawImage(ic, item.x - 52, item.active ? 30 : 62, 104, 104);

        if (showText) {
          ctx.fillStyle = item.active ? '#FDE047' : '#F8FAFC';
          ctx.font = `${item.active ? '800' : '600'} 26px "Vazirmatn", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(item.label, item.x, item.active ? 168 : 184);
        }
      }
      return canvas;
    }

    // ---------- 09. SHOPPABLE AVATAR FRAMES (HOLLOW CENTER) ----------
    case 'frame_royal_gold':
    case 'frame_emerald_gem':
    case 'frame_ruby_flame':
    case 'frame_celestial_diamond':
    case 'frame_amethyst_royal':
    case 'frame_phoenix_wings': {
      const isWinged = assetId === 'frame_phoenix_wings';
      const w = isWinged ? 380 : 340;
      const h = 340;
      const [canvas, ctx] = createCanvas(w, h);
      const cx = w / 2;
      const cy = 182;
      const outerR = 122;
      const innerR = 98;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 16;

      // Winged ornaments for Phoenix frame
      if (isWinged) {
        const wingGrad = createGoldGradient(ctx, 10, 80, w - 10, 260);
        const drawWing = (dir: -1 | 1) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(dir, 1);
          for (let f = 0; f < 4; f++) {
            ctx.beginPath();
            const baseA = -0.55 + f * 0.28;
            const len = 172 - f * 14;
            ctx.moveTo(outerR * 0.72, Math.sin(baseA) * 40);
            ctx.quadraticCurveTo(
              outerR + 48,
              Math.sin(baseA) * 70 - 38,
              len,
              Math.sin(baseA) * 90 - 46 + f * 18
            );
            ctx.quadraticCurveTo(
              outerR + 28,
              Math.sin(baseA) * 95 + 8,
              outerR * 0.78,
              Math.sin(baseA) * 46 + 18
            );
            ctx.closePath();
            ctx.fillStyle = wingGrad;
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#78350F';
            ctx.stroke();
          }
          ctx.restore();
        };
        drawWing(-1);
        drawWing(1);
      }

      // Laurel wreath leaves for Emerald & Ruby
      if (assetId === 'frame_emerald_gem' || assetId === 'frame_ruby_flame') {
        const leafColorTop = assetId === 'frame_emerald_gem' ? '#86EFAC' : '#FEF08A';
        const leafColorBot = assetId === 'frame_emerald_gem' ? '#15803D' : '#D97706';
        for (const dir of [-1, 1] as const) {
          for (let i = 0; i < 6; i++) {
            const ang = Math.PI * 0.65 - i * 0.26;
            const lx = cx + dir * Math.sin(ang) * (outerR + 10);
            const ly = cy + Math.cos(ang) * (outerR + 10);
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(dir * (-ang + 0.55));
            ctx.beginPath();
            ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
            const lg = ctx.createLinearGradient(-15, -8, 15, 8);
            lg.addColorStop(0, leafColorTop);
            lg.addColorStop(1, leafColorBot);
            ctx.fillStyle = lg;
            ctx.fill();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = '#14532D';
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Main ring gradient per theme
      const ringGrad = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
      if (assetId === 'frame_celestial_diamond') {
        ringGrad.addColorStop(0, '#E0F2FE');
        ringGrad.addColorStop(0.35, '#38BDF8');
        ringGrad.addColorStop(0.7, '#0284C7');
        ringGrad.addColorStop(1, '#BAE6FD');
      } else if (assetId === 'frame_emerald_gem') {
        ringGrad.addColorStop(0, '#FEF08A');
        ringGrad.addColorStop(0.35, '#22C55E');
        ringGrad.addColorStop(0.7, '#15803D');
        ringGrad.addColorStop(1, '#FDE047');
      } else if (assetId === 'frame_ruby_flame') {
        ringGrad.addColorStop(0, '#FDE047');
        ringGrad.addColorStop(0.4, '#DC2626');
        ringGrad.addColorStop(0.75, '#7F1D1D');
        ringGrad.addColorStop(1, '#FACC15');
      } else if (assetId === 'frame_amethyst_royal') {
        ringGrad.addColorStop(0, '#F5D0FE');
        ringGrad.addColorStop(0.4, '#9333EA');
        ringGrad.addColorStop(0.75, '#4C1D95');
        ringGrad.addColorStop(1, '#FDE047');
      } else {
        ringGrad.addColorStop(0, '#FFF6B3');
        ringGrad.addColorStop(0.3, '#FACC15');
        ringGrad.addColorStop(0.65, '#B45309');
        ringGrad.addColorStop(1, '#FEF08A');
      }

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = ringGrad;
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Punch hollow transparent center
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Inner & Outer crisp metallic bevel rims
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFBEB';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = assetId === 'frame_celestial_diamond' ? '#E0F2FE' : '#FDE047';
      ctx.stroke();

      // Cardinal gems
      const gemColor =
        assetId === 'frame_celestial_diamond'
          ? '#38BDF8'
          : assetId === 'frame_emerald_gem'
          ? '#22C55E'
          : assetId === 'frame_ruby_flame'
          ? '#EF4444'
          : assetId === 'frame_amethyst_royal'
          ? '#C084FC'
          : '#E11D48';

      [
        [cx - (outerR + innerR) / 2, cy],
        [cx + (outerR + innerR) / 2, cy],
        [cx, cy + (outerR + innerR) / 2],
      ].forEach(([gx, gy]) => {
        ctx.beginPath();
        ctx.arc(gx, gy, 10, 0, Math.PI * 2);
        ctx.fillStyle = gemColor;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();
      });

      // Top ornament
      if (assetId === 'frame_royal_gold') {
        const crown = await getExtractedSprite('crown', IMG_CROWN, 256, 'black');
        ctx.drawImage(crown, cx - 56, 4, 112, 112);
      } else if (assetId === 'frame_celestial_diamond') {
        drawBlueDiamond(ctx, cx, cy - outerR + 6, 56);
        drawSparkle(ctx, cx - 55, cy - outerR + 22, 12, '#E0F2FE');
        drawSparkle(ctx, cx + 55, cy - outerR + 22, 12, '#E0F2FE');
      } else {
        drawStarShape(ctx, cx, cy - outerR + 4, 26, 12, 5, '#FFFBEB', gemColor);
        drawSparkle(ctx, cx - 44, cy - outerR + 24, 11);
        drawSparkle(ctx, cx + 44, cy - outerR + 24, 11);
      }

      ctx.restore();
      return canvas;
    }

    // ---------- 10. SHOP UI, DICE SKINS, PAWN SETS & CHEST ----------
    case 'shop_bundle_chest':
    case 'gift_treasure_chest': {
      const base = await getExtractedSprite('gift_chest', IMG_GIFT_CHEST, 360, 'black');
      if (!isAnim) return base;
      const [canvas, ctx] = createCanvas(360, 360);
      ctx.drawImage(base, 0, Math.sin(p * Math.PI * 2) * 5);
      drawAnimatedVfxOverlay(ctx, 360, 360, p, 5, '#FEF08A', 'rgba(250,204,21,0.55)');
      return canvas;
    }

    case 'dice_skin_royal_gold':
    case 'dice_skin_crystal_cyan':
    case 'dice_skin_ruby_obsidian': {
      const [canvas, ctx] = createCanvas(256, 256);
      const cx = 128;
      const cy = 128;
      const half = 80;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;

      const bg = ctx.createLinearGradient(-half, -half, half, half);
      let stroke = '#FEF08A';
      let pipColor = '#991B1B';

      if (assetId === 'dice_skin_royal_gold') {
        bg.addColorStop(0, '#FFFBEB');
        bg.addColorStop(0.35, '#FACC15');
        bg.addColorStop(0.8, '#B45309');
        bg.addColorStop(1, '#FDE047');
        stroke = '#FFFBEB';
        pipColor = '#7F1D1D';
      } else if (assetId === 'dice_skin_crystal_cyan') {
        bg.addColorStop(0, '#E0F2FE');
        bg.addColorStop(0.4, '#38BDF8');
        bg.addColorStop(0.85, '#0369A1');
        bg.addColorStop(1, '#7DD3FC');
        stroke = '#F0F9FF';
        pipColor = '#0C4A6E';
      } else {
        bg.addColorStop(0, '#334155');
        bg.addColorStop(0.5, '#0F172A');
        bg.addColorStop(1, '#020617');
        stroke = '#FACC15';
        pipColor = '#FACC15';
      }

      drawRoundedRectPath(ctx, -half, -half, half * 2, half * 2, 28);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 4;
      ctx.strokeStyle = stroke;
      ctx.stroke();

      // Specular glass streak
      drawRoundedRectPath(ctx, -half + 10, -half + 8, half * 2 - 20, 44, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();

      // Pips (6 pips)
      const off = half * 0.48;
      const pipR = 13;
      const pips: [number, number][] = [
        [-off, -off],
        [off, -off],
        [-off, 0],
        [off, 0],
        [-off, off],
        [off, off],
      ];
      for (const [px, py] of pips) {
        ctx.beginPath();
        ctx.arc(px, py, pipR, 0, Math.PI * 2);
        ctx.fillStyle = pipColor;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.stroke();
      }
      drawSparkle(ctx, -half + 18, -half + 18, 13, '#FFFFFF');
      ctx.restore();
      return canvas;
    }

    case 'pawn_set_gemstone': {
      const [canvas, ctx] = createCanvas(380, 240);
      const colors = [
        { top: '#FCA5A5', mid: '#DC2626', bot: '#7F1D1D', x: 70 },
        { top: '#93C5FD', mid: '#2563EB', bot: '#1E3A8A', x: 150 },
        { top: '#FEF08A', mid: '#EAB308', bot: '#92400E', x: 230 },
        { top: '#86EFAC', mid: '#16A34A', bot: '#14532D', x: 310 },
      ];

      colors.forEach((c, idx) => {
        const px = c.x;
        const py = idx === 1 || idx === 2 ? 124 : 138;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 6;

        const g = ctx.createLinearGradient(px - 28, py - 80, px + 28, py + 60);
        g.addColorStop(0, c.top);
        g.addColorStop(0.5, c.mid);
        g.addColorStop(1, c.bot);

        // Base disc
        ctx.beginPath();
        ctx.ellipse(px, py + 52, 34, 13, 0, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Body cone
        ctx.beginPath();
        ctx.moveTo(px - 28, py + 48);
        ctx.quadraticCurveTo(px - 12, py - 10, px - 10, py - 35);
        ctx.lineTo(px + 10, py - 35);
        ctx.quadraticCurveTo(px + 12, py - 10, px + 28, py + 48);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.stroke();

        // Head sphere
        ctx.beginPath();
        ctx.arc(px, py - 52, 23, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.stroke();

        // Specular dot
        ctx.beginPath();
        ctx.arc(px - 7, py - 59, 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.fill();
        ctx.restore();
      });
      return canvas;
    }

    case 'shop_tab_active_9slice': {
      const [canvas, ctx] = createCanvas(240, 84);
      drawGoldCapsuleButton(ctx, 8, 8, 224, 68, '');
      return canvas;
    }

    case 'shop_tab_idle_9slice': {
      const [canvas, ctx] = createCanvas(240, 84);
      drawRoundedRectPath(ctx, 8, 8, 224, 68, 34);
      ctx.fillStyle = 'rgba(25, 16, 56, 0.88)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
      ctx.stroke();
      return canvas;
    }

    case 'shop_item_card_9slice': {
      const [canvas, ctx] = createCanvas(320, 400);
      drawRoundedRectPath(ctx, 10, 10, 300, 380, 34);
      const bg = ctx.createLinearGradient(10, 10, 10, 390);
      bg.addColorStop(0, 'rgba(67, 24, 122, 0.94)');
      bg.addColorStop(0.55, 'rgba(37, 16, 78, 0.96)');
      bg.addColorStop(1, 'rgba(20, 10, 48, 0.98)');
      ctx.fillStyle = bg;
      ctx.fill();

      ctx.lineWidth = 4;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 10, 10, 310, 390);
      ctx.stroke();

      // Inner radial item stage glow
      const rg = ctx.createRadialGradient(160, 150, 10, 160, 150, 120);
      rg.addColorStop(0, 'rgba(192, 132, 252, 0.28)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(24, 24, 272, 240);
      return canvas;
    }

    case 'btn_buy_emerald_9slice': {
      const [canvas, ctx] = createCanvas(260, 80);
      drawRoundedRectPath(ctx, 8, 8, 244, 64, 32);
      const bg = ctx.createLinearGradient(0, 8, 0, 72);
      bg.addColorStop(0, '#4ADE80');
      bg.addColorStop(0.4, '#16A34A');
      bg.addColorStop(1, '#14532D');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FEF08A';
      ctx.stroke();
      drawRoundedRectPath(ctx, 18, 13, 224, 22, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();
      return canvas;
    }

    case 'badge_discount_tag': {
      const [canvas, ctx] = createCanvas(150, 64);
      drawRoundedRectPath(ctx, 6, 6, 138, 52, 18);
      const bg = ctx.createLinearGradient(0, 6, 150, 58);
      bg.addColorStop(0, '#FB7185');
      bg.addColorStop(0.5, '#E11D48');
      bg.addColorStop(1, '#9F1239');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FDE047';
      ctx.stroke();
      if (showText) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 24px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('۵۰٪ تخفیف', 75, 34);
      }
      return canvas;
    }

    case 'shop_header_bar': {
      const [canvas, ctx] = createCanvas(1080, 150);
      const bg = ctx.createLinearGradient(0, 0, 0, 150);
      bg.addColorStop(0, 'rgba(24, 14, 54, 0.96)');
      bg.addColorStop(1, 'rgba(24, 14, 54, 0.72)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 146);

      ctx.fillStyle = createGoldGradient(ctx, 0, 145, 1080, 145);
      ctx.fillRect(0, 144, 1080, 4);

      // Back circular button (top right in RTL)
      ctx.beginPath();
      ctx.arc(990, 74, 42, 0, Math.PI * 2);
      ctx.fillStyle = '#1E1B4B';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(982, 58);
      ctx.lineTo(1000, 74);
      ctx.lineTo(982, 90);
      ctx.stroke();

      // Coin & Gem mini bars on left
      const coinBar = await renderAssetToCanvas('hud_coin_bar', config);
      const gemBar = await renderAssetToCanvas('hud_gem_bar', config);
      ctx.drawImage(coinBar, 24, 34, 290, 66);
      ctx.drawImage(gemBar, 326, 34, 290, 66);

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 44px "Vazirmatn", sans-serif';
        ctx.fillText('فروشگاه سلطنتی', 920, 86);
      }
      return canvas;
    }

    case 'shop_tabs_bar': {
      const [canvas, ctx] = createCanvas(1020, 110);
      const tabs = ['قاب آواتار', 'تاس‌ها', 'مهره‌ها', 'هدایا', 'سکه و الماس'];
      const tabW = 192;
      const gap = 12;
      tabs.forEach((label, idx) => {
        const x = 1020 - (idx + 1) * tabW - idx * gap;
        const active = idx === 0;
        if (active) {
          drawGoldCapsuleButton(ctx, x, 14, tabW, 74, '');
        } else {
          drawRoundedRectPath(ctx, x, 14, tabW, 74, 37);
          ctx.fillStyle = 'rgba(26, 17, 60, 0.9)';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
          ctx.stroke();
        }
        if (showText) {
          ctx.fillStyle = active ? '#291503' : '#F1F5F9';
          ctx.font = `${active ? '900' : '700'} 25px "Vazirmatn", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, x + tabW / 2, 52);
        }
      });
      return canvas;
    }

    // ---------- 11. VIRTUAL GIFTS ----------
    case 'gift_rose_bouquet':
      return getExtractedSprite('gift_rose', IMG_GIFT_ROSE, 360, 'black');
    case 'gift_magic_lamp':
      return getExtractedSprite('gift_lamp', IMG_GIFT_LAMP, 360, 'black');
    case 'gift_diamond_ring':
      return getExtractedSprite('gift_ring', IMG_GIFT_RING, 360, 'black');
    case 'gift_winged_heart':
      return getExtractedSprite('gift_heart', IMG_GIFT_HEART, 360, 'black');
    case 'gift_royal_crown':
      return getExtractedSprite('crown', IMG_CROWN, 360, 'black');
    case 'gift_gold_trophy':
      return getExtractedSprite('trophy', IMG_TROPHY, 360, 'magenta');

    // ---------- 12. VOICE ROOM UI & CATEGORIES ----------
    case 'voice_room_bg': {
      const [canvas, ctx] = createCanvas(1080, 1920);
      const img = await loadImage(IMG_VOICE_BG);
      drawCoverImage(ctx, img, 0, 0, 1080, 1920);
      const overlay = ctx.createLinearGradient(0, 0, 0, 1920);
      overlay.addColorStop(0, 'rgba(15, 7, 36, 0.55)');
      overlay.addColorStop(0.5, 'rgba(20, 10, 48, 0.25)');
      overlay.addColorStop(1, 'rgba(10, 5, 26, 0.85)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, 1080, 1920);
      return canvas;
    }

    case 'voice_cat_pill_active': {
      const [canvas, ctx] = createCanvas(220, 74);
      drawRoundedRectPath(ctx, 6, 6, 208, 62, 31);
      const g = ctx.createLinearGradient(0, 6, 220, 68);
      g.addColorStop(0, '#9333EA');
      g.addColorStop(1, '#581C87');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();
      return canvas;
    }

    case 'voice_cat_pill_idle': {
      const [canvas, ctx] = createCanvas(220, 74);
      drawRoundedRectPath(ctx, 6, 6, 208, 62, 31);
      ctx.fillStyle = 'rgba(20, 14, 44, 0.78)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.stroke();
      return canvas;
    }

    case 'voice_category_tabs_bar': {
      const [canvas, ctx] = createCanvas(1040, 172);
      // Sleek dark glass dock container behind category chips
      drawRoundedRectPath(ctx, 4, 4, 1032, 164, 30);
      const dockG = ctx.createLinearGradient(0, 4, 0, 168);
      dockG.addColorStop(0, 'rgba(30, 16, 68, 0.92)');
      dockG.addColorStop(1, 'rgba(13, 8, 32, 0.96)');
      ctx.fillStyle = dockG;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.stroke();

      const rows = [
        ['همه', 'پیشنهادی 🔥', 'چالش الماسی 💎', 'تورنمنت منچ', 'کافه‌شبانه ☕', 'موسیقی زنده'],
        ['مافیا و معما', 'شعر و ادب', 'دوستی و گپ', 'VIP سلطنتی', 'اتحادها 🛡️', 'رادیو DARA'],
      ];
      const w = 158;
      const gap = 10;
      rows.forEach((rowCats, rIdx) => {
        const y = rIdx === 0 ? 18 : 92;
        rowCats.forEach((label, i) => {
          const x = 1020 - (i + 1) * w - i * gap;
          const active = rIdx === 0 && i === 1;
          drawRoundedRectPath(ctx, x, y, w, 60, 18);
          if (active) {
            const g = ctx.createLinearGradient(x, y, x + w, y + 60);
            g.addColorStop(0, '#F59E0B');
            g.addColorStop(0.5, '#D97706');
            g.addColorStop(1, '#9333EA');
            ctx.fillStyle = g;
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#FEF08A';
            ctx.stroke();
          } else {
            const ig = ctx.createLinearGradient(x, y, x, y + 60);
            ig.addColorStop(0, 'rgba(59, 28, 107, 0.72)');
            ig.addColorStop(1, 'rgba(19, 12, 46, 0.9)');
            ctx.fillStyle = ig;
            ctx.fill();
            ctx.lineWidth = 1.6;
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.42)';
            ctx.stroke();
          }
          if (showText) {
            ctx.fillStyle = active ? '#FFFBEB' : '#E2E8F0';
            ctx.font = `${active ? '800' : '600'} 19px "Vazirmatn", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x + w / 2, y + 31);
          }
        });
      });
      return canvas;
    }

    case 'voice_top_room_header': {
      const [canvas, ctx] = createCanvas(1080, 160);
      drawRoundedRectPath(ctx, 20, 18, 1040, 124, 34);
      const bg = ctx.createLinearGradient(20, 18, 1060, 142);
      bg.addColorStop(0, 'rgba(30, 18, 68, 0.92)');
      bg.addColorStop(1, 'rgba(17, 12, 42, 0.88)');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = createGoldGradient(ctx, 20, 18, 1060, 142);
      ctx.stroke();

      // Host mini avatar circle on right
      const av = await renderAssetToCanvas('hud_avatar_portrait', config);
      ctx.save();
      ctx.beginPath();
      ctx.arc(980, 80, 42, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(av, 938, 38, 84, 84);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(980, 80, 42, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      // Close / Exit pill on left
      drawRoundedRectPath(ctx, 48, 48, 64, 64, 32);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FCA5A5';
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(68, 68);
      ctx.lineTo(92, 92);
      ctx.moveTo(92, 68);
      ctx.lineTo(68, 92);
      ctx.stroke();

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 34px "Vazirmatn", sans-serif';
        ctx.fillText('شب‌نشینی و دورهمی منچ', 920, 68);

        ctx.fillStyle = '#FDE047';
        ctx.font = '600 22px "Vazirmatn", sans-serif';
        ctx.fillText('دسته: بازی و سرگرمی  ·  ۱۲۸ نفر آنلاین', 920, 108);
      }
      return canvas;
    }

    case 'voice_room_list_card': {
      const [canvas, ctx] = createCanvas(980, 220);
      drawFeatureCardBase(ctx, 980, 220, 'purple');
      // Category pill & live dot inside card
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 36px "Vazirmatn", sans-serif';
        ctx.fillText('اتاق موسیقی و شب‌نشینی VIP', 920, 84);

        ctx.fillStyle = '#E9D5FF';
        ctx.font = '500 24px "Vazirmatn", sans-serif';
        ctx.fillText('دسته‌بندی: موسیقی  ·  ظرفیت ۶ / ۸ میکروفون', 920, 144);
      }
      const [micC, micCtx] = createCanvas(150, 150);
      drawGoldMicrophone(micCtx, 150, 150);
      ctx.drawImage(micC, 38, 35);
      return canvas;
    }

    case 'voice_seat_empty':
    case 'voice_seat_speaking':
    case 'voice_seat_locked': {
      const [canvas, ctx] = createCanvas(220, 250);
      const cx = 110;
      const cy = 104;
      const r = 74;

      ctx.save();
      if (assetId === 'voice_seat_speaking') {
        // Soundwave aura rings
        ctx.beginPath();
        ctx.arc(cx, cy, r + 18, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Seat circle
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      const bg = ctx.createRadialGradient(cx, cy - 15, 10, cx, cy, r);
      if (assetId === 'voice_seat_speaking') {
        bg.addColorStop(0, '#581C87');
        bg.addColorStop(1, '#1E1B4B');
      } else {
        bg.addColorStop(0, 'rgba(46, 16, 101, 0.85)');
        bg.addColorStop(1, 'rgba(15, 10, 36, 0.92)');
      }
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = assetId === 'voice_seat_speaking' ? 5 : 3;
      ctx.strokeStyle =
        assetId === 'voice_seat_speaking'
          ? createGoldGradient(ctx, cx - r, cy - r, cx + r, cy + r)
          : 'rgba(250, 204, 21, 0.48)';
      ctx.stroke();

      if (assetId === 'voice_seat_speaking') {
        const av = await renderAssetToCanvas('hud_avatar_portrait', config);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(av, cx - (r - 5), cy - (r - 5), (r - 5) * 2, (r - 5) * 2);
        ctx.restore();

        // Active mic mini badge
        ctx.beginPath();
        ctx.arc(cx + r * 0.65, cy + r * 0.65, 20, 0, Math.PI * 2);
        ctx.fillStyle = '#22C55E';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      } else if (assetId === 'voice_seat_empty') {
        // Plus sofa icon
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy);
        ctx.lineTo(cx + 20, cy);
        ctx.moveTo(cx, cy - 20);
        ctx.lineTo(cx, cy + 20);
        ctx.stroke();
      } else {
        // Lock icon
        const gold = createGoldGradient(ctx, cx - 24, cy - 28, cx + 24, cy + 28);
        ctx.strokeStyle = gold;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(cx, cy - 14, 17, Math.PI, 0);
        ctx.stroke();
        drawRoundedRectPath(ctx, cx - 24, cy - 10, 48, 38, 10);
        ctx.fillStyle = gold;
        ctx.fill();
      }

      if (showText) {
        ctx.fillStyle = assetId === 'voice_seat_speaking' ? '#FDE047' : '#CBD5E1';
        ctx.font = '700 22px "Vazirmatn", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          assetId === 'voice_seat_speaking'
            ? config.playerName
            : assetId === 'voice_seat_empty'
            ? 'صندلی آزاد'
            : 'قفل شده',
          cx,
          220
        );
      }
      ctx.restore();
      if (assetId === 'voice_seat_speaking' && isAnim) {
        drawAnimatedVfxOverlay(ctx, 220, 250, p, 4, '#FEF08A', 'rgba(250,204,21,0.5)', {
          cx,
          cy,
          r,
        });
      }
      return canvas;
    }

    case 'voice_btn_mic_on':
    case 'voice_btn_mic_off':
    case 'voice_btn_gift': {
      const [canvas, ctx] = createCanvas(140, 140);
      const cx = 70;
      const cy = 70;
      const r = 56;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      const bg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
      if (assetId === 'voice_btn_mic_on') {
        bg.addColorStop(0, '#22C55E');
        bg.addColorStop(1, '#14532D');
      } else if (assetId === 'voice_btn_gift') {
        bg.addColorStop(0, '#A855F7');
        bg.addColorStop(1, '#581C87');
      } else {
        bg.addColorStop(0, '#312E81');
        bg.addColorStop(1, '#0F172A');
      }
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#FACC15';
      ctx.stroke();

      if (assetId === 'voice_btn_gift') {
        // Gift box glyph
        const gold = createGoldGradient(ctx, cx - 28, cy - 28, cx + 28, cy + 28);
        drawRoundedRectPath(ctx, cx - 26, cy - 8, 52, 36, 8);
        ctx.fillStyle = gold;
        ctx.fill();
        drawRoundedRectPath(ctx, cx - 30, cy - 20, 60, 16, 6);
        ctx.fillStyle = '#FEF08A';
        ctx.fill();
        ctx.fillStyle = '#E11D48';
        ctx.fillRect(cx - 5, cy - 20, 10, 48);
      } else {
        const [mCanvas, mCtx] = createCanvas(90, 90);
        drawGoldMicrophone(mCtx, 90, 90);
        ctx.drawImage(mCanvas, cx - 42, cy - 45);
        if (assetId === 'voice_btn_mic_off') {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx - 28, cy + 28);
          ctx.lineTo(cx + 28, cy - 28);
          ctx.stroke();
        }
      }
      ctx.restore();
      if (assetId === 'voice_btn_gift' && isAnim) {
        drawAnimatedVfxOverlay(ctx, 140, 140, p, 3, '#FEF08A', 'rgba(192,132,252,0.55)');
      }
      return canvas;
    }

    case 'voice_bottom_toolbar': {
      const [canvas, ctx] = createCanvas(1080, 170);
      drawRoundedRectPath(ctx, 20, 20, 1040, 130, 44);
      ctx.fillStyle = 'rgba(18, 12, 42, 0.94)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = createGoldGradient(ctx, 20, 20, 1060, 150);
      ctx.stroke();

      const giftBtn = await renderAssetToCanvas('voice_btn_gift', config);
      const micOn = await renderAssetToCanvas('voice_btn_mic_on', config);
      const micOff = await renderAssetToCanvas('voice_btn_mic_off', config);

      ctx.drawImage(giftBtn, 50, 25, 120, 120);
      ctx.drawImage(micOn, 186, 25, 120, 120);
      ctx.drawImage(micOff, 322, 25, 120, 120);

      // Chat input bar on right
      drawRoundedRectPath(ctx, 470, 42, 550, 86, 43);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.stroke();

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '500 26px "Vazirmatn", sans-serif';
        ctx.fillText('پیام خود را بنویسید...', 980, 92);
      }
      return canvas;
    }

    case 'voice_chat_bubble_9slice': {
      const [canvas, ctx] = createCanvas(680, 110);
      drawRoundedRectPath(ctx, 8, 8, 664, 94, 28);
      ctx.fillStyle = 'rgba(24, 14, 54, 0.82)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.stroke();
      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FDE047';
        ctx.font = '700 24px "Vazirmatn", sans-serif';
        ctx.fillText('DARAQueen:', 640, 46);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '500 24px "Vazirmatn", sans-serif';
        ctx.fillText('خوش اومدید به اتاق بازی منچ و گپ!', 640, 82);
      }
      return canvas;
    }

    case 'voice_gift_drawer_9slice': {
      const [canvas, ctx] = createCanvas(1080, 680);
      drawRoundedRectPath(ctx, 12, 16, 1056, 652, 48);
      const bg = ctx.createLinearGradient(0, 16, 0, 668);
      bg.addColorStop(0, 'rgba(46, 16, 101, 0.96)');
      bg.addColorStop(1, 'rgba(15, 10, 36, 0.99)');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = createGoldBevelFrameGradient(ctx, 12, 16, 1068, 668);
      ctx.stroke();

      // Drag handle
      drawRoundedRectPath(ctx, 480, 34, 120, 10, 5);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.5)';
      ctx.fill();

      if (showText) {
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 34px "Vazirmatn", sans-serif';
        ctx.fillText('ارسال هدیه سلطنتی', 1010, 96);
      }
      return canvas;
    }

    default: {
      const [canvas] = createCanvas(256, 256);
      return canvas;
    }
  }
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG encoding failed'));
    }, 'image/png');
  });
}

/**
 * Generates a Unity-ready transparent RGBA 4x2 Sprite Sheet PNG (8 animation frames).
 * Scales cell dimensions proportionally if 4 * width exceeds 2048px so Unity Max Size stays crisp.
 */
export async function renderAnimatedSpriteSheet(
  assetId: string,
  config: LobbyTextConfig,
  frames = 8,
  cols = 4
): Promise<{ canvas: HTMLCanvasElement; cellW: number; cellH: number; rows: number; cols: number }> {
  const rows = Math.ceil(frames / cols);
  const firstFrame = await renderAssetToCanvas(assetId, config, 0);
  const maxSheetW = 2048;
  const scale = firstFrame.width * cols > maxSheetW ? maxSheetW / (firstFrame.width * cols) : 1;
  const cellW = Math.round(firstFrame.width * scale);
  const cellH = Math.round(firstFrame.height * scale);

  const [sheet, ctx] = createCanvas(cellW * cols, cellH * rows);
  for (let i = 0; i < frames; i++) {
    const phase = i / frames;
    const frameCanvas = i === 0 ? firstFrame : await renderAssetToCanvas(assetId, config, phase);
    const col = i % cols;
    const row = Math.floor(i / cols);
    ctx.drawImage(frameCanvas, col * cellW, row * cellH, cellW, cellH);
  }
  return { canvas: sheet, cellW, cellH, rows, cols };
}

/**
 * Generates individual PNG frame blobs (f00.png..f07.png) for Unity Frame-by-Frame Animator clips.
 */
export async function renderAnimatedFramesList(
  assetId: string,
  config: LobbyTextConfig,
  frames = 8
): Promise<{ name: string; blob: Blob }[]> {
  const results: { name: string; blob: Blob }[] = [];
  for (let i = 0; i < frames; i++) {
    const phase = i / frames;
    const canvas = await renderAssetToCanvas(assetId, config, phase);
    const blob = await canvasToPngBlob(canvas);
    results.push({
      name: `${assetId}_f0${i}.png`,
      blob,
    });
  }
  return results;
}

