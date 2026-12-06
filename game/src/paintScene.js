// Every picture in The Last Light of Marrow Bay, painted in code on canvas.
// No images, no fonts beyond the system stack: sky, sea, cliffs, the lighthouse
// and its lamp glow, Mara, the player, the ferry. All motion is driven by the
// time `t` passed in, so a fixed `t` always paints the same frame.

export const W = 1280;
export const H = 720;
export const WALK_Y = 545;      // the ground line the player walks on
export const SEA_TOP = 340;     // where the sky ends and the sea begins
export const GROUND_TOP = 470;  // where the sea ends and the cliff begins

// Where the story's pieces stand on the cliff (feet on WALK_Y).
export const MARA_POS = { x: 352, y: WALK_Y };
export const BARREL_POS = { x: 998, y: WALK_Y };
export const SCOPE_POS = { x: 1152, y: WALK_Y };
export const DOOR_POS = { x: 222, y: WALK_Y };
export const PLAYER_START = 640;

function skyGradient(ctx, dawn) {
  const g = ctx.createLinearGradient(0, 0, 0, SEA_TOP + 40);
  if (dawn) {
    g.addColorStop(0, '#2c2a55');
    g.addColorStop(0.45, '#7a4a6e');
    g.addColorStop(0.8, '#e08a5a');
    g.addColorStop(1, '#f7c873');
  } else {
    g.addColorStop(0, '#171233');
    g.addColorStop(0.45, '#33244f');
    g.addColorStop(0.8, '#6e3a52');
    g.addColorStop(1, '#c96f4a');
  }
  return g;
}

/** The dusk (or dawn) sky: gradient, a few early stars, a low sun band. */
export function drawSky(ctx, t, dawn) {
  ctx.fillStyle = skyGradient(ctx, dawn);
  ctx.fillRect(0, 0, W, SEA_TOP + 40);
  // Early stars, fixed positions so the frame is deterministic.
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  const stars = [[90, 60], [210, 38], [430, 78], [560, 44], [700, 90], [900, 52], [1080, 84], [1210, 40], [330, 120], [760, 130]];
  for (const [x, y] of stars) {
    const tw = dawn ? 0.25 : 0.55 + 0.35 * Math.sin(t * 0.7 + x);
    ctx.globalAlpha = Math.max(0.15, tw);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The sun, just set (or just rising at dawn) behind the sea.
  const sunY = dawn ? 300 : 322;
  const sunR = dawn ? 34 : 26;
  const sg = ctx.createRadialGradient(1120, sunY, 4, 1120, sunY, 110);
  sg.addColorStop(0, dawn ? 'rgba(255,214,140,0.95)' : 'rgba(255,178,110,0.9)');
  sg.addColorStop(0.35, 'rgba(240,140,90,0.45)');
  sg.addColorStop(1, 'rgba(240,140,90,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(1000, sunY - 110, 240, 220);
  ctx.fillStyle = dawn ? '#ffe9b0' : '#ffb37a';
  ctx.beginPath();
  ctx.arc(1120, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
}

/** The dark sea: layered bands, wave strokes, and the ferry on the horizon. */
export function drawSea(ctx, t, dawn, lampLit, ferryX, ferryNear) {
  const g = ctx.createLinearGradient(0, SEA_TOP, 0, GROUND_TOP);
  if (dawn) {
    g.addColorStop(0, '#4a3a63');
    g.addColorStop(0.5, '#33415e');
    g.addColorStop(1, '#22304a');
  } else {
    g.addColorStop(0, '#241f45');
    g.addColorStop(0.5, '#1b2a4a');
    g.addColorStop(1, '#12203a');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, SEA_TOP, W, GROUND_TOP - SEA_TOP);
  // Wave strokes, drifting slowly with t.
  ctx.strokeStyle = 'rgba(180,200,235,0.20)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = SEA_TOP + 22 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin((x + t * 18 + row * 90) * 0.02) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The lamp's gold path across the water, once it burns.
  if (lampLit) {
    const pg = ctx.createLinearGradient(0, SEA_TOP, 0, GROUND_TOP);
    pg.addColorStop(0, 'rgba(255,190,90,0)');
    pg.addColorStop(1, 'rgba(255,190,90,0.35)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(190, SEA_TOP);
    ctx.lineTo(290, SEA_TOP);
    ctx.lineTo(430, GROUND_TOP);
    ctx.lineTo(60, GROUND_TOP);
    ctx.closePath();
    ctx.fill();
  }
  drawFerry(ctx, ferryX, dawn ? 372 : 388, ferryNear, t);
}

/** The small ferry on the horizon: hull, cabin, mast, and its blinking light. */
export function drawFerry(ctx, x, y, near, t) {
  const s = near ? 1.6 : 1; // nearer (and bigger) once she turns for the bay
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (near) ctx.rotate(-0.06); // turning toward the bay
  ctx.fillStyle = '#0d1226';
  ctx.beginPath(); // hull
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(24, 10);
  ctx.lineTo(-24, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e2d2'; // lit cabin
  ctx.fillRect(-20, -12, 40, 12);
  ctx.fillStyle = '#0d1226';
  ctx.fillRect(2, -22, 3, 10); // mast
  // Her signal light: three short, one long — the pilot's call.
  const cycle = ((t % 4) + 4) % 4;
  const on = (cycle < 0.4) || (cycle >= 0.8 && cycle < 1.2) || (cycle >= 1.6 && cycle < 2.0) || (cycle >= 2.4 && cycle < 3.6);
  if (on) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(3, -24, 4, 0, Math.PI * 2);
    ctx.fill();
    const fg = ctx.createRadialGradient(3, -24, 1, 3, -24, 16);
    fg.addColorStop(0, 'rgba(255,233,168,0.8)');
    fg.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(3, -24, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The cliff top: dark rock, a grass edge, a few stones. */
export function drawCliff(ctx) {
  const g = ctx.createLinearGradient(0, GROUND_TOP, 0, H);
  g.addColorStop(0, '#2e2438');
  g.addColorStop(0.25, '#241d2e');
  g.addColorStop(1, '#171221');
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_TOP, W, H - GROUND_TOP);
  ctx.strokeStyle = '#3d3350';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_TOP);
  ctx.lineTo(W, GROUND_TOP);
  ctx.stroke();
  // Grass tufts along the edge, fixed positions.
  ctx.strokeStyle = '#4a5a3a';
  ctx.lineWidth = 2;
  for (const [x, y] of [[60, 474], [420, 478], [660, 472], [880, 476], [1240, 474], [540, 480]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 10);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 5, y - 12);
    ctx.moveTo(x + 7, y);
    ctx.lineTo(x + 11, y - 9);
    ctx.stroke();
  }
  // Stones.
  ctx.fillStyle = '#332a44';
  for (const [x, y, r] of [[120, 540, 9], [760, 552, 7], [1090, 548, 8], [480, 556, 6]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The lighthouse: striped tower, lamp room, and the warm glow — the one focal point. */
export function drawLighthouse(ctx, t, lampLit) {
  const tx = 150; // tower left edge
  const tw = 130; // tower width
  // The glow first, behind everything, so the lamp room sits inside it.
  const glowR = lampLit ? 190 : 120;
  const pulse = lampLit ? 0.75 + 0.15 * Math.sin(t * 2) : 0.55 + 0.1 * Math.sin(t * 1.2);
  const gg = ctx.createRadialGradient(215, 108, 8, 215, 108, glowR);
  gg.addColorStop(0, `rgba(255,196,96,${pulse})`);
  gg.addColorStop(0.5, `rgba(255,170,70,${pulse * 0.35})`);
  gg.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(215 - glowR, 108 - glowR, glowR * 2, glowR * 2);
  // Tower: pale stone with warm dusk stripes.
  ctx.fillStyle = '#cfc4ae';
  ctx.beginPath();
  ctx.moveTo(tx + 12, 500);
  ctx.lineTo(tx + 22, 132);
  ctx.lineTo(tx + tw - 22, 132);
  ctx.lineTo(tx + tw - 12, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(tx + 17, 330);
  ctx.lineTo(tx + 20, 240);
  ctx.lineTo(tx + tw - 20, 240);
  ctx.lineTo(tx + tw - 17, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(tx + 14, 440);
  ctx.lineTo(tx + 16, 390);
  ctx.lineTo(tx + tw - 16, 390);
  ctx.lineTo(tx + tw - 14, 440);
  ctx.closePath();
  ctx.fill();
  // Gallery railing under the lamp room.
  ctx.fillStyle = '#2a2233';
  ctx.fillRect(tx - 6, 128, tw + 12, 10);
  for (let x = tx; x <= tx + tw; x += 14) ctx.fillRect(x, 116, 3, 12);
  // Lamp room: glass panes and the lamp inside.
  ctx.fillStyle = '#2a2233';
  ctx.fillRect(tx + 18, 76, tw - 36, 44);
  ctx.fillStyle = lampLit ? '#ffd97a' : '#3a3350';
  ctx.fillRect(tx + 24, 82, tw - 48, 32);
  ctx.strokeStyle = '#2a2233';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tx + tw / 2, 82);
  ctx.lineTo(tx + tw / 2, 114);
  ctx.stroke();
  // The lamp itself: a bright core when lit.
  if (lampLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(215, 98, 9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#6b5a44';
    ctx.beginPath();
    ctx.arc(215, 98, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Roof cap.
  ctx.fillStyle = '#2a2233';
  ctx.beginPath();
  ctx.moveTo(tx + 12, 78);
  ctx.lineTo(tx + tw / 2, 52);
  ctx.lineTo(tx + tw - 12, 78);
  ctx.closePath();
  ctx.fill();
  // Door at the tower's foot.
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.moveTo(tx + 46, 500);
  ctx.lineTo(tx + 48, 428);
  ctx.quadraticCurveTo(tx + 65, 414, tx + 82, 428);
  ctx.lineTo(tx + 84, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(tx + 76, 468, 3, 0, Math.PI * 2);
  ctx.fill();
  // The beam, sweeping the sea once the lamp burns.
  if (lampLit) {
    ctx.save();
    const ang = 0.12 + 0.1 * Math.sin(t * 0.5);
    ctx.translate(215, 98);
    ctx.rotate(ang);
    const bg = ctx.createLinearGradient(0, 0, 700, 0);
    bg.addColorStop(0, 'rgba(255,214,130,0.5)');
    bg.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(700, -70);
    ctx.lineTo(700, 70);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** Mara, the keeper: an old woman in a red shawl, readable by silhouette. */
export function drawMara(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 0.9) * 1.5;
  // Long dark dress.
  ctx.fillStyle = '#241d2e';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-12, -58);
  ctx.quadraticCurveTo(0, -66, 12, -58);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  // Grey bun and head.
  ctx.fillStyle = '#c9a184';
  ctx.beginPath();
  ctx.arc(0, -72, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc8c0';
  ctx.beginPath();
  ctx.arc(0, -82, 8, 0, Math.PI * 2);
  ctx.fill();
  // The red shawl — the one bright shape on her.
  ctx.fillStyle = '#a83232';
  ctx.beginPath();
  ctx.moveTo(-17, -58 + sway * 0.2);
  ctx.quadraticCurveTo(0, -74, 17, -58 + sway * 0.2);
  ctx.lineTo(12, -40);
  ctx.quadraticCurveTo(0, -48, -12, -40);
  ctx.closePath();
  ctx.fill();
  // A hand resting on her cane.
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -44);
  ctx.lineTo(20, 0);
  ctx.stroke();
  ctx.restore();
}

/** The player: a small traveller in a dark coat, walking with a bob. */
export function drawPlayer(ctx, x, y, walking, facing, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 3 : 0;
  // Legs.
  ctx.strokeStyle = '#1c1626';
  ctx.lineWidth = 5;
  const step = walking ? Math.sin(t * 9) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(-4 + step, 0);
  ctx.moveTo(0, -26);
  ctx.lineTo(4 - step, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = '#2e3a55';
  ctx.beginPath();
  ctx.moveTo(-11, -26 - bob);
  ctx.lineTo(-8, -52 - bob);
  ctx.quadraticCurveTo(0, -57 - bob, 8, -52 - bob);
  ctx.lineTo(11, -26 - bob);
  ctx.closePath();
  ctx.fill();
  // Scarf, a warm note against the coat.
  ctx.fillStyle = '#c98a3a';
  ctx.fillRect(-7, -52 - bob, 14, 5);
  // Head.
  ctx.fillStyle = '#d8b090';
  ctx.beginPath();
  ctx.arc(1, -62 - bob, 9, 0, Math.PI * 2);
  ctx.fill();
  // Hair.
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.arc(0, -65 - bob, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The oil barrel on the cliff's right side. */
export function drawBarrel(ctx, x, y, lidPried) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a3423';
  ctx.beginPath();
  ctx.moveTo(-26, -78);
  ctx.quadraticCurveTo(-34, -40, -28, 0);
  ctx.lineTo(28, 0);
  ctx.quadraticCurveTo(34, -40, 26, -78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a1d12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-31, -58);
  ctx.lineTo(31, -58);
  ctx.moveTo(-33, -26);
  ctx.lineTo(33, -26);
  ctx.stroke();
  // The lid: rusted shut, or lifted off and leaning beside it.
  if (lidPried) {
    ctx.fillStyle = '#6e4a2a';
    ctx.beginPath();
    ctx.ellipse(0, -78, 27, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1210'; // dark oil glinting inside
    ctx.beginPath();
    ctx.ellipse(0, -79, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a34';
    ctx.save();
    ctx.translate(44, -14);
    ctx.rotate(0.5);
    ctx.fillRect(-14, -3, 28, 6);
    ctx.restore();
  } else {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(0, -78, 28, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a28'; // the rusted latch
    ctx.fillRect(-4, -88, 9, 12);
  }
  ctx.restore();
}

/** The brass telescope on its tripod, far side of the cliff. */
export function drawTelescope(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Tripod legs.
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-18, 0);
  ctx.moveTo(0, -52);
  ctx.lineTo(18, 0);
  ctx.moveTo(0, -52);
  ctx.lineTo(0, 0);
  ctx.stroke();
  // Brass tube, tilted toward the sea.
  ctx.save();
  ctx.translate(0, -58);
  ctx.rotate(-0.32);
  const tg = ctx.createLinearGradient(0, -8, 0, 8);
  tg.addColorStop(0, '#d8b25a');
  tg.addColorStop(0.5, '#a8823a');
  tg.addColorStop(1, '#6e5220');
  ctx.fillStyle = tg;
  ctx.fillRect(-46, -8, 92, 16);
  ctx.fillStyle = '#5a4218';
  ctx.fillRect(-52, -10, 10, 20);
  ctx.fillStyle = '#2a2233';
  ctx.beginPath();
  ctx.arc(46, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fb8d8';
  ctx.beginPath();
  ctx.arc(46, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** The lamp room's inside: the great lamp, the matchbox, the shutter lever. */
export function drawLampInterior(ctx, story, t, leverFlash) {
  // Dark stone room.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a1426');
  g.addColorStop(1, '#241a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 560);
  // Round window showing the dusk sea.
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 150, 90, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#3a2a55';
  ctx.fillRect(550, 60, 180, 180);
  ctx.fillStyle = '#c96f4a';
  ctx.fillRect(550, 150, 180, 30);
  ctx.fillStyle = '#1b2a4a';
  ctx.fillRect(550, 180, 180, 60);
  ctx.restore();
  ctx.strokeStyle = '#4a3a5a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 150, 90, 0, Math.PI * 2);
  ctx.stroke();
  // The great lamp in the middle, on its brass housing.
  const lit = story.lampLit;
  if (lit) {
    const gg = ctx.createRadialGradient(640, 330, 10, 640, 330, 260);
    gg.addColorStop(0, `rgba(255,200,100,${0.7 + 0.1 * Math.sin(t * 2)})`);
    gg.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(380, 70, 520, 520);
  }
  ctx.fillStyle = '#6e5220';
  ctx.fillRect(600, 470, 80, 30); // housing base
  ctx.fillStyle = '#a8823a';
  ctx.fillRect(612, 380, 56, 92);
  ctx.fillStyle = lit ? '#ffe9a8' : '#4a3a4a';
  ctx.beginPath();
  ctx.arc(640, 330, 52, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath();
    ctx.arc(640, 330, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2a2233';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(640, 330, 52, 0, Math.PI * 2);
  ctx.stroke();
  // The damp-proof matchbox on the shelf, left.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(150, 420, 130, 14);
  ctx.fillStyle = story.matches ? '#3a2c1c' : '#8a5a34';
  ctx.fillRect(180, 372, 70, 48);
  ctx.fillStyle = '#d8b25a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 215, 400);
  // The shutter lever, right.
  const leverOn = leverFlash > 0;
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(1010, 380, 90, 120);
  ctx.strokeStyle = leverOn ? '#ffd97a' : '#a8823a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(1055, 470);
  ctx.lineTo(1055 + (leverOn ? 26 : -6), 400);
  ctx.stroke();
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(1055 + (leverOn ? 26 : -6), 400, 10, 0, Math.PI * 2);
  ctx.fill();
  // The stairs back down, left edge.
  ctx.fillStyle = '#2a2233';
  ctx.fillRect(40, 470, 60, 90);
  ctx.fillStyle = '#cfc4ae';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('▼ back outside', 44, 540);
}

/** The dawn ending: the ferry turning in, the sky warming, the bay opening. */
export function drawEnding(ctx, t) {
  drawSky(ctx, t, true);
  drawSea(ctx, t, true, true, 760, true);
  // The cliff again, quiet now.
  drawCliff(ctx);
  drawLighthouse(ctx, t, true);
  drawMara(ctx, MARA_POS.x, MARA_POS.y, t);
  // (The ferry, closer and turning in, is already painted by drawSea above.)
  // Ending words, in a wide panel.
  ctx.fillStyle = 'rgba(20,14,32,0.82)';
  ctx.fillRect(240, 96, 800, 150);
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  ctx.strokeRect(240, 96, 800, 150);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The ferry turns toward the bay.', 640, 150);
  ctx.fillStyle = '#f0e6d2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Dawn breaks over Marrow Bay. The light holds,', 640, 192);
  ctx.fillText('and Mara is going home to breakfast.', 640, 222);
}
