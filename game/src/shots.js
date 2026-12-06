// The deterministic screenshot states behind ?shot=cover|play|puzzle|end.
// Each one drives the SAME state machine a player would, to a preset story
// state, with fixed times — no Date.now, no randomness — so the same shot
// always renders the same frame. Real renders of the real game, never
// separate scenes.

import { freshStory } from './puzzles.js';
import { OPENING_LINE, showDialogue } from './dialogue.js';
import { PLAYER_START } from './paintScene.js';

export const SHOT_NAMES = ['cover', 'play', 'puzzle', 'end'];

/** The fixed time each shot paints at, so glow and blink phases never vary. */
export const SHOT_TIME = { cover: 1.2, play: 1.2, puzzle: 1.2, end: 1.2 };

/**
 * Set `state` to the named shot (cover, play, puzzle, end; anything else is
 * cover) and return the scene to draw. The state object is the same shape
 * main.js builds for live play.
 */
export function stageShot(name, state) {
  state.story = freshStory();
  state.inventory = ['watch', 'note'];
  state.selected = null;
  state.noteOpen = false;
  state.telescopeOpen = false;
  state.signalOpen = false;
  state.dialogue = null;
  state.scene = 'exterior';
  state.player = { x: PLAYER_START, targetX: PLAYER_START, walking: false, facing: 1 };
  state.hover = null;
  state.mouse = { x: -1, y: -1 };
  state.leverFlashUntil = 0;

  if (name === 'play') {
    // The lid is pried; Mara answers with her specific line, and the oil
    // can — her gift — sits in the inventory.
    state.story.talked = true;
    state.story.lidPried = true;
    state.inventory = ['watch', 'note', 'oilcan'];
    state.player.x = 900;
    state.player.targetX = 900;
    showDialogue(state, 'Mara', "That's it — the hook! Just like Tomas used to do it. Fill the can, quick now.");
    return 'exterior';
  }
  if (name === 'puzzle') {
    // Inside the lamp room: the lamp burns, the note's clue is open beside
    // it, and the shutter lever waits for three short, one long. The player
    // stands by the lamp, oil can in hand, the job nearly done.
    state.story.talked = true;
    state.story.lidPried = true;
    state.story.canFilled = true;
    state.story.matches = true;
    state.story.lampOiled = true;
    state.story.lampLit = true;
    state.story.ferrySeen = true;
    state.inventory = ['watch', 'note', 'oilcan', 'matches'];
    state.scene = 'lamp';
    state.noteOpen = true;
    showDialogue(state, 'You', 'Three short, one long — the pilot\'s call. The shutter lever answers it.');
    return 'lamp';
  }
  if (name === 'end') {
    // Dawn: the ferry turning in, the lamp still burning, the ending told.
    state.story.talked = true;
    state.story.lidPried = true;
    state.story.canFilled = true;
    state.story.matches = true;
    state.story.lampOiled = true;
    state.story.lampLit = true;
    state.story.ferrySeen = true;
    state.story.signalDone = true;
    state.story.ending = true;
    state.inventory = ['watch', 'note', 'oilcan', 'matches'];
    state.scene = 'ending'; // the dawn scene, not the cliff at dusk
    return 'ending';
  }
  // Cover: the opening — Mara's first line, watch and note in the strip.
  showDialogue(state, 'Mara', OPENING_LINE);
  return 'exterior';
}
