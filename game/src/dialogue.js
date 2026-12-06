// The dialogue box: what is said, who says it, and how it looks on screen.
// The box sits at the bottom of the canvas, above the inventory strip, and
// wraps its text so two short lines are the most it ever holds.

export const DIALOGUE_Y = 565;
export const DIALOGUE_H = 90;

/**
 * Show a line in the dialogue box. `speaker` is 'Mara', 'You', or '' for
 * narration. `queue` holds follow-on lines; clicking or pressing a key
 * advances through them.
 */
export function showDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, queue: [] };
}

/** Show several lines in order, one click per line. */
export function showDialogueLines(state, speaker, lines) {
  const [first, ...rest] = lines;
  state.dialogue = { speaker, text: first, queue: rest };
}

/** Advance the dialogue queue; returns true when a line was shown, false when the box closed. */
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  const next = state.dialogue.queue.shift();
  if (next === undefined) {
    state.dialogue = null;
    return false;
  }
  state.dialogue.text = next;
  return true;
}

/** Close the dialogue box outright (Esc). */
export function closeDialogue(state) {
  state.dialogue = null;
}

/** Wrap `text` to lines that fit `maxWidth`, at most `maxLines` lines. */
export function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) {
        line = '';
        break;
      }
    } else {
      line = test;
    }
  }
  if (line !== '' && lines.length < maxLines) lines.push(line);
  return lines;
}

/** Draw the dialogue box and the current line, if one is showing. */
export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  ctx.save();
  ctx.fillStyle = 'rgba(14,10,26,0.88)';
  ctx.fillRect(60, DIALOGUE_Y, 1160, DIALOGUE_H);
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, DIALOGUE_Y, 1160, DIALOGUE_H);
  // A small gold bar at the box's left edge, Mara's colour.
  ctx.fillStyle = '#a83232';
  ctx.fillRect(60, DIALOGUE_Y, 8, DIALOGUE_H);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  let y = DIALOGUE_Y + 34;
  if (d.speaker) {
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(d.speaker, 88, y);
    y += 30;
  } else {
    y += 8;
  }
  ctx.fillStyle = '#f0e6d2';
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, d.text, 1100, 2);
  for (const line of lines) {
    ctx.fillText(line, 88, y);
    y += 28;
  }
  // A quiet "click to continue" mark when more lines wait — and a hint that
  // Esc closes the box, so keyboard players are never stuck.
  if (d.queue.length > 0) {
    ctx.fillStyle = '#ffd97a';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click ▸', 1200, DIALOGUE_Y + DIALOGUE_H - 12);
  } else {
    ctx.fillStyle = 'rgba(240,230,210,0.55)';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Esc to close', 1200, DIALOGUE_Y + DIALOGUE_H - 12);
  }
  ctx.restore();
}

/** The opening line the cover shows: Mara's trouble, in her own words. */
export const OPENING_LINE = "The lamp's been dark an hour. The ferry's out there — and I can't climb the stairs anymore.";
