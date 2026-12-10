/** Meltdown's soundtrack, made in the browser with Web Audio: no files. A low pad walks a slow
 *  minor progression over the hum of the plant; a plucked note now and then, spaced by a delay,
 *  comes faster and brighter as the reactors near 21 (the tension, 0 to 1). A meltdown sends a
 *  rumble through it. Nothing sounds until a player turns it on: a browser allows sound only after a
 *  tap or a click, and the page never starts it by itself. */

/** A minor progression, a chord every bar: A minor, F, C, G, as notes in hertz. */
const CHORDS = [
  [110, 130.81, 164.81],
  [87.31, 110, 130.81],
  [130.81, 164.81, 196],
  [98, 123.47, 146.83],
];
/** A minor pentatonic, two octaves up from A3: the plucks. */
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
const BAR_S = 8;
const VOLUME = 0.16;

export interface Music {
  stop(): void;
  /** How close the table is to a meltdown, 0 to 1. */
  tension(t: number): void;
  /** A meltdown: a low rumble. */
  rumble(): void;
}

/** Starts the music. Call it from a tap or a click. */
export function startMusic(): Music | null {
  const Ctx = typeof window === 'undefined' ? undefined : window.AudioContext;
  if (!Ctx) return null;
  const ac = new Ctx();
  const master = ac.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(VOLUME, ac.currentTime + 2.5);
  master.connect(ac.destination);

  // The room: a feedback delay the plucks ring into.
  const delay = ac.createDelay(2);
  delay.delayTime.value = 0.42;
  const feedback = ac.createGain();
  feedback.gain.value = 0.38;
  const wet = ac.createGain();
  wet.gain.value = 0.5;
  delay.connect(feedback).connect(delay);
  delay.connect(wet).connect(master);

  // The hum: a low drone, slowly breathing.
  const hum = ac.createOscillator();
  hum.frequency.value = 55;
  const humGain = ac.createGain();
  humGain.gain.value = 0.28;
  const breath = ac.createOscillator();
  breath.frequency.value = 0.08;
  const breathDepth = ac.createGain();
  breathDepth.gain.value = 0.1;
  breath.connect(breathDepth).connect(humGain.gain);
  hum.connect(humGain).connect(master);

  // The pad: each chord's notes, two slightly detuned voices apiece, through one soft filter.
  const padFilter = ac.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.value = 520;
  padFilter.connect(master);
  const voices = [0, 1, 2].flatMap(() =>
    [-4, 4].map((cents) => {
      const o = ac.createOscillator();
      o.type = 'triangle';
      o.detune.value = cents;
      const g = ac.createGain();
      g.gain.value = 0.09;
      o.connect(g).connect(padFilter);
      return o;
    }),
  );
  const nodes = [hum, breath, ...voices];
  nodes.forEach((o) => o.start());

  let level = 0;
  let bar = 0;
  const chord = () => {
    const notes = CHORDS[bar % CHORDS.length] ?? CHORDS[0] ?? [];
    voices.forEach((o, i) => o.frequency.setTargetAtTime(notes[Math.floor(i / 2)] ?? 110, ac.currentTime, 0.6));
    bar += 1;
  };
  chord();
  const bars = window.setInterval(chord, BAR_S * 1000);

  const pluck = () => {
    const at = ac.currentTime;
    const o = ac.createOscillator();
    o.type = 'triangle';
    // Tension lifts the notes toward the top of the scale.
    const reach = Math.floor(SCALE.length * (0.45 + 0.55 * level));
    o.frequency.value = SCALE[Math.floor(Math.random() * reach)] ?? 440;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.12, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6);
    o.connect(g);
    g.connect(master);
    g.connect(delay);
    o.start(at);
    o.stop(at + 1.7);
    // Calm: a note every three or four seconds. Near 21: every second or so.
    timer = window.setTimeout(pluck, (3600 - 2600 * level) * (0.6 + Math.random() * 0.8));
  };
  let timer = window.setTimeout(pluck, 1800);

  return {
    stop() {
      window.clearInterval(bars);
      window.clearTimeout(timer);
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0, ac.currentTime, 0.3);
      window.setTimeout(() => void ac.close(), 1500);
    },
    tension(t) {
      level = Math.max(0, Math.min(1, t));
      padFilter.frequency.setTargetAtTime(520 + 1400 * level * level, ac.currentTime, 1.2);
    },
    rumble() {
      const at = ac.currentTime;
      const noise = ac.createBufferSource();
      const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.buffer = buf;
      const low = ac.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 140;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.9, at + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 1.8);
      noise.connect(low).connect(g).connect(master);
      noise.start(at);
      noise.stop(at + 2);
    },
  };
}
