// The inventory strip along the bottom of the canvas: big, readable objects
// the player can pick up, select, and use on the world. Selecting an item and
// then clicking a hotspot uses the item there.

export const INVENTORY_Y = 660;
export const INVENTORY_H = 60;
export const SLOT_SIZE = 52;

/** The items, in the order they join the strip. */
export const ITEMS = {
  watch: { name: 'Pocket watch', hint: "Tomas's watch — a small hook on its chain." },
  note: { name: "Tomas's note", hint: 'A folded note, soft at the creases.' },
  oilcan: { name: 'Oil can', hint: 'Heavy when full, light when empty.' },
  matches: { name: 'Matches', hint: 'Dry matches, from the damp-proof box.' },
};

/** The strip's slot rectangles, laid out from the left. */
export function inventorySlots(state) {
  return state.inventory.map((id, i) => ({
    id,
    rect: { x: 24 + i * 170, y: INVENTORY_Y + 4, w: 160, h: SLOT_SIZE },
  }));
}

/** The inventory item at canvas point (x, y), or null. */
export function itemAt(state, x, y) {
  for (const slot of inventorySlots(state)) {
    const r = slot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return slot.id;
  }
  return null;
}

/** Give the player an item, if they do not already carry it. */
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** Take an item away (used up, or handed over). */
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

/** Select an item (or deselect it by clicking it again). */
export function toggleSelect(state, id) {
  state.selected = state.selected === id ? null : id;
}

/** Draw one item's picture inside its slot: all drawn, no image files. */
export function drawItemIcon(ctx, id, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'watch') {
    // A brass pocket watch, face and chain hook.
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5ecd2';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2233';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -8);
    ctx.moveTo(0, 0);
    ctx.lineTo(7, 3);
    ctx.stroke();
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -12);
    ctx.quadraticCurveTo(24, -20, 22, -8);
    ctx.stroke();
    ctx.fillStyle = '#a8823a';
    ctx.beginPath();
    ctx.arc(22, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'note') {
    // A folded note, cream paper with three writing lines.
    ctx.fillStyle = '#efe6c8';
    ctx.save();
    ctx.rotate(-0.08);
    ctx.fillRect(-14, -18, 28, 36);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-14, -18, 28, 36);
    ctx.strokeStyle = '#5a4a3a';
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(10, -8);
    ctx.moveTo(-10, -1);
    ctx.lineTo(10, -1);
    ctx.moveTo(-10, 6);
    ctx.lineTo(4, 6);
    ctx.stroke();
    ctx.restore();
  } else if (id === 'oilcan') {
    // A dark oil can with a spout; a gold glint when full.
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath();
    ctx.roundRect(-13, -8, 26, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#55555f';
    ctx.fillRect(-13, -8, 26, 6);
    ctx.strokeStyle = '#6e6e78';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(20, -16);
    ctx.stroke();
    if (filled) {
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath();
      ctx.arc(20, -16, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.arc(-4, -12, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    // A small matchbox, half open, with two matches.
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(-15, -10, 30, 20);
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(-15, -10, 30, 6);
    ctx.strokeStyle = '#efe6c8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(-2, -14);
    ctx.moveTo(4, 10);
    ctx.lineTo(8, -14);
    ctx.stroke();
    ctx.fillStyle = '#a83232';
    ctx.beginPath();
    ctx.arc(-2, -15, 3, 0, Math.PI * 2);
    ctx.arc(8, -15, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the whole inventory strip: label, slots, icons, names, selection ring. */
export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,9,22,0.94)';
  ctx.fillRect(0, INVENTORY_Y, 1280, INVENTORY_H);
  ctx.strokeStyle = '#3a2f4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y);
  ctx.lineTo(1280, INVENTORY_Y);
  ctx.stroke();
  for (const slot of inventorySlots(state)) {
    const r = slot.rect;
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? 'rgba(216,178,90,0.25)' : 'rgba(40,32,58,0.9)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97a' : '#5a4a6e';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    const filled = slot.id === 'oilcan' ? state.story.canFilled : false;
    drawItemIcon(ctx, slot.id, r.x + 30, r.y + r.h / 2, filled);
    // Name only, centred in the slot: the hint line clipped at slot width,
    // so the name carries the slot and the hint lives in the tooltip line.
    ctx.fillStyle = selected ? '#ffd97a' : '#f0e6d2';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(ITEMS[slot.id].name, r.x + 56, r.y + r.h / 2);
    if (slot.id === 'oilcan') {
      ctx.fillStyle = 'rgba(240,230,210,0.65)';
      ctx.font = '12px Georgia, serif';
      ctx.fillText(state.story.canFilled ? 'Full of oil' : 'Empty', r.x + 56, r.y + r.h / 2 + 15);
    }
  }
  // The hint for what to do next, at the strip's right end.
  ctx.fillStyle = 'rgba(240,230,210,0.7)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.selected ? 'Click a place to use it' : 'Click an item, then a place', 1260, INVENTORY_Y + INVENTORY_H / 2);
  ctx.restore();
}
