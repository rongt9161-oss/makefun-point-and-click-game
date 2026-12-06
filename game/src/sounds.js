// Every sound in the game, synthesized with WebAudio — no audio files, no
// network. Silent until the first user gesture, as browsers require.

let ctx = null;
let humNodes = null;

/** Create the audio context on the first gesture; safe to call any time. */
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

/** A short tone: frequency, length in seconds, kind of wave, and volume. */
function tone(freq, dur, type, vol, when = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A click blip for any button or hotspot press. */
export function clickSound() {
  tone(660, 0.07, 'sine', 0.12);
}

/** A soft footstep tick while the player walks. */
export function stepSound() {
  tone(180, 0.05, 'triangle', 0.05);
}

/** The creak of the rusted barrel lid giving way. */
export function creakSound() {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(90, t0);
  osc.frequency.linearRampToValueAtTime(160, t0 + 0.35);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(0.06, t0 + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + 0.45);
}

/** The match striking and the lamp catching: a soft whoosh up. */
export function lampSound() {
  tone(220, 0.5, 'sine', 0.1);
  tone(330, 0.6, 'sine', 0.08, 0.12);
  tone(440, 0.7, 'sine', 0.06, 0.24);
}

/** A low ship's horn for the ferry turning home. */
export function hornSound() {
  tone(196, 1.2, 'sawtooth', 0.1);
  tone(147, 1.2, 'sawtooth', 0.08);
  tone(196, 1.0, 'sawtooth', 0.08, 0.5);
}

/** A small success chime: three notes up. */
export function chimeSound() {
  tone(523, 0.25, 'sine', 0.1);
  tone(659, 0.25, 'sine', 0.1, 0.12);
  tone(784, 0.4, 'sine', 0.1, 0.24);
}

/** A short flash beep for the shutter: short or long. The long flash holds
 *  its note three times as long, so the rhythm is heard as well as seen. */
export function flashSound(long) {
  tone(880, long ? 0.5 : 0.15, 'sine', 0.1);
}

/** Start the lamp's low hum once it burns; call again to stop it. */
export function setLampHum(on) {
  const ac = ensureAudio();
  if (!ac) return;
  if (on && !humNodes) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(55, ac.currentTime);
    gain.gain.setValueAtTime(0.035, ac.currentTime);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    humNodes = { osc, gain };
  } else if (!on && humNodes) {
    humNodes.osc.stop();
    humNodes = null;
  }
}
