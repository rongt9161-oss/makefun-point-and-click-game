// The story state of The Last Light of Marrow Bay: one small chain of puzzles,
// each solved from what Mara and the note tell you, never by trying everything
// on everything. Mara remembers what you did — her lines change with the flags.

export const FLAG = {
  TALKED: 'talked',        // Mara has handed over the oil can
  LID_PRIED: 'lidPried',   // the rusted barrel lid is off
  CAN_FILLED: 'canFilled', // the oil can is full
  MATCHES: 'matches',      // matches taken from the damp-proof box
  LAMP_OILED: 'lampOiled', // oil poured into the lamp
  LAMP_LIT: 'lampLit',     // the lamp burns again
  FERRY_SEEN: 'ferrySeen', // the ferry's blink read through the telescope
  SIGNAL_DONE: 'signalDone', // three short, one long answered
  ENDING: 'ending',        // the ferry is turning; dawn is coming
};

/** A fresh story: nothing solved, Mara waiting by the door. */
export function freshStory() {
  return {
    talked: false,
    lidPried: false,
    canFilled: false,
    matches: false,
    lampOiled: false,
    lampLit: false,
    ferrySeen: false,
    signalDone: false,
    ending: false,
    // The shutter-lever rhythm so far: entries of 'S' (short) and 'L' (long).
    leverPattern: [],
    // How many flashes the player has already sent in the current attempt.
    leverFlashes: 0,
  };
}

/** The pilot signal the ferry blinks and the lamp must answer: three short, one long. */
export const PILOT_SIGNAL = ['S', 'S', 'S', 'L'];

/**
 * What Mara says when you talk to her. She remembers: every line below is a
 * different stage of the same conversation, never a repeat.
 */
export function maraLine(story) {
  if (story.ending) return "Look — she's turning! Tomas would have loved to see this.";
  if (story.signalDone) return "The ferry saw us. Hold the light steady now, just a little longer.";
  if (story.lampLit) return "The lamp burns! Now answer her — three short, one long, the way Tomas taught me.";
  if (story.lampOiled) return "Oil's in. Strike a match, love. The lamp room keeps them dry for a reason.";
  if (story.matches) return "Matches in hand. Oil in the lamp, then light. The ferry is waiting on us.";
  if (story.canFilled) return "Full can, good. Carry it up the stairs — mind the third step, it creaks.";
  if (story.lidPried) return "That's it — the hook! Just like Tomas used to do it. Fill the can, quick now.";
  if (story.talked) return "The lid's rusted on its latch. Your watch-chain hook — Tomas pried it with that very hook, years ago.";
  return "The lamp's been dark an hour. The ferry's out there — and I can't climb the stairs anymore.";
}

/** Mara's first greeting, which also hands over the oil can. */
export function maraFirstTalk(story) {
  story.talked = true;
  return "Take the oil can. The barrel lid's stuck on a rusted latch — but look at your watch chain, love. That little hook? Tomas pried the lid with it a hundred times.";
}

/** The folded note from Mara's late husband, readable from the inventory. */
export const NOTE_TEXT = [
  "My dear Mara —",
  "If the lamp ever fails, the ferry will blink",
  "THREE SHORT, ONE LONG — the pilot's call.",
  "Answer her the same way with the shutter.",
  "She'll know the bay is open. — Tomas",
];

/**
 * What happens when the selected item (or bare hands) is used on a hotspot.
 * Returns { line } to say, plus the flags it changed. Every wrong pairing gets
 * a story answer, never a bare "that doesn't work".
 */
export function useOn(story, item, hotspot) {
  const say = (line) => ({ line });
  switch (hotspot) {
    case 'barrel': {
      if (!story.talked) return say("The barrel is old and heavy. Mara would know what's in it — ask her first.");
      if (!story.lidPried) {
        if (item === 'watch') {
          story.lidPried = true;
          return say("The little hook catches the latch — rust gives way with a squeak. The lid lifts. Oil, dark and good, glints inside.");
        }
        if (item === 'oilcan') return say("You can't fill a can through a lid that won't open. Something thin and strong could pry it.");
        return say("The lid won't budge. Rusted solid on its latch. Something thin and strong could pry it — if only you had a hook.");
      }
      if (!story.canFilled) {
        if (item === 'oilcan') {
          story.canFilled = true;
          return say("The can fills, slow and dark. Enough oil to wake the lamp.");
        }
        return say("The lid is off. Dip the oil can in and fill it — the lamp won't drink from your hands.");
      }
      return say("The barrel is nearly empty now. What oil there was is in your can.");
    }
    case 'door': {
      if (item === 'watch') return say("The watch ticks. The door is unlocked — the stairs are the problem, not the lock.");
      if (item === 'oilcan' && !story.canFilled) return say("An empty can won't light anything. Fill it at the barrel first.");
      return say("The lamp-room door stands open. The stairs wind up into the dark.");
    }
    case 'telescope': {
      if (item === 'oilcan') return say("Oil won't help you see further. The brass is already polished bright.");
      if (item === 'watch') return say("You check the time against the ferry's lights. An hour dark. No more guessing — look.");
      return say("You press your eye to the cold brass. Out on the water, the ferry blinks.");
    }
    case 'mara': {
      if (item === 'watch') return say("Mara turns the watch over in her hands. \"Tomas's hook,\" she whispers. \"He pried the barrel lid with this very hook.\"");
      if (item === 'note') return say("Mara reads her own note and smiles, sad and proud at once. \"He always planned for the dark.\"");
      if (item === 'oilcan') return say("Mara pats the can. \"Good. Now fill it, and carry it up.\"");
      return say(maraLine(story));
    }
    case 'lamp': {
      if (item === 'oilcan' && story.canFilled && !story.lampOiled) {
        story.lampOiled = true;
        return say("You pour the oil in, slow and steady. The wick drinks it up.");
      }
      if (item === 'oilcan' && !story.canFilled) return say("The can is empty. Fill it at the barrel first.");
      if (item === 'watch') return say("The watch ticks. The lamp doesn't care about the time — it cares about oil.");
      if (item === 'matches' && story.lampOiled && !story.lampLit) {
        story.lampLit = true;
        return say("The match catches. The lamp flares — warm gold spills across the bay.");
      }
      if (item === 'matches' && !story.lampOiled) return say("A match alone won't light an empty lamp. Oil first, then fire.");
      if (story.lampLit) return say("The lamp burns bright and steady. Now the shutter — answer the ferry.");
      return say("The great lamp sits cold in its brass housing. It needs oil, and then a flame.");
    }
    case 'matchbox': {
      if (story.matches) return say("The damp-proof box is empty now. It did its job.");
      story.matches = true;
      return say("Inside the damp-proof box: matches, dry as the day Tomas packed them.");
    }
    case 'lever': {
      if (!story.lampLit) return say("The shutter lever is stiff. No light behind it yet — light the lamp first.");
      return say("The shutter is ready. Work it: three short, one long.");
    }
    default:
      return say("Nothing here answers to that.");
  }
}

/** Feed one shutter flash ('S' short or 'L' long) into the signal attempt. */
export function leverFlash(story, kind) {
  story.leverPattern.push(kind);
  story.leverFlashes += 1;
  const expected = PILOT_SIGNAL[story.leverPattern.length - 1];
  if (kind !== expected) {
    story.leverPattern = [];
    return { ok: false, done: false, line: "The rhythm breaks — the ferry's light falters. Again, from the start: three short, one long." };
  }
  if (story.leverPattern.length === PILOT_SIGNAL.length) {
    story.signalDone = true;
    story.ending = true;
    return { ok: true, done: true, line: "Three short, one long — and out on the water, the ferry turns toward the bay!" };
  }
  return { ok: true, done: false, line: null };
}

/** How many of the story's steps are done, for the ending screen's quiet tally. */
export function storyProgress(story) {
  const steps = [story.talked, story.lidPried, story.canFilled, story.matches, story.lampOiled, story.lampLit, story.signalDone];
  return { done: steps.filter(Boolean).length, total: steps.length };
}

/** The one-line hint the game shows when the player is stuck, based on the next step. */
export function nextHint(story) {
  if (!story.talked) return "Talk to Mara by the lamp-room door.";
  if (!story.lidPried) return "The barrel lid is stuck. Look at your pocket watch.";
  if (!story.canFilled) return "Fill the oil can from the open barrel.";
  if (!story.matches) return "The lamp room keeps matches in a damp-proof box.";
  if (!story.lampOiled) return "Pour the oil into the lamp.";
  if (!story.lampLit) return "Light the oiled lamp with a match.";
  if (!story.ferrySeen) return "Look through the telescope — the ferry is signalling.";
  if (!story.signalDone) return "Answer with the shutter: three short, one long.";
  return "The ferry is coming home.";
}
