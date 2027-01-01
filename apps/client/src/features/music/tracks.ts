// Original loops generated in the browser: no audio files and nothing to license.
export interface Note { at: number; dur: number; freq: number; voice: "flute" | "strings" | "drum"; gain: number }
export interface Track { beats: number; bpm: number; notes: Note[] }

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const line = (voice: Note["voice"], gain: number, items: [at: number, midi: number, dur: number][]): Note[] =>
  items.map(([at, midi, dur]) => ({ at, dur, freq: hz(midi), voice, gain }));
const drums = (gain: number, beats: number[], midi = 36): Note[] =>
  line("drum", gain, beats.map((at) => [at, midi, 0.5]));

export const TRACKS: Record<string, Track> = {
  // Airy flute over a taiko pulse.
  naruto: {
    beats: 16,
    bpm: 92,
    notes: [
      ...line("flute", 0.16, [[0, 69, 1.5], [1.5, 70, 0.5], [2, 74, 2], [4, 76, 1], [5, 74, 1], [6, 70, 2],
        [8, 69, 1.5], [9.5, 64, 0.5], [10, 70, 2], [12, 69, 4]]),
      ...line("strings", 0.05, [[0, 45, 8], [0, 52, 8], [8, 46, 4], [12, 45, 4]]),
      ...drums(0.5, [0, 1.5, 2, 4, 6, 8, 9.5, 10, 12, 14, 14.5, 15]),
    ],
  },
  // Slow low strings and war drums.
  got: {
    beats: 16,
    bpm: 66,
    notes: [
      ...line("strings", 0.09, [[0, 38, 4], [0, 45, 4], [4, 34, 4], [4, 41, 4], [8, 43, 4], [8, 50, 4], [12, 45, 4], [12, 52, 4]]),
      ...line("strings", 0.07, [[0, 62, 3], [3, 65, 1], [4, 62, 4], [8, 58, 3], [11, 55, 1], [12, 57, 4]]),
      ...drums(0.6, [0, 3, 4, 8, 11, 12, 14, 15], 33),
    ],
  },
};
