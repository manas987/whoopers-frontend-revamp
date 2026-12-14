// CMYK halftone of a photo at the classic screen angles, split into depth layers so it moves
// in parallax. The layers are real objects, from a depth map of the photo (Depth Anything V2,
// precomputed into public/img/*-depth.png): sky, far mountains, near hills, trees. Each layer is
// one canvas with its four inks multiplied together inside it, and every nearer layer is backed
// with paper in its own silhouette, so it covers what is behind it like cut-paper scenery.
export const INKS = [
  { color: '#F4C81B', angle: 0 }, // yellow
  { color: '#D9406F', angle: 75 }, // magenta
  { color: '#1E7FC0', angle: 15 }, // cyan
  { color: '#1B1915', angle: 45 }, // black
];

const S = 2; // sample the image every 2 css px; plenty under a 4-6px screen
export const LAYERS = 4;
// Roughly where (depth 0 far, 1 near, each map stretched to its own range) each layer starts.
// Each cut then snaps to the rarest depth nearby, which is where one object ends and the next
// begins, so cuts follow outlines and don't slice across a smooth slope like a lake.
const CUTS = [0.12, 0.3, 0.55];
const SNAP = 0.1;
export const PAD = 36; // layers overprint the print's sides so a shift never shows bare paper
// How far (css px) a layer reaches behind the nearer objects in front of it, filled with its own
// nearest background, so a nearer layer sliding aside uncovers scenery rather than a hole.
const REACH = 36;

// Paper first, then the inks overprint by multiplying, like ink on paper.
function inkUp(ctx: CanvasRenderingContext2D, paths: Path2D[], paper: ((ctx: CanvasRenderingContext2D) => void) | null) {
  paper?.(ctx);
  paths.forEach((p, n) => {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = INKS[n].color;
    ctx.fill(p);
  });
  ctx.globalCompositeOperation = 'source-over';
}

/** One canvas per depth layer, far to near. `depth` is the photo's depth map (white = near). */
/** `cuts`, when given, overrides CUTS for one photo and is used exactly, without snapping. */
export function print(img: HTMLImageElement, depth: HTMLImageElement, cvs: HTMLCanvasElement[], focus: number, pitch: number, cuts?: number[]) {
  const box = cvs[0].parentElement!; // canvas > print
  const w = box.clientWidth;
  const h = box.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);

  // Everything is sampled on one grid every S px, PAD wider than the print on each side.
  const P = Math.round(PAD / S);
  const sw = Math.ceil(w / S);
  const sh = Math.ceil(h / S);
  const gw = sw + P * 2;
  const gh = sh + P * 2;
  const N = gw * gh;
  const at = (x: number, y: number) => Math.min(gh - 1, Math.max(0, Math.round(y / S) + P)) * gw + Math.min(gw - 1, Math.max(0, Math.round(x / S) + P));

  // Crop like object-fit: cover; `focus` picks the vertical slice (0 top, 1 bottom). The grid's
  // margin keeps whatever of the photo lies beyond the print, and repeats the edge where none does.
  const sample = (im: HTMLImageElement) => {
    const c = document.createElement('canvas');
    c.width = gw;
    c.height = gh;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    const k = Math.max(sw / im.naturalWidth, sh / im.naturalHeight);
    const dw = im.naturalWidth * k;
    const dh = im.naturalHeight * k;
    ctx.drawImage(im, P + (sw - dw) / 2, P + (sh - dh) * focus, dw, dh);
    const d = ctx.getImageData(0, 0, gw, gh).data;
    for (let y = 0; y < gh; y++)
      for (let x = 0; x < gw; x++) {
        const i = (y * gw + x) * 4;
        if (d[i + 3]) continue;
        const j = (Math.min(P + sh - 1, Math.max(P, y)) * gw + Math.min(P + sw - 1, Math.max(P, x))) * 4;
        d[i] = d[j];
        d[i + 1] = d[j + 1];
        d[i + 2] = d[j + 2];
      }
    return d;
  };
  const px = sample(img);
  const dp = sample(depth);

  // Which layer each grid cell is on. Each map is stretched to its own range first.
  const sorted = Float32Array.from({ length: N }, (_, i) => dp[i * 4]).sort();
  const lo = sorted[Math.floor(N * 0.02)];
  const hi = sorted[Math.floor(N * 0.98)];
  const norm = (i: number) => Math.min(1, Math.max(0, (dp[i * 4] - lo) / (hi - lo || 1)));
  const B = 100;
  const hist = new Float32Array(B);
  for (let i = 0; i < N; i++) hist[Math.min(B - 1, Math.floor(norm(i) * B))]++;
  const soft = hist.map((_, b) => (hist[b - 1] ?? hist[b]) + hist[b] * 2 + (hist[b + 1] ?? hist[b]));
  const cutAt = cuts ?? CUTS.map((c) => {
    let best = Math.round(c * B);
    for (let b = Math.round((c - SNAP) * B); b <= Math.round((c + SNAP) * B); b++)
      if (b > 0 && b < B && soft[b] < soft[best]) best = b;
    return (best + 0.5) / B;
  });
  const layer = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const d = norm(i);
    let l = 0;
    while (l < LAYERS - 1 && d > cutAt[l]) l++;
    layer[i] = l;
  }

  // For each layer but the nearest: for cells just inside a nearer object, the nearest cell of
  // this layer or farther (the background to fill in with), or -1 where it isn't needed.
  const M = Math.ceil(REACH / S);
  const behind = Array.from({ length: LAYERS - 1 }, (_, k) => {
    const near = new Int32Array(N).fill(-1);
    const dist = new Float32Array(N).fill(Infinity);
    const scan = (len: number, count: number, idx: (a: number, b: number) => number) => {
      for (let a = 0; a < count; a++)
        for (const dir of [1, -1]) {
          let last = -1;
          for (let t = 0, b = dir > 0 ? 0 : len - 1; t < len; t++, b += dir) {
            const i = idx(a, b);
            if (layer[i] <= k) {
              last = b;
              near[i] = i;
              dist[i] = 0;
            } else if (last >= 0 && Math.abs(b - last) <= M && Math.abs(b - last) < dist[i]) {
              dist[i] = Math.abs(b - last);
              near[i] = idx(a, last);
            }
          }
        }
    };
    scan(gw, gh, (y, x) => y * gw + x); // along rows
    scan(gh, gw, (x, y) => y * gw + x); // along columns
    return near;
  });

  // Lay the dots out per layer and ink, in print coordinates for now.
  const dots: number[][][] = Array.from({ length: LAYERS }, () => INKS.map(() => []));
  const ys = Array.from({ length: LAYERS }, () => [Infinity, -Infinity]);
  INKS.forEach((inkDef, n) => {
    // Walk a grid rotated by the screen angle, over every cell that can land on the print.
    const a = (inkDef.angle * Math.PI) / 180;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const X0 = -PAD, Y0 = -PAD, X1 = w + PAD, Y1 = h + PAD;
    const us = [X0 * ca + Y0 * sa, X1 * ca + Y0 * sa, X0 * ca + Y1 * sa, X1 * ca + Y1 * sa];
    const vs = [-X0 * sa + Y0 * ca, -X1 * sa + Y0 * ca, -X0 * sa + Y1 * ca, -X1 * sa + Y1 * ca];
    const i0 = Math.floor(Math.min(...us) / pitch) - 1;
    const i1 = Math.ceil(Math.max(...us) / pitch) + 1;
    const j0 = Math.floor(Math.min(...vs) / pitch) - 1;
    const j1 = Math.ceil(Math.max(...vs) / pitch) + 1;
    const put = (l: number, x: number, y: number, c: number) => {
      const p = c * 4;
      const v = ink(n, px[p] / 255, px[p + 1] / 255, px[p + 2] / 255) * fade(y / h);
      const r = pitch * Math.sqrt(v / Math.PI) * 1.12; // dot area tracks ink coverage
      if (r < 0.3) return;
      dots[l][n].push(x, y, r);
      ys[l][0] = Math.min(ys[l][0], y);
      ys[l][1] = Math.max(ys[l][1], y);
    };
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const x = (i * ca - j * sa) * pitch;
        const y = (i * sa + j * ca) * pitch;
        if (x < X0 || y < Y0 || x > X1 || y > Y1) continue;
        const c = at(x, y);
        put(layer[c], x, y, c);
        // Farther layers print this spot too, from their own background, hidden under this one.
        for (let k = 0; k < layer[c]; k++) if (behind[k][c] >= 0) put(k, x, y, behind[k][c]);
      }
    }
  });

  const paperColor = getComputedStyle(box).getPropertyValue('--paper').trim() || '#f8f8f6';
  for (let l = 0; l < LAYERS; l++) {
    // The silhouette: every cell on this layer or nearer, as a paper-coloured mask.
    let mask: HTMLCanvasElement | null = null;
    if (l > 0) {
      mask = document.createElement('canvas');
      mask.width = gw;
      mask.height = gh;
      const mctx = mask.getContext('2d')!;
      mctx.fillStyle = paperColor;
      mctx.fillRect(0, 0, 1, 1);
      const [pr, pg, pb] = mctx.getImageData(0, 0, 1, 1).data;
      const im = mctx.createImageData(gw, gh);
      for (let i = 0; i < N; i++) {
        if (layer[i] < l) continue;
        im.data.set([pr, pg, pb, 255], i * 4);
        const y = (Math.floor(i / gw) - P) * S;
        ys[l][0] = Math.min(ys[l][0], y);
        ys[l][1] = Math.max(ys[l][1], y);
      }
      mctx.putImageData(im, 0, 0);
    }

    // Each canvas spans only the rows its layer reaches.
    const top = Math.max(-PAD, Math.floor(ys[l][0]) - 12);
    const bottom = Math.min(h + PAD, Math.ceil(ys[l][1]) + 12);
    const cv = cvs[l];
    const cw = w + PAD * 2;
    const ch = Math.max(1, bottom - top);
    cv.style.top = `${top}px`;
    cv.style.left = `${-PAD}px`;
    cv.style.width = `${cw}px`;
    cv.style.height = `${ch}px`;
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
    const ctx = cv.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    // Into the canvas's own coordinates.
    const paths = dots[l].map((D) => {
      const path = new Path2D();
      for (let i = 0; i < D.length; i += 3) {
        const x = D[i] + PAD;
        const y = D[i + 1] - top;
        path.moveTo(x + D[i + 2], y);
        path.arc(x, y, D[i + 2], 0, Math.PI * 2);
      }
      return path;
    });
    // Grid cell (gx, gy) is print point ((gx - P) * S, (gy - P) * S); centred on it, smoothed.
    const paper = mask
      ? (c: CanvasRenderingContext2D) => c.drawImage(mask, PAD - (P + 0.5) * S, -top - (P + 0.5) * S, gw * S, gh * S)
      : null;
    inkUp(ctx, paths, paper);
  }
}

// One CMYK channel (INKS order: y, m, c, k). Shadows are lifted and black held back so the
// print stays airy, and a small threshold keeps highlights as bare paper.
function ink(n: number, r: number, g: number, b: number) {
  r **= 0.8;
  g **= 0.8;
  b **= 0.8;
  const k = 1 - Math.max(r, g, b);
  const v = n === 3 ? k * 0.85 : (1 - (n === 0 ? b : n === 1 ? g : r) - k) / (1 - k || 1);
  return Math.min(1, Math.max(0, (v - 0.05) / 0.9));
}

// The top of the print dissolves into the page, as if the sky was left unprinted.
function fade(t: number) {
  const x = Math.min(1, Math.max(0, t / 0.42));
  return x * x * (3 - 2 * x);
}
