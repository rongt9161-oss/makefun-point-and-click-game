// The places the player can click: what they are, where they are on the
// 1280x720 canvas, what the cursor says about them, and where the player
// walks to before the action resolves. Every hotspot has a clear outline and
// a short text label — never just a pulsing glow.

import { MARA_POS, BARREL_POS, SCOPE_POS, DOOR_POS } from './paintScene.js';

/** Hotspots of the outside scene, in Tab order. */
export const EXTERIOR_HOTSPOTS = [
  {
    id: 'mara',
    label: 'Mara — talk',
    verb: 'Talk',
    rect: { x: MARA_POS.x - 34, y: MARA_POS.y - 96, w: 68, h: 96 },
    walkTo: MARA_POS.x + 70,
  },
  {
    id: 'door',
    label: 'Lamp-room door',
    verb: 'Enter',
    rect: { x: DOOR_POS.x - 38, y: DOOR_POS.y - 86, w: 76, h: 86 },
    walkTo: DOOR_POS.x + 64,
  },
  {
    id: 'barrel',
    label: 'Oil barrel',
    verb: 'Use',
    rect: { x: BARREL_POS.x - 44, y: BARREL_POS.y - 96, w: 88, h: 96 },
    walkTo: BARREL_POS.x - 72,
  },
  {
    id: 'telescope',
    label: 'Brass telescope',
    verb: 'Look',
    rect: { x: SCOPE_POS.x - 58, y: SCOPE_POS.y - 116, w: 116, h: 116 },
    walkTo: SCOPE_POS.x - 84,
  },
];

/** Hotspots of the lamp room's inside. */
export const LAMP_HOTSPOTS = [
  {
    id: 'lamp',
    label: 'The great lamp',
    verb: 'Use',
    rect: { x: 580, y: 260, w: 120, h: 240 },
    walkTo: 640,
  },
  {
    id: 'matchbox',
    label: 'Damp-proof box — matches',
    verb: 'Take',
    rect: { x: 172, y: 364, w: 86, h: 64 },
    walkTo: 215,
  },
  {
    id: 'lever',
    label: 'Shutter lever',
    verb: 'Work',
    rect: { x: 1004, y: 380, w: 102, h: 130 },
    walkTo: 1055,
  },
  {
    id: 'stairs',
    label: 'Back outside',
    verb: 'Leave',
    rect: { x: 30, y: 460, w: 110, h: 100 },
    walkTo: 90,
  },
];

/** The hotspots of the scene the player is in now. */
export function hotspotsFor(scene) {
  return scene === 'lamp' ? LAMP_HOTSPOTS : EXTERIOR_HOTSPOTS;
}

/** The hotspot at canvas point (x, y), or null. */
export function hotspotAt(scene, x, y) {
  for (const h of hotspotsFor(scene)) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

/**
 * Draw a hotspot's hover outline and its short label above it. The label is
 * drawn as text on a dark pill, so it stays readable at any size.
 */
export function drawHotspotHover(ctx, hotspot, t) {
  const r = hotspot.rect;
  const pulse = 0.55 + 0.25 * Math.sin(t * 3);
  ctx.save();
  ctx.strokeStyle = `rgba(255,217,122,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.setLineDash([]);
  // Label pill above the hotspot: the verb first, so the player knows what
  // will happen — "Talk: Mara", not just a name.
  const shown = `${hotspot.verb}: ${hotspot.label}`;
  ctx.font = 'bold 17px Georgia, serif';
  const labelW = ctx.measureText(shown).width + 22;
  const lx = Math.max(8, Math.min(1280 - labelW - 8, r.x + r.w / 2 - labelW / 2));
  const ly = Math.max(8, r.y - 36);
  ctx.fillStyle = 'rgba(16,12,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, labelW, 26, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shown, lx + labelW / 2, ly + 14);
  ctx.restore();
}

/** Draw every hotspot's faint outline + label on the opening scene, so the cover shows them at a glance. */
export function drawHotspotLabels(ctx, scene, t) {
  for (const h of hotspotsFor(scene)) {
    const r = h.rect;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,122,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.font = 'bold 15px Georgia, serif';
    const labelW = ctx.measureText(h.label).width + 18;
    const lx = Math.max(8, Math.min(1280 - labelW - 8, r.x + r.w / 2 - labelW / 2));
    const ly = Math.max(8, r.y - 30);
    ctx.fillStyle = 'rgba(16,12,28,0.8)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, labelW, 22, 7);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, lx + labelW / 2, ly + 12);
    ctx.restore();
  }
}
