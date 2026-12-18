import * as THREE from 'three';

const LOOP_DURATION_SEC = 8.4;
const CANVAS_W = 800;
const CANVAS_H = 450;

type Pt = [number, number];

// Hand-crafted spiky angular Naruto-style uppercase glyphs (normalized 0..1)
const GLYPH_G_OUTER: Pt[] = [
  [0.95, 0.16],
  [0.24, 0.0],
  [0.03, 0.22],
  [0.03, 0.84],
  [0.23, 1.0],
  [0.91, 0.92],
  [0.99, 0.44],
  [0.46, 0.45],
  [0.52, 0.63],
  [0.74, 0.62],
  [0.71, 0.78],
  [0.27, 0.8],
  [0.26, 0.23],
  [0.88, 0.25],
];

const GLYPH_I_OUTER: Pt[] = [
  [0.03, 0.04],
  [0.98, 0.0],
  [0.78, 0.22],
  [0.71, 0.78],
  [0.95, 0.96],
  [0.01, 1.0],
  [0.23, 0.78],
  [0.28, 0.22],
];

const GLYPH_R_OUTER: Pt[] = [
  [0.01, 0.04],
  [0.84, 0.0],
  [0.99, 0.24],
  [0.78, 0.54],
  [1.0, 1.0],
  [0.67, 0.98],
  [0.48, 0.62],
  [0.3, 0.62],
  [0.31, 0.98],
  [0.02, 0.98],
];

const GLYPH_R_HOLE: Pt[] = [
  [0.29, 0.19],
  [0.66, 0.19],
  [0.73, 0.33],
  [0.65, 0.44],
  [0.29, 0.44],
];

const GLYPH_E_OUTER: Pt[] = [
  [0.98, 0.02],
  [0.06, 0.04],
  [0.0, 0.98],
  [0.95, 0.96],
  [0.87, 0.76],
  [0.28, 0.78],
  [0.28, 0.58],
  [0.78, 0.58],
  [0.83, 0.4],
  [0.28, 0.4],
  [0.28, 0.22],
  [0.9, 0.2],
];

interface GlyphDef {
  outer: Pt[];
  holes?: Pt[][];
  widthRatio: number;
  tiltRad: number;
}

const GIREG_GLYPHS: GlyphDef[] = [
  { outer: GLYPH_G_OUTER, widthRatio: 0.92, tiltRad: -0.04 },
  { outer: GLYPH_I_OUTER, widthRatio: 0.48, tiltRad: 0.03 },
  { outer: GLYPH_R_OUTER, holes: [GLYPH_R_HOLE], widthRatio: 0.92, tiltRad: -0.02 },
  { outer: GLYPH_E_OUTER, widthRatio: 0.84, tiltRad: 0.025 },
  { outer: GLYPH_G_OUTER, widthRatio: 0.92, tiltRad: -0.045 },
];

function tracePolygon(ctx: CanvasRenderingContext2D, pts: Pt[], w: number, h: number) {
  if (pts.length === 0) return;
  ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0] * w, pts[i][1] * h);
  }
  ctx.closePath();
}

function drawKonohaSwirl(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  strokeStyle: string,
  lineWidth: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  for (let i = 0; i <= 38; i++) {
    const t = i / 38;
    const angle = t * Math.PI * 3.4 - 0.3;
    const rad = r * (0.12 + 0.82 * t);
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  // Leaf tip extending right
  ctx.lineTo(r * 1.18, r * 0.14);
  ctx.lineTo(r * 0.86, r * 0.52);
  ctx.stroke();

  // Small top triangle prong
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, -r * 0.72);
  ctx.lineTo(-r * 0.72, -r * 1.04);
  ctx.lineTo(-r * 0.22, -r * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawMiniSantaHat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rotRad: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotRad);
  ctx.scale(scale, scale);

  // Red folded cone
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-8, -42, 24, -36);
  ctx.quadraticCurveTo(36, -24, 34, -8);
  ctx.lineTo(24, -12);
  ctx.quadraticCurveTo(10, -2, 22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White fluffy trim
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(-30, -5, 58, 13, 6.5);
  ctx.fill();
  ctx.stroke();

  // Pom-pom
  ctx.beginPath();
  ctx.arc(34, -8, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawNarutoStyleGiregLogo(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  letterH: number,
  sheenPhase: number,
) {
  const gap = letterH * 0.08;
  const widths = GIREG_GLYPHS.map((g) => g.widthRatio * letterH);
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (GIREG_GLYPHS.length - 1);

  ctx.save();
  ctx.translate(centerX - totalW / 2, centerY - letterH / 2);

  let cursorX = 0;
  GIREG_GLYPHS.forEach((glyph, idx) => {
    const gw = widths[idx];
    ctx.save();
    ctx.translate(cursorX + gw / 2, letterH / 2);
    ctx.rotate(glyph.tiltRad);
    ctx.translate(-gw / 2, -letterH / 2);

    const buildPath = () => {
      ctx.beginPath();
      tracePolygon(ctx, glyph.outer, gw, letterH);
      glyph.holes?.forEach((h) => tracePolygon(ctx, h, gw, letterH));
    };

    // 1. Deep anime offset drop-shadow
    ctx.save();
    ctx.translate(letterH * 0.06, letterH * 0.075);
    buildPath();
    ctx.fillStyle = '#090D16';
    ctx.fill('evenodd');
    ctx.lineJoin = 'miter';
    ctx.lineWidth = letterH * 0.14;
    ctx.strokeStyle = '#090D16';
    ctx.stroke();
    ctx.restore();

    // 2. Fiery orange-red outer aura stroke
    buildPath();
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 4;
    ctx.lineWidth = letterH * 0.2;
    ctx.strokeStyle = '#FF3D00';
    ctx.stroke();

    // 3. Thick jet-black anime ink outline
    buildPath();
    ctx.lineWidth = letterH * 0.125;
    ctx.strokeStyle = '#0B0F19';
    ctx.stroke();

    // 4. Iconic Sun-Yellow to Flame-Orange gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, letterH);
    grad.addColorStop(0.0, '#FFF83B');
    grad.addColorStop(0.45, '#FFB800');
    grad.addColorStop(0.82, '#FF5C00');
    grad.addColorStop(1.0, '#E11D00');
    buildPath();
    ctx.fillStyle = grad;
    ctx.fill('evenodd');

    // 5. Inner white top highlight + diagonal anime sheen
    ctx.save();
    buildPath();
    ctx.clip('evenodd');

    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fillRect(0, 0, gw, letterH * 0.18);

    // Sweeping light glint across GIREG
    const sheenX = sheenPhase * (totalW + 240) - 120 - cursorX;
    const sheenGrad = ctx.createLinearGradient(sheenX - 40, 0, sheenX + 40, letterH);
    sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sheenGrad.addColorStop(0.5, 'rgba(255,255,255,0.72)');
    sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(0, 0, gw, letterH);
    ctx.restore();

    // Playful Santa hat perched on top-left corner of the first G
    if (idx === 0) {
      drawMiniSantaHat(ctx, gw * 0.24, letterH * 0.04, letterH / 115, -0.28);
    }

    ctx.restore();
    cursorX += gw + gap;
  });

  ctx.restore();
}

function drawAnimeSpeedLines(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  color: string,
  count = 36,
) {
  ctx.save();
  ctx.strokeStyle = color;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(t * 7 + i) * 0.025;
    const innerR = 95 + ((i * 53 + Math.floor(t * 480)) % 140);
    const outerR = 520;
    ctx.lineWidth = (i % 3) + 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSnowflakes(ctx: CanvasRenderingContext2D, t: number, count = 42) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const progress = ((t / LOOP_DURATION_SEC) * (1 + (i % 3)) + i * 0.137) % 1;
    const sway = Math.sin(progress * Math.PI * 4 + i * 1.9) * 18;
    const x = ((i * 97) % CANVAS_W) + sway;
    const y = progress * (CANVAS_H + 30) - 15;
    const r = 1.6 + (i % 4) * 1.1;

    ctx.fillStyle = i % 4 === 0 ? 'rgba(186, 230, 253, 0.85)' : 'rgba(255, 255, 255, 0.82)';
    ctx.beginPath();
    ctx.arc((x + CANVAS_W) % CANVAS_W, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawNarutoSantaPortrait(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  t: number,
  wink = false,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Red Santa shoulders & fur-trimmed coat
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#0B0F19';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-118, 165);
  ctx.quadraticCurveTo(-110, 68, -46, 56);
  ctx.lineTo(46, 56);
  ctx.quadraticCurveTo(110, 68, 118, 165);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central gold Santa jacket zipper/trim & black belt hint
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(-16, 65, 32, 100);
  ctx.strokeRect(-16, 65, 32, 100);

  // Fluffy white Santa fur collar
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(-64, 44, 128, 32, 16);
  ctx.fill();
  ctx.stroke();

  // Neck
  ctx.fillStyle = '#F9CBA7';
  ctx.fillRect(-20, 22, 40, 32);

  // Face (warm anime skin tone)
  ctx.fillStyle = '#FBD3B3';
  ctx.beginPath();
  ctx.moveTo(-48, -32);
  ctx.lineTo(48, -32);
  ctx.lineTo(46, 12);
  ctx.quadraticCurveTo(0, 56, -46, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3 Iconic ninja whisker marks on each cheek
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (let w = 0; w < 3; w++) {
    const wy = 4 + w * 8;
    ctx.beginPath();
    ctx.moveTo(-40, wy - 1);
    ctx.lineTo(-22, wy + 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(40, wy - 1);
    ctx.lineTo(22, wy + 2);
    ctx.stroke();
  }

  // Eyes (bright Naruto cerulean blue or cheerful wink)
  const drawOpenEye = (ex: number) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0B0F19';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ex, -8, 12, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.arc(ex, -7, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0B0F19';
    ctx.beginPath();
    ctx.arc(ex, -7, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 2.5, -10, 2.3, 0, Math.PI * 2);
    ctx.fill();
  };

  drawOpenEye(-21);
  if (wink) {
    ctx.strokeStyle = '#0B0F19';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(11, -6);
    ctx.quadraticCurveTo(22, -16, 33, -6);
    ctx.stroke();
  } else {
    drawOpenEye(21);
  }

  // Determined eyebrows
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-34, -22);
  ctx.lineTo(-10, -17);
  ctx.moveTo(34, -22);
  ctx.lineTo(10, -17);
  ctx.stroke();

  // Confident Naruto grin
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0B0F19';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-18, 22);
  ctx.quadraticCurveTo(0, 25, 18, 21);
  ctx.quadraticCurveTo(2, 39, -18, 22);
  ctx.fill();
  ctx.stroke();

  // Spiky golden blonde Naruto hair tufts peeking out!
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = '#0B0F19';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-54, -24);
  ctx.lineTo(-76, -12);
  ctx.lineTo(-56, -4);
  ctx.lineTo(-68, 12);
  ctx.lineTo(-47, 4);
  ctx.lineTo(-48, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(54, -24);
  ctx.lineTo(76, -12);
  ctx.lineTo(56, -4);
  ctx.lineTo(68, 12);
  ctx.lineTo(47, 4);
  ctx.lineTo(48, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bang spikes across forehead
  ctx.beginPath();
  ctx.moveTo(-48, -32);
  ctx.lineTo(-34, -8);
  ctx.lineTo(-20, -28);
  ctx.lineTo(-4, -5);
  ctx.lineTo(10, -28);
  ctx.lineTo(25, -7);
  ctx.lineTo(38, -28);
  ctx.lineTo(50, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red Santa Hat with Konoha Ninja Headband pinned across the front!
  const hatSway = Math.sin(t * 5) * 4;
  ctx.fillStyle = '#DC2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-54, -54);
  ctx.quadraticCurveTo(-24, -128, 38 + hatSway, -116);
  ctx.quadraticCurveTo(78 + hatSway, -104, 72 + hatSway, -66);
  ctx.lineTo(50, -76);
  ctx.quadraticCurveTo(34, -64, 54, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fluffy pom-pom
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(74 + hatSway, -62, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White Santa fur brim
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(-60, -62, 120, 24, 12);
  ctx.fill();
  ctx.stroke();

  // Silver Konoha Forehead Protector plate right on the hat band!
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.roundRect(-34, -58, 68, 22, 5);
  ctx.fill();
  ctx.stroke();
  drawKonohaSwirl(ctx, 0, -47, 7, '#0F172A', 2.2);

  ctx.restore();
}

function drawNarutoRunSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  t: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const legCycle = Math.sin(t * 16);
  const bounce = Math.abs(Math.cos(t * 16)) * 6;
  ctx.translate(0, -bounce);

  // Legs sprinting
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(-22 - legCycle * 26, 54);
  ctx.moveTo(4, 16);
  ctx.lineTo(14 + legCycle * 26, 52);
  ctx.stroke();

  // Classic Naruto-run arms swept straight behind!
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-4, -18);
  ctx.lineTo(-68, -26 + Math.sin(t * 14) * 5);
  ctx.moveTo(-4, -14);
  ctx.lineTo(-62, -12 + Math.cos(t * 14) * 5);
  ctx.stroke();

  // White fur coat tail & red Santa torso leaning forward
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#090D16';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-18, -24);
  ctx.lineTo(22, -32);
  ctx.lineTo(16, 18);
  ctx.lineTo(-28, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White coat hem trim
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-28, 12, 46, 8);

  // Head + spiky blonde hair + flying Santa hat
  ctx.fillStyle = '#FBD3B3';
  ctx.beginPath();
  ctx.arc(24, -40, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spiky hair
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(10, -48);
  ctx.lineTo(2, -56);
  ctx.lineTo(16, -55);
  ctx.lineTo(26, -62);
  ctx.lineTo(35, -48);
  ctx.closePath();
  ctx.fill();

  // Trailing Santa hat
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(6, -50);
  ctx.quadraticCurveTo(-24, -74, -42, -54 + Math.sin(t * 18) * 5);
  ctx.lineTo(26, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(6, -55, 28, 8, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-43, -53 + Math.sin(t * 18) * 5, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawRasenganSnowOrb(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.save();
  ctx.translate(cx, cy);

  const pulse = 1 + Math.sin(t * 18) * 0.08;
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 74 * pulse);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  glow.addColorStop(0.32, 'rgba(56, 189, 248, 0.92)');
  glow.addColorStop(0.68, 'rgba(37, 99, 235, 0.45)');
  glow.addColorStop(1, 'rgba(37, 99, 235, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 74 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Swirling chakra orbit rings
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(t * (5 + i * 1.8) + i * 0.9);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.9)' : 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 15, 0, 0, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
  }

  // Bright core
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface ImacVideoPlayerHandle {
  texture: THREE.CanvasTexture;
  renderFrame: (elapsedSec: number) => void;
  dispose: () => void;
}

export function createImacNarutoSantaPlayer(maxAnisotropy: number): ImacVideoPlayerHandle {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = maxAnisotropy;

  const renderFrame = (elapsedSec: number) => {
    const t = ((elapsedSec % LOOP_DURATION_SEC) + LOOP_DURATION_SEC) % LOOP_DURATION_SEC;

    ctx.save();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // ------------------------------------------------------------------
    // SHOT 1 (0.0s -> 2.6s): Konoha Snowy Rooftop Run + Intro Banner
    // ------------------------------------------------------------------
    if (t < 2.6) {
      const p = t / 2.6;
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, '#070E24');
      sky.addColorStop(0.55, '#172554');
      sky.addColorStop(1, '#31102F');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Luminous anime full moon
      const moonGrad = ctx.createRadialGradient(595, 130, 12, 595, 130, 110);
      moonGrad.addColorStop(0, '#FEF9C3');
      moonGrad.addColorStop(0.55, 'rgba(253, 224, 71, 0.72)');
      moonGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(595, 130, 110, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(595, 130, 56, 0, Math.PI * 2);
      ctx.fill();

      // Parallax snowy Konoha rooftops scrolling rapidly left
      const scroll = (t * 360) % 240;
      ctx.fillStyle = '#0F172A';
      for (let rx = -240; rx < CANVAS_W + 240; rx += 240) {
        const bx = rx - scroll;
        ctx.beginPath();
        ctx.moveTo(bx, 450);
        ctx.lineTo(bx, 315);
        ctx.lineTo(bx + 115, 270);
        ctx.lineTo(bx + 230, 315);
        ctx.lineTo(bx + 230, 450);
        ctx.closePath();
        ctx.fill();

        // Snow caps on roofs
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(bx, 315);
        ctx.lineTo(bx + 115, 270);
        ctx.lineTo(bx + 230, 315);
        ctx.stroke();
      }

      // Dynamic runner dashing across rooftop
      const runnerX = -60 + p * 840;
      drawNarutoRunSilhouette(ctx, runnerX, 275, 1.45, t);

      // Speed streaks & snow
      drawAnimeSpeedLines(ctx, runnerX, 260, t, 'rgba(255, 255, 255, 0.14)', 18);
      drawSnowflakes(ctx, t, 46);

      // Small "GIREG" teaser watermark + Japanese OP subtitle
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = 'bold 22px Outfit, sans-serif';
      ctx.fillText('NOËL À KONOHA · OPENING', 42, 74);
    }
    // ------------------------------------------------------------------
    // SHOT 2 (2.6s -> 5.3s): Hero Close-up Naruto-Santa + Noël Rasengan
    // ------------------------------------------------------------------
    else if (t < 5.3) {
      const localT = t - 2.6;
      const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      bg.addColorStop(0, '#7C2D12');
      bg.addColorStop(0.42, '#EA580C');
      bg.addColorStop(0.65, '#1D4ED8');
      bg.addColorStop(1, '#0F172A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Diagonal manga burst panel split
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      ctx.beginPath();
      ctx.moveTo(CANVAS_W * 0.44, 0);
      ctx.lineTo(CANVAS_W, 0);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(CANVAS_W * 0.3, CANVAS_H);
      ctx.closePath();
      ctx.fill();

      drawAnimeSpeedLines(ctx, 520, 240, t, 'rgba(255, 237, 213, 0.2)', 40);

      // Zooming hero portrait
      const zoom = 1.18 + Math.min(1, localT / 2.7) * 0.12;
      drawNarutoSantaPortrait(ctx, 330, 275, zoom, t, false);

      // Glowing Rasengan-Snowflake orb in right foreground!
      const orbX = 575 + Math.sin(localT * 6) * 5;
      const orbY = 265 + Math.cos(localT * 5) * 5;
      drawRasenganSnowOrb(ctx, orbX, orbY, t);

      drawSnowflakes(ctx, t, 52);

      // Anime kanji / katakana OP badge on top-right
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('クリスマス・螺旋丸！', CANVAS_W - 36, 76);
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.fillStyle = '#FDE047';
      ctx.fillText('GIREG EDITION', CANVAS_W - 36, 102);
      ctx.restore();
    }
    // ------------------------------------------------------------------
    // SHOT 3 (5.3s -> 8.4s): Iconic "GIREG" Naruto Title Card + Santa Wink
    // ------------------------------------------------------------------
    else {
      const localT = t - 5.3;

      // Radiant orange-gold & crimson festive anime climax sky
      const burst = ctx.createRadialGradient(470, 220, 20, 470, 220, 520);
      burst.addColorStop(0, '#FEF08A');
      burst.addColorStop(0.28, '#F97316');
      burst.addColorStop(0.68, '#B91C1C');
      burst.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = burst;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      drawAnimeSpeedLines(ctx, 470, 220, t, 'rgba(255, 255, 255, 0.18)', 44);

      // Impact slam scale + tiny damped shake in first 0.35s
      const slamP = Math.min(1, localT / 0.28);
      const slamScale = 1 + Math.pow(1 - slamP, 2) * 0.65;
      const shakeAmp = Math.max(0, 1 - localT / 0.45) * 9;
      const shakeX = Math.sin(localT * 65) * shakeAmp;
      const shakeY = Math.cos(localT * 52) * shakeAmp;

      // Naruto-Santa winking & celebrating on the left
      drawNarutoSantaPortrait(ctx, 145, 315, 0.96, t, true);

      // Huge iconic Naruto-font "GIREG" logo!
      ctx.save();
      ctx.translate(485 + shakeX, 200 + shakeY);
      ctx.scale(slamScale, slamScale);
      const sheenPhase = ((localT - 0.35) / 1.4) % 1.4;
      drawNarutoStyleGiregLogo(ctx, 0, 0, 134, sheenPhase);
      ctx.restore();

      // Festive Naruto Shippuden-style subtitle ribbon underneath
      ctx.save();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(275, 305, 420, 44, 10);
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#FEF08A';
      ctx.font = 'bold 21px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★  SPÉCIAL PÈRE NOËL  ·  ギレグ  ★', 485, 334);
      ctx.restore();

      drawSnowflakes(ctx, t, 56);
    }

    // Subtle white anime flash-cut at shot transitions
    const distShot1 = Math.min(t, Math.abs(t - LOOP_DURATION_SEC));
    const distShot2 = Math.abs(t - 2.6);
    const distShot3 = Math.abs(t - 5.3);
    const minCutDist = Math.min(distShot1, distShot2, distShot3);
    if (minCutDist < 0.14) {
      const flashAlpha = (1 - minCutDist / 0.14) * 0.65;
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Cinematic anime letterbox bars (top & bottom)
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, CANVAS_W, 24);
    ctx.fillRect(0, CANVAS_H - 24, CANVAS_W, 24);

    // Subtle progress bar along very bottom edge
    ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.fillRect(0, CANVAS_H - 3, (t / LOOP_DURATION_SEC) * CANVAS_W, 3);

    ctx.restore();
    texture.needsUpdate = true;
  };

  // Pre-render frame 0 cleanly
  renderFrame(0);

  return {
    texture,
    renderFrame,
    dispose: () => {
      texture.dispose();
    },
  };
}
