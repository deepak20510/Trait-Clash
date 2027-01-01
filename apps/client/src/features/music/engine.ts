import type { Note, Track } from "./tracks.ts";

function play(ctx: AudioContext, out: AudioNode, note: Note, start: number, length: number) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  const end = start + length;
  let tail: AudioNode = env;

  env.gain.setValueAtTime(0.0001, start);
  if (note.voice === "drum") {
    osc.frequency.setValueAtTime(note.freq * 2.5, start);
    osc.frequency.exponentialRampToValueAtTime(note.freq, start + 0.12);
    env.gain.exponentialRampToValueAtTime(note.gain, start + 0.01);
  } else {
    osc.type = note.voice === "flute" ? "triangle" : "sawtooth";
    osc.frequency.value = note.freq;
    env.gain.exponentialRampToValueAtTime(note.gain, start + (note.voice === "flute" ? 0.08 : length * 0.3));
    if (note.voice === "strings") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 900;
      env.connect(filter);
      tail = filter;
    } else {
      const wobble = ctx.createOscillator(); // vibrato
      const depth = ctx.createGain();
      wobble.frequency.value = 5;
      depth.gain.value = note.freq * 0.006;
      wobble.connect(depth).connect(osc.frequency);
      wobble.start(start);
      wobble.stop(end);
    }
  }
  env.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(env);
  tail.connect(out);
  osc.start(start);
  osc.stop(end);
}

/** Loops a track until stop() is called. */
export function startMusic(track: Track) {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);

  const beat = 60 / track.bpm;
  let loopStart = ctx.currentTime + 0.1;
  // Notes are scheduled one loop ahead on the audio clock, which stays in time.
  const schedule = () => {
    while (loopStart < ctx.currentTime + 1.5) {
      for (const n of track.notes) play(ctx, master, n, loopStart + n.at * beat, n.dur * beat);
      loopStart += track.beats * beat;
    }
  };
  schedule();
  const timer = window.setInterval(schedule, 500);

  // Browsers may hold audio until the player interacts with the page.
  const wake = () => void ctx.resume();
  addEventListener("pointerdown", wake);

  return {
    setVolume: (v: number) => master.gain.setTargetAtTime(v, ctx.currentTime, 0.2),
    stop() {
      clearInterval(timer);
      removeEventListener("pointerdown", wake);
      void ctx.close();
    },
  };
}
