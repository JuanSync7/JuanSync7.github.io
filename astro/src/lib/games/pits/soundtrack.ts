/** The table's music: a calm piece while cards are played, an uneasy one with the plant's alarm while
 *  a meltdown is in flight, and one blow as it lands. The three files are rendered by
 *  scripts/games/music/render.py from CC0 recordings (public/audio/meltdown/CREDITS.txt). */
export type Mood = 'calm' | 'alert';

const FOLDER = '/audio/meltdown/';
/** Seconds in one turn of each loop. Its file carries half a second of the loop past both ends. */
const LOOPS: Record<Mood, number> = { calm: 90, alert: 30 };
const PAD = 0.5;
/** The whole mix, turned down. No two files at once can reach full scale even without it. */
const LEVEL = 0.9;
/** Seconds each mood takes to come in and to go: the alarm arrives at once and leaves slowly. */
const IN: Record<Mood, number> = { calm: 2.5, alert: 0.35 };
const OUT: Record<Mood, number> = { calm: 0.6, alert: 1.6 };

interface Playing {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

export class Soundtrack {
  private readonly ctx = new AudioContext();
  private readonly out = this.ctx.createGain();
  private readonly files = new Map<string, Promise<AudioBuffer | null>>();
  private playing: Partial<Record<Mood, Playing>> = {};
  private mood: Mood | null = null;
  private closed = false;

  constructor() {
    this.out.gain.value = LEVEL;
    this.out.connect(this.ctx.destination);
  }

  /** Bring one mood in and let the other go. The calm piece picks up where it was; the alarm always
   *  starts from its first bar. */
  async play(mood: Mood): Promise<void> {
    if (this.mood === mood) return;
    this.mood = mood;
    // Fetched early, so the first meltdown is not silent.
    void this.load('alert');
    void this.load('impact');
    const buffer = await this.load(mood);
    if (this.closed || this.mood !== mood) return;
    const other: Mood = mood === 'calm' ? 'alert' : 'calm';
    this.fade(other, 0, OUT[other]);
    if (mood === 'alert') this.drop('alert');
    if (buffer && !this.playing[mood]) this.start(mood, buffer);
    this.fade(mood, 1, IN[mood]);
  }

  /** The meltdown lands. */
  async land(): Promise<void> {
    const buffer = await this.load('impact');
    if (!buffer || this.closed || this.ctx.state !== 'running') return;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.out);
    source.start();
  }

  /** A browser lets sound start only on a press, so a page that opens with it on waits for one. */
  wake(): void {
    if (!this.closed && !document.hidden) void this.ctx.resume();
  }

  sleep(): void {
    if (!this.closed) void this.ctx.suspend();
  }

  close(): void {
    this.closed = true;
    void this.ctx.close();
  }

  private load(name: string): Promise<AudioBuffer | null> {
    const had = this.files.get(name);
    if (had) return had;
    const file = fetch(`${FOLDER}${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((bytes) => this.ctx.decodeAudioData(bytes))
      .catch(() => {
        // The game plays on without it, and the next change of mood asks again.
        this.files.delete(name);
        return null;
      });
    this.files.set(name, file);
    return file;
  }

  private start(mood: Mood, buffer: AudioBuffer): void {
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    // Looped inside the padding, clear of any silence the encoder put at the ends.
    source.loopStart = PAD / 2;
    source.loopEnd = PAD / 2 + LOOPS[mood];
    gain.gain.value = 0;
    source.connect(gain).connect(this.out);
    source.start(0, PAD);
    this.playing[mood] = { source, gain };
  }

  private drop(mood: Mood): void {
    const old = this.playing[mood];
    if (!old) return;
    delete this.playing[mood];
    old.gain.gain.cancelScheduledValues(this.ctx.currentTime);
    old.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    old.source.stop(this.ctx.currentTime + 0.4);
  }

  /** Reaches its level in about the given seconds, from wherever it is now, with no step. */
  private fade(mood: Mood, to: number, seconds: number): void {
    const now = this.ctx.currentTime;
    const gain = this.playing[mood]?.gain.gain;
    if (!gain) return;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(to, now, seconds / 4);
  }
}
