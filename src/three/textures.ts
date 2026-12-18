import * as THREE from 'three';

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createTeakPlankTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Near-black dark-stained teak / charcoal wood base
  ctx.fillStyle = '#1E1A17';
  ctx.fillRect(0, 0, 1024, 1024);

  const plankRows = 12;
  const plankH = 1024 / plankRows;
  const plankW = 512;

  let seed = 73;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let r = 0; r < plankRows; r++) {
    const offset = (r * 197) % plankW;
    for (let c = -1; c <= 2; c++) {
      const x = c * plankW + offset;
      const y = r * plankH;

      // Subtle dark espresso-ebony plank variation
      const toneShift = Math.round((rand() - 0.5) * 10);
      const R = 33 + toneShift;
      const G = 28 + Math.round(toneShift * 0.85);
      const B = 24 + Math.round(toneShift * 0.75);
      ctx.fillStyle = `rgb(${R}, ${G}, ${B})`;
      ctx.fillRect(x, y, plankW, plankH);

      // Subtle deep charcoal & warm umber wood grain streaks
      for (let g = 0; g < 22; g++) {
        const gy = y + rand() * plankH;
        const isHighlight = rand() > 0.55;
        const alpha = isHighlight ? 0.08 + rand() * 0.10 : 0.18 + rand() * 0.18;
        ctx.strokeStyle = isHighlight
          ? `rgba(82, 64, 48, ${alpha})`
          : `rgba(12, 10, 9, ${alpha})`;
        ctx.lineWidth = 0.8 + rand() * 1.5;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(
          x + plankW * 0.33,
          gy + (rand() - 0.5) * 3.5,
          x + plankW * 0.66,
          gy + (rand() - 0.5) * 3.5,
          x + plankW,
          gy + (rand() - 0.5) * 2,
        );
        ctx.stroke();
      }

      // Crisp plank bevel seams
      ctx.strokeStyle = 'rgba(8, 7, 6, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x, y, plankW, plankH);
    }
  }

  return configureColorTexture(canvas, maxAnisotropy, 2.0, 2.0);
}

export function createNaturalPineTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Light natural Nordic pine base (warm honey-cream)
  ctx.fillStyle = '#E5C89B';
  ctx.fillRect(0, 0, 512, 512);

  let seed = 109;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Subtle vertical/horizontal soft pine grain bands
  for (let i = 0; i < 65; i++) {
    const y = rand() * 512;
    const alpha = 0.04 + rand() * 0.06;
    ctx.strokeStyle =
      rand() > 0.35 ? `rgba(166, 118, 62, ${alpha})` : `rgba(255, 244, 224, ${alpha})`;
    ctx.lineWidth = 1 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      170,
      y + (rand() - 0.5) * 10,
      340,
      y + (rand() - 0.5) * 10,
      512,
      y + (rand() - 0.5) * 6,
    );
    ctx.stroke();
  }

  // A few delicate natural pine knots
  for (let k = 0; k < 4; k++) {
    const kx = 40 + rand() * 432;
    const ky = 40 + rand() * 432;
    const rx = 6 + rand() * 6;
    const ry = 3 + rand() * 3;
    ctx.fillStyle = 'rgba(145, 98, 48, 0.18)';
    ctx.beginPath();
    ctx.ellipse(kx, ky, rx, ry, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureColorTexture(canvas, maxAnisotropy, 1.5, 1.5);
}

export function createFabricWeaveTexture(
  baseHex: string,
  maxAnisotropy: number,
  repeat = 6,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle cross-weave threads
  for (let i = 0; i < 256; i += 4) {
    ctx.fillStyle = i % 8 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)';
    ctx.fillRect(i, 0, 2, 256);
    ctx.fillRect(0, i, 256, 2);
  }

  return configureColorTexture(canvas, maxAnisotropy, repeat, repeat);
}

export function createIMacScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;

  // Clean macOS-style abstract gradient wallpaper
  const grad = ctx.createLinearGradient(0, 0, 1024, 576);
  grad.addColorStop(0, '#0F172A');
  grad.addColorStop(0.42, '#1D4ED8');
  grad.addColorStop(0.75, '#38BDF8');
  grad.addColorStop(1, '#E0F2FE');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 576);

  // Subtle curved abstract waves
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.bezierCurveTo(300, 220, 620, 460, 1024, 240);
  ctx.lineTo(1024, 576);
  ctx.lineTo(0, 576);
  ctx.closePath();
  ctx.fill();

  // Top menu bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.fillRect(0, 0, 1024, 22);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillRect(16, 6, 10, 10);
  ctx.fillRect(40, 8, 42, 6);
  ctx.fillRect(96, 8, 34, 6);
  ctx.fillRect(940, 8, 60, 6);

  // Subtle app window
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.roundRect(180, 76, 664, 380, 14);
  ctx.fill();

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(180, 76, 664, 34);
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(200, 93, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(216, 93, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.arc(232, 93, 5, 0, Math.PI * 2);
  ctx.fill();

  // Content bars inside window
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(198, 128, 160, 308);
  ctx.fillStyle = '#DBEAFE';
  ctx.fillRect(376, 128, 444, 140);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(376, 286, 214, 150);
  ctx.fillRect(606, 286, 214, 150);

  // Bottom dock
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.beginPath();
  ctx.roundRect(312, 520, 400, 42, 12);
  ctx.fill();

  const dockColors = ['#3B82F6', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#0EA5E9', '#64748B'];
  dockColors.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(332 + idx * 52, 528, 28, 26, 6);
    ctx.fill();
  });

  const tex = configureColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createYamahaPanelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Yamaha PSR-E323 brushed metallic grey-black panel
  ctx.fillStyle = '#2B303A';
  ctx.fillRect(0, 0, 1024, 256);

  // Left and right speaker grilles
  const drawSpeaker = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = '#181B20';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.fillStyle = '#333945';
    for (let px = x + 12; px < x + w - 10; px += 10) {
      for (let py = y + 12; py < y + h - 10; py += 10) {
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  drawSpeaker(24, 26, 190, 204);
  drawSpeaker(810, 26, 190, 204);

  // Central Yamaha PSR-E323 backlit LCD screen
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.roundRect(412, 58, 200, 112, 8);
  ctx.fill();
  ctx.fillStyle = '#84CC16';
  ctx.globalAlpha = 0.85;
  ctx.fillRect(426, 72, 172, 84);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#1E293B';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('001 GrandPno', 436, 116);
  ctx.font = '13px monospace';
  ctx.fillText('TEMPO 120   TRANS 00', 436, 140);

  // Control buttons left & right of LCD
  const btnColors = ['#E2E8F0', '#94A3B8', '#F97316', '#E2E8F0'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = btnColors[i % btnColors.length];
    ctx.beginPath();
    ctx.roundRect(245 + (i % 3) * 48, 70 + Math.floor(i / 3) * 44, 34, 22, 4);
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i === 0 ? '#EF4444' : '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(640 + (i % 3) * 48, 62 + Math.floor(i / 3) * 38, 32, 22, 4);
    ctx.fill();
  }

  // Brand label
  ctx.fillStyle = '#CBD5E1';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('YAMAHA  PSR-E323', 420, 38);

  const tex = configureColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  // 10 cm subdivisions (5 per 50 cm tile) — subtle light lines for dark wood floor
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const pos = (i * 512) / 5;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(512, pos);
    ctx.stroke();
  }

  // 50 cm major grid line
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 512, 512);

  return configureColorTexture(canvas, maxAnisotropy, 1, 1);
}
