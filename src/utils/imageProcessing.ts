export type MatteStrategy = 'black' | 'magenta' | 'emerald_flood' | 'none';

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

export function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [canvas, ctx];
}

export function extractTransparentSprite(
  img: HTMLImageElement,
  targetSize: number,
  strategy: MatteStrategy
): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(targetSize, targetSize);
  ctx.drawImage(img, 0, 0, targetSize, targetSize);

  if (strategy === 'none') return canvas;

  const imageData = ctx.getImageData(0, 0, targetSize, targetSize);
  const data = imageData.data;
  const total = targetSize * targetSize;

  if (strategy === 'black') {
    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const maxC = Math.max(r, g, b);
      if (maxC < 18) {
        data[idx + 3] = 0;
      } else if (maxC < 44) {
        const alpha = Math.round(((maxC - 18) / (44 - 18)) * 255);
        data[idx + 3] = alpha;
      }
    }
  } else if (strategy === 'magenta') {
    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      // Magenta background has high R, very low G, moderate B
      const isMagenta = g < 48 && r > 70 && b > 20 && r - g > 55;
      if (isMagenta) {
        const greenRatio = Math.max(0, Math.min(1, (g - 16) / 32));
        data[idx + 3] = Math.round(greenRatio * 255);
        if (data[idx + 3] < 20) data[idx + 3] = 0;
      }
    }
  } else if (strategy === 'emerald_flood') {
    // BFS flood fill from edges + interior handle holes matching deep emerald
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isEmeraldPixel = (idx: number) => {
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      return r < 48 && g > 55 && g < 155 && b > 35 && b < 120 && g > r + 28;
    };

    const pushIfEmerald = (x: number, y: number) => {
      const p = y * targetSize + x;
      if (visited[p]) return;
      if (isEmeraldPixel(p * 4)) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    };

    for (let x = 0; x < targetSize; x++) {
      pushIfEmerald(x, 0);
      pushIfEmerald(x, targetSize - 1);
    }
    for (let y = 0; y < targetSize; y++) {
      pushIfEmerald(0, y);
      pushIfEmerald(targetSize - 1, y);
    }
    // Also seed upper-center handle opening region
    for (let y = Math.floor(targetSize * 0.14); y < Math.floor(targetSize * 0.34); y += 2) {
      for (let x = Math.floor(targetSize * 0.38); x < Math.floor(targetSize * 0.62); x += 2) {
        pushIfEmerald(x, y);
      }
    }

    while (head < tail) {
      const p = queue[head++];
      const x = p % targetSize;
      const y = (p - x) / targetSize;
      data[p * 4 + 3] = 0;

      if (x > 0) pushIfEmerald(x - 1, y);
      if (x < targetSize - 1) pushIfEmerald(x + 1, y);
      if (y > 0) pushIfEmerald(x, y - 1);
      if (y < targetSize - 1) pushIfEmerald(x, y + 1);
    }

    // Soften 1px fringe around transparent pixels
    for (let y = 1; y < targetSize - 1; y++) {
      for (let x = 1; x < targetSize - 1; x++) {
        const p = y * targetSize + x;
        if (data[p * 4 + 3] > 0) {
          const hasTransparentNeighbor =
            data[(p - 1) * 4 + 3] === 0 ||
            data[(p + 1) * 4 + 3] === 0 ||
            data[(p - targetSize) * 4 + 3] === 0 ||
            data[(p + targetSize) * 4 + 3] === 0;
          if (hasTransparentNeighbor) {
            const r = data[p * 4];
            const g = data[p * 4 + 1];
            if (r < 70 && g > r + 15) {
              data[p * 4 + 3] = 90;
            }
          }
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function createGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#FFF6B3');
  g.addColorStop(0.22, '#FCD34D');
  g.addColorStop(0.5, '#F59E0B');
  g.addColorStop(0.78, '#D97706');
  g.addColorStop(1, '#FFF1A8');
  return g;
}

export function createGoldBevelFrameGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#FFE98A');
  g.addColorStop(0.18, '#EAB308');
  g.addColorStop(0.45, '#9A6309');
  g.addColorStop(0.65, '#FDE047');
  g.addColorStop(0.85, '#B45309');
  g.addColorStop(1, '#FEF08A');
  return g;
}

export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color = 'rgba(255, 245, 190, 0.9)'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.12, -size * 0.12, size, 0);
  ctx.quadraticCurveTo(size * 0.12, size * 0.12, 0, size);
  ctx.quadraticCurveTo(-size * 0.12, size * 0.12, -size, 0);
  ctx.quadraticCurveTo(-size * 0.12, -size * 0.12, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawGlossyPlusBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.save();
  // Outer shadow
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;

  const grad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  grad.addColorStop(0, '#FEF08A');
  grad.addColorStop(0.45, '#F59E0B');
  grad.addColorStop(1, '#B45309');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#FFFBEB';
  ctx.stroke();

  // Inner top highlight
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.35, r * 0.65, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();

  // Dark brown/navy plus symbol
  ctx.fillStyle = '#2A1205';
  const arm = r * 0.48;
  const thick = r * 0.22;
  drawRoundedRectPath(ctx, cx - arm, cy - thick / 2, arm * 2, thick, thick / 2);
  ctx.fill();
  drawRoundedRectPath(ctx, cx - thick / 2, cy - arm, thick, arm * 2, thick / 2);
  ctx.fill();
  ctx.restore();
}
