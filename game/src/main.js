// The Last Light of Marrow Bay — boot, game loop, input, and the wiring
// between the scene painter, the hotspots, the dialogue, the inventory and
// the story. One canvas, 1280x720, vanilla JS, no network, no libraries.

import { freshStory, maraLine, maraFirstTalk, useOn, leverFlash, NOTE_TEXT, PILOT_SIGNAL, nextHint } from './puzzles.js';
import {
  W, H, WALK_Y, MARA_POS, BARREL_POS, SCOPE_POS, DOOR_POS, PLAYER_START,
  drawSky, drawSea, drawCliff, drawLighthouse, drawMara, drawPlayer,
  drawBarrel, drawTelescope, drawLampInterior, drawEnding,
} from './paintScene.js';
import { hotspotsFor, hotspotAt, drawHotspotHover, drawHotspotLabels } from './hotspots.js';
import { showDialogue, showDialogueLines, advanceDialogue, closeDialogue, drawDialogue, OPENING_LINE } from './dialogue.js';
import { inventorySlots, itemAt, addItem, toggleSelect, drawInventory } from './inventory.js';
import { cursorFor, drawCursorLabel } from './cursor.js';
import { ensureAudio, clickSound, stepSound, creakSound, lampSound, hornSound, chimeSound, flashSound, setLampHum } from './sounds.js';
import { stageShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

/** The whole game state, in one place. */
export function freshState() {
  return {
    scene: 'exterior', // 'exterior' | 'lamp' | 'ending'
    story: freshStory(),
    inventory: ['watch', 'note'],
    selected: null,
    dialogue: null,
    noteOpen: false,
    telescopeOpen: false,
    signalOpen: false,
    player: { x: PLAYER_START, targetX: PLAYER_START, walking: false, facing: 1 },
    hover: null,
    focusIndex: -1,
    mouse: { x: -1, y: -1 },
    pending: null, // a hotspot waiting for the player to walk to it
    time: 0,
    stepTimer: 0,
    leverFlashUntil: 0,
    leverFlashKind: 'S',
    titleUntil: 6, // the small title pill fades after six seconds of play
    shot: null,
  };
}

const state = freshState();
window.__marrow = state; // for play-testing from the console

/** Announce a line to screen readers. */
function announce(text) {
  statusEl.textContent = text;
}

/** The ferry's position on the horizon: far out, nearer once she turns in. */
function ferryX() {
  return state.story.ending ? 700 : 820;
}

// ---------------------------------------------------------------- input

/** Convert a pointer event to canvas coordinates (the canvas is letterboxed by CSS). */
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top) * (H / r.height),
  };
}

/** Walk to `x`, then run `fn` on arrival. Walking and using answer at once. */
function walkThen(x, fn) {
  state.player.targetX = Math.max(60, Math.min(1220, x));
  state.pending = fn;
}

canvas.addEventListener('pointermove', (e) => {
  const p = toCanvas(e);
  state.mouse = p;
  state.hover = hotspotAt(state.scene, p.x, p.y);
  canvas.style.cursor = cursorFor(state.hover);
});

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  clickSound();
  const p = toCanvas(e);
  handleClick(p.x, p.y);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.signalOpen) { state.signalOpen = false; return; }
    if (state.noteOpen) { state.noteOpen = false; return; }
    if (state.telescopeOpen) { state.telescopeOpen = false; return; }
    if (state.dialogue) { closeDialogue(state); return; }
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    const list = hotspotsFor(state.scene);
    state.focusIndex = (state.focusIndex + 1) % list.length;
    state.hover = list[state.focusIndex];
    return;
  }
  if (e.key === 'Enter' && state.focusIndex >= 0) {
    const list = hotspotsFor(state.scene);
    const h = list[state.focusIndex];
    if (h) activateHotspot(h);
  }
});

/** A click on the canvas: overlays first, then inventory, then the world. */
function handleClick(x, y) {
  // The signal panel's buttons.
  if (state.signalOpen) {
    const btn = signalButtonAt(x, y);
    if (btn) { pressSignal(btn); return; }
    if (y < 200 || y > 520) { state.signalOpen = false; return; }
    return;
  }
  // The note, open: any click closes it.
  if (state.noteOpen) { state.noteOpen = false; return; }
  // The telescope view: any click closes it.
  if (state.telescopeOpen) { state.telescopeOpen = false; return; }
  // The ending: any click starts the story over.
  if (state.scene === 'ending') {
    restart();
    return;
  }
  // Inventory slots: select an item (or read the note).
  const item = itemAt(state, x, y);
  if (item) {
    if (item === 'note') {
      state.noteOpen = true;
      clickSound();
      return;
    }
    toggleSelect(state, item);
    return;
  }
  // A dialogue line showing: click advances it (or closes the box).
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  // Otherwise: a hotspot, or empty ground to walk to.
  const hotspot = hotspotAt(state.scene, x, y);
  if (hotspot) {
    activateHotspot(hotspot);
    return;
  }
  if (y > 470 && y < 560) walkThen(x, null);
}

/** Walk to a hotspot, then resolve what it does. The lamp room is small, so
 *  the walk there is a step over — the same rule, just a shorter distance. */
function activateHotspot(h) {
  walkThen(h.walkTo, () => resolveHotspot(h.id));
}

// ---------------------------------------------------------------- the story, resolved

/** What a hotspot does once the player reaches it. */
function resolveHotspot(id) {
  const s = state.story;
  const item = state.selected;
  state.selected = null;
  switch (id) {
    case 'mara': {
      if (item) {
        const r = useOn(s, item, 'mara');
        showDialogue(state, 'Mara', r.line);
        break;
      }
      if (!s.talked) {
        const line = maraFirstTalk(s);
        addItem(state, 'oilcan');
        showDialogueLines(state, 'Mara', [line, "The ferry's out there, blinking for us. Light the lamp, love — before the dark swallows her."]);
        chimeSound();
      } else {
        showDialogue(state, 'Mara', maraLine(s));
      }
      break;
    }
    case 'barrel': {
      const before = s.lidPried;
      const r = useOn(s, item, 'barrel');
      if (s.lidPried && !before) creakSound();
      if (s.canFilled && item === 'oilcan') chimeSound();
      showDialogue(state, 'You', r.line);
      break;
    }
    case 'door': {
      if (item) {
        showDialogue(state, 'You', useOn(s, item, 'door').line);
        break;
      }
      state.scene = 'lamp';
      state.player.x = 90;
      state.player.targetX = 90;
      state.pending = null;
      showDialogue(state, '', 'The lamp room smells of oil and old rain. The great lamp waits in the dark.');
      break;
    }
    case 'telescope': {
      if (item) {
        showDialogue(state, 'You', useOn(s, item, 'telescope').line);
        break;
      }
      state.telescopeOpen = true;
      if (!s.ferrySeen) {
        s.ferrySeen = true;
        showDialogue(state, 'You', 'Three short, one long — the ferry is blinking at us. Three short, one long…');
      }
      break;
    }
    case 'stairs': {
      state.scene = 'exterior';
      state.player.x = DOOR_POS.x + 64;
      state.player.targetX = DOOR_POS.x + 64;
      state.pending = null;
      break;
    }
    case 'matchbox': {
      const r = useOn(s, item, 'matchbox');
      if (s.matches && !state.inventory.includes('matches')) {
        addItem(state, 'matches');
        chimeSound();
      }
      showDialogue(state, 'You', r.line);
      break;
    }
    case 'lamp': {
      const wasLit = s.lampLit;
      const r = useOn(s, item, 'lamp');
      if (s.lampLit && !wasLit) {
        lampSound();
        setLampHum(true);
        chimeSound();
      }
      showDialogue(state, 'You', r.line);
      break;
    }
    case 'lever': {
      if (!s.lampLit) {
        showDialogue(state, 'You', useOn(s, item, 'lever').line);
        break;
      }
      state.signalOpen = true;
      break;
    }
    default:
      break;
  }
  announce(state.dialogue ? state.dialogue.text : '');
}

// ---------------------------------------------------------------- the signal panel

/** The Short / Long buttons of the shutter panel, in canvas coordinates. */
function signalButtons() {
  return [
    { kind: 'S', label: 'SHORT flash', rect: { x: 440, y: 400, w: 170, h: 56 } },
    { kind: 'L', label: 'LONG flash', rect: { x: 670, y: 400, w: 170, h: 56 } },
  ];
}

function signalButtonAt(x, y) {
  for (const b of signalButtons()) {
    const r = b.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return b.kind;
  }
  return null;
}

/** Press the shutter: one flash, short or long, in the pilot's rhythm. */
function pressSignal(kind) {
  const s = state.story;
  flashSound(kind === 'L');
  state.leverFlashKind = kind;
  state.leverFlashUntil = state.time + (kind === 'L' ? 0.9 : 0.35);
  const r = leverFlash(s, kind);
  if (r.line) showDialogue(state, r.done ? 'Mara' : 'You', r.line);
  if (r.done) {
    state.signalOpen = false;
    hornSound();
    chimeSound();
    setTimeout(() => {
      state.scene = 'ending';
      state.dialogue = null;
    }, 1800);
  }
}

// ---------------------------------------------------------------- restart

function restart() {
  const keep = state.shot;
  Object.assign(state, freshState());
  state.shot = keep;
  showDialogue(state, 'Mara', OPENING_LINE);
}

// ---------------------------------------------------------------- painting

/** The small title pill, shown at the start over the scene — never hiding it. */
function drawTitle(ctx) {
  if (state.scene === 'ending') return;
  if (state.time > state.titleUntil && !state.shot) return;
  ctx.save();
  ctx.fillStyle = 'rgba(14,10,26,0.72)';
  ctx.beginPath();
  ctx.roundRect(390, 18, 500, 58, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(216,178,90,0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Light of Marrow Bay', 640, 44);
  ctx.fillStyle = 'rgba(240,230,210,0.8)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('a point-and-click tale — relight the lamp before the ferry is lost', 640, 66);
  ctx.restore();
}

/** The note, opened from the inventory: Tomas's words, plain to read.
 *  It sits to the left, so the lamp and the shutter lever stay visible
 *  beside it — the clue and the machine it explains, in one frame. */
function drawNote(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,20,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#efe6c8';
  ctx.beginPath();
  ctx.roundRect(36, 130, 470, 370, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'left';
  let y = 186;
  for (const line of NOTE_TEXT) {
    ctx.fillText(line, 66, y);
    y += 38;
  }
  ctx.fillStyle = 'rgba(58,42,26,0.6)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('— click anywhere to put it away —', 66, 470);
  ctx.restore();
}

/** The telescope view: the sea through brass, the ferry blinking its call. */
function drawTelescopeView(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,16,0.92)';
  ctx.fillRect(0, 0, W, H);
  ctx.beginPath();
  ctx.arc(640, 330, 240, 0, Math.PI * 2);
  ctx.clip();
  drawSky(ctx, t, false);
  drawSea(ctx, t, false, state.story.lampLit, 820, false);
  ctx.restore();
  ctx.strokeStyle = '#a8823a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 330, 240, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Three short, one long — the pilot\'s call.', 640, 620);
  ctx.fillStyle = 'rgba(240,230,210,0.75)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('click anywhere to lower the telescope', 640, 648);
  ctx.restore();
}

/** The shutter panel: work the lever, three short, one long. */
function drawSignalPanel(ctx) {
  const s = state.story;
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,20,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(20,14,32,0.95)';
  ctx.beginPath();
  ctx.roundRect(340, 200, 600, 320, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The shutter lever', 640, 250);
  ctx.fillStyle = '#f0e6d2';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Answer the ferry: three short, one long.', 640, 288);
  // The rhythm so far: four slots, filled as the player flashes.
  for (let i = 0; i < PILOT_SIGNAL.length; i += 1) {
    const done = s.leverPattern[i];
    const x = 520 + i * 80;
    ctx.fillStyle = done ? '#ffd97a' : 'rgba(240,230,210,0.25)';
    ctx.beginPath();
    if (PILOT_SIGNAL[i] === 'L') ctx.roundRect(x, 320, 56, 26, 6);
    else ctx.arc(x + 28, 333, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = done ? '#2a2233' : '#f0e6d2';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(PILOT_SIGNAL[i], x + 28, 338);
  }
  for (const b of signalButtons()) {
    const r = b.rect;
    ctx.fillStyle = '#3a2f4a';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(b.label, r.x + r.w / 2, r.y + 35);
  }
  ctx.fillStyle = 'rgba(240,230,210,0.7)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('click outside the panel to step back', 640, 492);
  ctx.restore();
}

function paint(t) {
  ctx.clearRect(0, 0, W, H);
  const s = state.story;
  const leverOn = state.leverFlashUntil > t;
  if (state.scene === 'ending') {
    drawEnding(ctx, t);
    return; // the dawn frame stands alone — no strip, no labels
  }
  if (state.scene === 'lamp') {
    drawLampInterior(ctx, s, t, leverOn ? 1 : 0);
    drawPlayer(ctx, state.player.x, 540, state.player.walking, state.player.facing, t);
    drawHotspotLabels(ctx, 'lamp', t);
  } else {
    drawSky(ctx, t, false);
    drawSea(ctx, t, false, s.lampLit, ferryX(), s.ending);
    drawCliff(ctx);
    drawLighthouse(ctx, t, s.lampLit);
    drawBarrel(ctx, BARREL_POS.x, BARREL_POS.y, s.lidPried);
    drawTelescope(ctx, SCOPE_POS.x, SCOPE_POS.y);
    drawMara(ctx, MARA_POS.x, MARA_POS.y, t);
    drawPlayer(ctx, state.player.x, WALK_Y, state.player.walking, state.player.facing, t);
    drawHotspotLabels(ctx, 'exterior', t);
  }
  if (state.hover && !state.dialogue) drawHotspotHover(ctx, state.hover, t);
  drawTitle(ctx);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.noteOpen) drawNote(ctx);
  if (state.telescopeOpen) drawTelescopeView(ctx, t);
  if (state.signalOpen) drawSignalPanel(ctx);
  drawCursorLabel(ctx, state.mouse.x, state.mouse.y, state.hover, state.selected ? ITEMS_NAME(state.selected) : null);
}

/** The short name shown after "Use …" beside the cursor. */
function ITEMS_NAME(id) {
  return { watch: 'the watch', note: 'the note', oilcan: 'the oil can', matches: 'the matches' }[id] || id;
}

// ---------------------------------------------------------------- the loop

let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  state.time += dt;
  // Walk toward the target; resolve the pending action on arrival.
  const p = state.player;
  if (p.x !== p.targetX) {
    const speed = 260;
    const dir = Math.sign(p.targetX - p.x);
    p.facing = dir;
    p.walking = true;
    const step = speed * dt;
    if (Math.abs(p.targetX - p.x) <= step) {
      p.x = p.targetX;
      p.walking = false;
      const pending = state.pending;
      state.pending = null;
      if (pending) pending();
    } else {
      p.x += dir * step;
    }
    state.stepTimer += dt;
    if (state.stepTimer > 0.28) {
      state.stepTimer = 0;
      stepSound();
    }
  } else {
    p.walking = false;
  }
  paint(state.time);
  if (!state.shot) requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- start

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  state.shot = shot;
  stageShot(shot, state);
  const t = SHOT_TIME[shot] ?? 1.2;
  state.time = t;
  paint(t);
  window.__shotReady = true;
} else {
  showDialogue(state, 'Mara', OPENING_LINE);
  requestAnimationFrame(frame);
}
