// The cursor: what it looks like over each kind of hotspot, and the small
// label that follows the mouse so the player always knows what a click will do.

/** The cursor shape for a hotspot verb: talk, look, take, use, enter, work.
 *  The canvas uses the plain pointer over anything clickable, and the label
 *  beside it carries the meaning — the shape alone never has to. */
export function cursorFor(hotspot) {
  if (!hotspot) return 'default';
  return 'pointer';
}

/** The words shown beside the cursor over a hotspot. */
export function cursorLabel(hotspot, selected) {
  if (!hotspot) return selected ? 'Use it here?' : '';
  if (selected) return `Use ${selected} — ${hotspot.verb}`;
  return hotspot.verb;
}

/**
 * Draw the cursor label near the mouse: a small dark pill with gold text.
 * The browser's own pointer stays visible; the label is the extra meaning.
 */
export function drawCursorLabel(ctx, x, y, hotspot, selected) {
  const label = cursorLabel(hotspot, selected);
  if (!label) return;
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const lx = Math.max(8, Math.min(1280 - w - 8, x + 16));
  const ly = Math.max(8, y - 34);
  ctx.fillStyle = 'rgba(16,12,28,0.9)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 24, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, ly + 13);
  ctx.restore();
}
