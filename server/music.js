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
const MELODY_BEATS = {
  slow: [[0, 2], [0, 3], [0, 1.5]],
  medium: [[0, 1, 2], [0, 1.5, 2, 3], [0, 2, 3]],
  fast: [[0, 0.5, 1, 2, 3], [0, 1, 1.5, 2, 3], [0, 0.5, 1.5, 2, 2.5, 3]],
};

export function createMusic(faker, style, rhythm) {
  const pick = faker.helpers.arrayElement;
  const bars = rhythm.reduce((sum, beats) => sum + beats) / 4;
  const root = faker.number.int({ min: 45, max: 52 });
  const scale = SCALES[pick(style.scales)];
  const note = (step) => root + scale[step % 7] + 12 * Math.floor(step / 7);

  const chords = pick(PROGRESSIONS).slice(0, bars - 1);
  const motif = createMotif(pick, pick(MELODY_BEATS[style.pace]));
  const melody = chords.flatMap((chord, bar) =>
    motif.map(({ beat, beats, step }) => ({ beat: bar * 4 + beat, beats, note: note(7 + chord + step) })),
  );

  return {
    instruments: { melody: pick(style.leads), ...style.backing },
    drums: style.drums,
    cutVolume: style.cutVolume,
    chords: [...chords, 0].map((step) => [step, step + 2, step + 4].map(note)),
    melody: [...melody, { beat: (bars - 1) * 4, beats: 4, note: note(7) }],
  };
}

// A short tune that repeats over every chord. It moves in small steps and rests on notes of the chord.
function createMotif(pick, beats) {
  let step = pick([0, 2, 4]);
  return beats.map((beat, i) => {
    const steps = beat % 2 === 0 ? [0, 2, 4, 7] : [0, 1, 2, 3, 4, 5, 6];
    step = pick(steps.filter((next) => Math.abs(next - step) <= 3));
    return { beat, beats: (beats[i + 1] ?? 4) - beat, step };
  });
}
