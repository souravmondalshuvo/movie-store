import * as Tone from 'tone';

const TAIL_SECONDS = 1.5;

const LEADS = {
  bell: () => new Tone.PolySynth(Tone.FMSynth, { harmonicity: 3.5, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0.05, release: 1.2 }, volume: -4 }),
  strings: () => new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 3, spread: 25 }, envelope: { attack: 0.08, decay: 0.2, sustain: 0.7, release: 0.4 }, volume: -9 }),
  pulse: () => new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'pulse', width: 0.3 }, envelope: { attack: 0.005, decay: 0.15, sustain: 0.2, release: 0.2 }, volume: -8 }),
  pluck: () => new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.002, decay: 0.35, sustain: 0, release: 0.3 }, volume: -2 }),
  brass: () => new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 2, spread: 12 }, envelope: { attack: 0.04, decay: 0.3, sustain: 0.5, release: 0.25 }, volume: -7 }),
};

// Renders the whole soundtrack in one go, so it stays in time with the picture.
export function renderMusic({ music, shots, beatSeconds }) {
  const beats = shots.reduce((sum, shot) => sum + shot.beats, 0);

  return Tone.Offline(async () => {
    const reverb = new Tone.Reverb({ decay: 2.5, wet: 0.25 });
    await reverb.ready;
    const master = new Tone.Gain(0.8).chain(reverb, new Tone.Compressor(-16, 4), new Tone.Limiter(-2), new Tone.Gain(0.85), Tone.getDestination());

    playChords(music, beatSeconds, master);
    playMelody(music, beatSeconds, master);
    playDrums(beats, beatSeconds, master);
    playHits(shots, beatSeconds, master);
  }, beats * beatSeconds + TAIL_SECONDS);
}

function playChords({ chords }, beatSeconds, output) {
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth', count: 3, spread: 30 },
    envelope: { attack: 0.3, decay: 0.2, sustain: 0.8, release: 0.8 },
    volume: -13,
  }).chain(new Tone.Filter(1400, 'lowpass'), output);
  const bass = new Tone.Synth({ oscillator: { type: 'triangle' }, volume: -13 }).connect(output);

  chords.forEach((notes, bar) => {
    const time = bar * 4 * beatSeconds;
    pad.triggerAttackRelease(notes.map(frequency), 4 * beatSeconds, time);
    bass.triggerAttackRelease(frequency(notes[0] - 12), 3.5 * beatSeconds, time);
  });
}

function playMelody({ lead, melody }, beatSeconds, output) {
  const synth = LEADS[lead]().connect(output);
  for (const { beat, note } of melody) {
    synth.triggerAttackRelease(frequency(note), 0.8 * beatSeconds, beat * beatSeconds);
  }
}

// A kick on every beat and a hi-hat between them, silent under the title.
function playDrums(beats, beatSeconds, output) {
  const kick = new Tone.MembraneSynth({ volume: -7 }).connect(output);
  const hat = new Tone.NoiseSynth({ envelope: { attack: 0.001, decay: 0.04, sustain: 0 }, volume: -18 }).connect(output);
  for (let beat = 4; beat < beats - 4; beat++) {
    kick.triggerAttackRelease('C1', 0.2, beat * beatSeconds);
    hat.triggerAttackRelease(0.05, (beat + 0.5) * beatSeconds);
  }
}

// A blast on every cut, the biggest one on the title, after a rising noise.
function playHits(shots, beatSeconds, output) {
  const boom = new Tone.MembraneSynth({ pitchDecay: 0.12, octaves: 5, envelope: { attack: 0.001, decay: 1.2, sustain: 0 }, volume: -5 }).connect(output);
  const crash = new Tone.NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: 0.001, decay: 1, sustain: 0 }, volume: -6 }).connect(output);
  const rise = new Tone.NoiseSynth({ envelope: { attack: 4 * beatSeconds, decay: 0.05, sustain: 0 }, volume: -18 }).connect(output);

  let time = 0;
  shots.forEach((shot, i) => {
    const strength = i === shots.length - 1 ? 1 : 0.35;
    boom.triggerAttackRelease('A0', 1, time, strength);
    crash.triggerAttackRelease(1, time, strength);
    time += shot.beats * beatSeconds;
  });
  const titleTime = time - shots.at(-1).beats * beatSeconds;
  rise.triggerAttackRelease(4 * beatSeconds, titleTime - 4 * beatSeconds);
}

const frequency = (note) => Tone.Midi(note).toFrequency();
