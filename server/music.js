const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
};

// Chords as scale steps, one per bar. The last bar always returns home.
const PROGRESSIONS = [
  [0, 5, 3, 4],
  [0, 3, 5, 4],
  [0, 5, 2, 4],
  [0, 3, 0, 4],
  [0, 4, 5, 3],
];

// Rhythms of the melody in one bar, in beats.
const MELODY_BEATS = [
  [0, 1, 2, 3],
  [0, 1.5, 2, 3],
  [0, 0.5, 1, 2, 3],
  [0, 1, 1.5, 2.5, 3],
];

export function createMusic(faker, style, rhythm) {
  const pick = faker.helpers.arrayElement;
  const bars = rhythm.reduce((sum, beats) => sum + beats) / 4;
  const root = faker.number.int({ min: 45, max: 52 });
  const scale = SCALES[pick(style.scales)];
  const note = (step) => root + scale[step % 7] + 12 * Math.floor(step / 7);

  const progression = pick(PROGRESSIONS);
  const chords = Array.from({ length: bars }, (_, bar) => (bar === bars - 1 ? 0 : progression[bar % 4]));
  const beats = pick(MELODY_BEATS);

  return {
    lead: pick(style.leads),
    chords: chords.map((step) => [step, step + 2, step + 4].map(note)),
    melody: chords.flatMap((step, bar) =>
      beats.map((beat) => ({ beat: bar * 4 + beat, note: note(step + 7 + pick([0, 2, 4, 1, 7])) })),
    ),
  };
}
