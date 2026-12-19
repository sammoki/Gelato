import * as THREE from 'three';
import type { TubIdentityId } from '../data/presentationData';

function drawPaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number, baseColor: string, alpha = 0.045) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Fine organic matte cotton paper fibers
  ctx.save();
  for (let i = 0; i < 6500; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * w;
    const y = (Math.sin(i * 78.233) * 19341.123 % 1 + 1) % 1 * h;
    const tone = i % 2 === 0 ? `rgba(48,37,31,${alpha})` : `rgba(255,252,246,${alpha * 1.4})`;
    ctx.fillStyle = tone;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.restore();
}

export function createBodyWrapTexture(
  identity: TubIdentityId,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const w = canvas.width;
  const h = canvas.height;
  // Front-facing center is at u = 0.5 (x = w * 0.5)
  const cx = w * 0.5;

  if (identity === 'ivory') {
    drawPaperGrain(ctx, w, h, '#F4EFE5', 0.032);

    // Subtle blind-debossed horizontal architectural band
    ctx.strokeStyle = 'rgba(169, 155, 137, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.17);
    ctx.lineTo(w, h * 0.17);
    ctx.moveTo(0, h * 0.85);
    ctx.lineTo(w, h * 0.85);
    ctx.stroke();

    // Minimal understated mark on front
    ctx.fillStyle = '#30251F';
    ctx.textAlign = 'center';
    ctx.font = '500 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('ATELIER GELATO', cx, h * 0.48);

    ctx.fillStyle = '#7D6F5E';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('100g  ·  PRIVATE LABEL STANDARD', cx, h * 0.55);

    // Subtle back mark at seam
    ctx.fillStyle = 'rgba(48, 37, 31, 0.45)';
    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ARTISAN PAPER VESSEL  ·  100G NET', w * 0.08, h * 0.8);
  } else if (identity === 'lamiz') {
    drawPaperGrain(ctx, w, h, '#211B18', 0.04);

    // Top & bottom champagne gold bands
    ctx.fillStyle = '#C8B08A';
    ctx.fillRect(0, h * 0.14, w, 3);
    ctx.fillRect(0, h * 0.86, w, 3);

    // Subtle architectural arch frame on front
    ctx.strokeStyle = 'rgba(200, 176, 138, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx - 230, h * 0.25, 460, h * 0.5, 16);
    ctx.stroke();

    // Minimal geometric emblem
    ctx.beginPath();
    ctx.arc(cx, h * 0.36, 26, Math.PI, 0);
    ctx.strokeStyle = '#C8B08A';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Brand Title
    ctx.fillStyle = '#F3EFE7';
    ctx.textAlign = 'center';
    ctx.font = '600 84px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LAMIZ', cx, h * 0.50);

    ctx.fillStyle = '#C8B08A';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CONCEPT  ·  DARK ROAST & GELATO', cx, h * 0.58);

    ctx.fillStyle = 'rgba(243, 239, 231, 0.65)';
    ctx.font = '400 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Private Selection · 100g Net', cx, h * 0.66);

    // Secondary editorial repeat on side/back
    ctx.fillStyle = 'rgba(200, 176, 138, 0.45)';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('IDENTITY CONCEPT A', w * 0.16, h * 0.52);
    ctx.fillText('100G ARTISAN TUB', w * 0.84, h * 0.52);
  } else if (identity === 'sable') {
    drawPaperGrain(ctx, w, h, '#EDE4D5', 0.036);

    // Warm earthy lower band
    ctx.fillStyle = '#DDD0BC';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);

    ctx.strokeStyle = '#8D6E58';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 280, h * 0.3);
    ctx.lineTo(cx + 280, h * 0.3);
    ctx.moveTo(cx - 280, h * 0.64);
    ctx.lineTo(cx + 280, h * 0.64);
    ctx.stroke();

    // Editorial Serif Brand
    ctx.fillStyle = '#30251F';
    ctx.textAlign = 'center';
    ctx.font = '500 108px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Sablé', cx, h * 0.49);

    ctx.fillStyle = '#735844';
    ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CONCEPT 02  ·  SPECIALTY ATELIER', cx, h * 0.58);

    ctx.fillStyle = '#30251F';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VANILLA & SEA SALT  ·  100G', cx, h * 0.78);

    // Side editorial index
    ctx.fillStyle = 'rgba(48, 37, 31, 0.55)';
    ctx.font = '400 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Edition 02 · Warm Ivory', w * 0.16, h * 0.49);
    ctx.fillText('Crafted For Cafes', w * 0.84, h * 0.49);
  } else {
    // Verdant Concept 03
    drawPaperGrain(ctx, w, h, '#183026', 0.042);

    // Fine warm bone frame
    ctx.strokeStyle = 'rgba(217, 199, 167, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx - 245, h * 0.21, 490, h * 0.58);
    ctx.strokeStyle = 'rgba(217, 199, 167, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 232, h * 0.228, 464, h * 0.544);

    // Botanical line leaf crest
    ctx.save();
    ctx.translate(cx, h * 0.33);
    ctx.strokeStyle = '#D9C7A7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.quadraticCurveTo(22, -4, 0, 22);
    ctx.quadraticCurveTo(-22, -4, 0, -28);
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 24);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#F3EFE7';
    ctx.textAlign = 'center';
    ctx.font = '500 84px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('VERDANT', cx, h * 0.51);

    ctx.fillStyle = '#D9C7A7';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BOTANICAL GELATO  ·  CONCEPT 03', cx, h * 0.60);

    ctx.fillStyle = 'rgba(243, 239, 231, 0.72)';
    ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ROASTED PISTACHIO  ·  100G', cx, h * 0.71);

    ctx.fillStyle = 'rgba(217, 199, 167, 0.45)';
    ctx.font = '400 19px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Botanical Series', w * 0.16, h * 0.51);
    ctx.fillText('Small Batch · 100g', w * 0.84, h * 0.51);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createLidTopTexture(
  identity: TubIdentityId,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const w = 1024;
  const h = 1024;
  const c = 512;

  if (identity === 'ivory') {
    drawPaperGrain(ctx, w, h, '#F5F0E6', 0.03);
    ctx.strokeStyle = 'rgba(169, 155, 137, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c, c, 380, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#30251F';
    ctx.textAlign = 'center';
    ctx.font = '500 56px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('ATELIER', c, c - 8);
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#7D6F5E';
    ctx.fillText('100G NET', c, c + 48);
  } else if (identity === 'lamiz') {
    drawPaperGrain(ctx, w, h, '#211B18', 0.04);
    ctx.strokeStyle = '#C8B08A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(c, c, 390, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#F3EFE7';
    ctx.textAlign = 'center';
    ctx.font = '600 84px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LAMIZ', c, c + 10);
    ctx.fillStyle = '#C8B08A';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PRIVATE SELECTION · 100G', c, c + 68);
  } else if (identity === 'sable') {
    drawPaperGrain(ctx, w, h, '#EDE4D5', 0.035);
    ctx.strokeStyle = '#8D6E58';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c, c, 390, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#30251F';
    ctx.textAlign = 'center';
    ctx.font = '500 104px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Sablé', c, c + 16);
    ctx.fillStyle = '#735844';
    ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CONCEPT 02 · 100G', c, c + 78);
  } else {
    drawPaperGrain(ctx, w, h, '#183026', 0.04);
    ctx.strokeStyle = '#D9C7A7';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(c, c, 390, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#F3EFE7';
    ctx.textAlign = 'center';
    ctx.font = '500 82px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('VERDANT', c, c + 12);
    ctx.fillStyle = '#D9C7A7';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BOTANICAL · 100G', c, c + 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createGelatoSurfaceTexture(
  baseHex: string,
  fleckHex: string,
  ribbonHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Organic creamy gelato swirls
  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = ribbonHex;
    ctx.globalAlpha = 0.25 + (i % 3) * 0.1;
    ctx.lineWidth = 10 + (i % 4) * 6;
    ctx.beginPath();
    const radius = 30 + i * 9;
    ctx.arc(256, 256, radius, i * 0.5, i * 0.5 + Math.PI * 1.25);
    ctx.stroke();
  }

  // Fine organic flecks (pistachio crumbs, vanilla seeds, cocoa nibs)
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = fleckHex;
  for (let i = 0; i < 380; i++) {
    const angle = i * 2.39996;
    const r = Math.sqrt(i / 380) * 235;
    const x = 256 + Math.cos(angle) * r;
    const y = 256 + Math.sin(angle) * r;
    const size = 1.2 + (i % 3) * 1.1;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 248);
  grad.addColorStop(0, 'rgba(36, 35, 33, 0.45)');
  grad.addColorStop(0.45, 'rgba(36, 35, 33, 0.22)');
  grad.addColorStop(0.8, 'rgba(36, 35, 33, 0.05)');
  grad.addColorStop(1, 'rgba(36, 35, 33, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
