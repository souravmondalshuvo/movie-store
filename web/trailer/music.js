import * as Tone from 'tone';

const TAIL_SECONDS = 1.5;

// Recorded instruments and the notes in public/instruments; the notes between them are made by shifting the pitch.
const RECORDED = {
  cello: { notes: ['G2', 'C3', 'E3', 'G3', 'B3', 'D4', 'F4', 'A4', 'C5'], attack: 0.15, release: 0.8, volume: -12 },
  contrabass: { notes: ['G1', 'C2', 'E2', 'A2', 'E3'], attack: 0.05, release: 0.5, volume: -10 },
  violin: { notes: ['G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6'], attack: 0.05, release: 0.5, volume: -2 },
  'french-horn': { notes: ['G2', 'D3', 'F3', 'A3', 'C4', 'D5'], attack: 0.03, release: 0.5, volume: -4, octave: -1 },
  'guitar-nylon': { notes: ['E3', 'G3', 'A3', 'B3', 'E4', 'A4', 'B4', 'E5', 'A5'], release: 1, volume: -2 },
  harp: { notes: ['G3', 'B3', 'D4', 'F4', 'A4', 'C5', 'E5', 'G5', 'B5', 'D6'], release: 1.5, volume: -2 },
  xylophone: { notes: ['G4', 'C5', 'G5', 'C6', 'G6', 'C7'], release: 1, volume: -4, octave: 1 },
};

const SYNTHS = {
  bell: { voice: Tone.FMSynth, options: { harmonicity: 3.5, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0.05, release: 1.2 }, volume: 0 } },
  pulse: { voice: Tone.Synth, options: { oscillator: { type: 'pulse', width: 0.3 }, envelope: { attack: 0.005, decay: 0.15, sustain: 0.2, release: 0.2 }, volume: -8 } },
  pad: { voice: Tone.Synth, options: { oscillator: { type: 'fatsine', count: 3, spread: 30 }, envelope: { attack: 0.3, decay: 0.2, sustain: 0.8, release: 0.8 }, volume: -19 } },
  sub: { voice: Tone.Synth, options: { oscillator: { type: 'triangle' }, volume: -13 } },
};

// Beats of one bar on which each drum plays.
const DRUMS = {
  none: {},
  heartbeat: { kick: [0, 0.5] },
  chase: { kick: [0, 1.5, 2, 3.5], tom: [3], hat: [0.5, 1, 1.5, 2.5, 3] },
  club: { kick: [0, 1, 2, 3], hat: [0.5, 1.5, 2.5, 3.5] },
  march: { kick: [0, 2], tom: [1, 1.5, 3, 3.25, 3.5] },
  gallop: { kick: [0, 2], tom: [0.5, 0.75, 1, 1.5, 1.75, 2.5, 2.75, 3, 3.5, 3.75] },
  swing: { kick: [0, 2], hat: [1, 1.67, 3, 3.67] },
};

// Renders the whole soundtrack in one go, so it stays in time with the picture.
export function renderMusic({ music, shots, beatSeconds }) {
  const beats = shots.reduce((sum, shot) => sum + shot.beats, 0);

  return Tone.Offline(async () => {
    const reverb = new Tone.Reverb({ decay: 2.5, wet: 0.25 });
    await reverb.ready;
    const master = new Tone.Gain(0.8).chain(reverb, new Tone.Compressor(-16, 4), new Tone.Limiter(-2), Tone.getDestination());

    const { melody, chords, bass } = music.instruments;
    const [playMelody, playChord, playBass] = await Promise.all([melody, chords, bass].map((name) => loadInstrument(name, master)));

    for (const { beat, beats, note } of music.melody) {
      playMelody([note], 0.9 * beats * beatSeconds, beat * beatSeconds);
    }
    music.chords.forEach((notes, bar) => {
      playChord(notes, 4 * beatSeconds, bar * 4 * beatSeconds);
      playBass([notes[0] - 12], 3.5 * beatSeconds, bar * 4 * beatSeconds);
    });
    playDrums(DRUMS[music.drums], beats / 4, beatSeconds, master);
    playHits(shots, music.cutVolume, beatSeconds, master);
  }, beats * beatSeconds + TAIL_SECONDS);
}

// Returns a function that plays notes on the instrument.
async function loadInstrument(name, output) {
  const { octave = 0 } = RECORDED[name] ?? {};
  const instrument = RECORDED[name] ? createSampler(name) : new Tone.PolySynth(SYNTHS[name].voice, SYNTHS[name].options);
  instrument.connect(output);
  await Tone.loaded();
  return (notes, seconds, time) =>
    instrument.triggerAttackRelease(notes.map((note) => frequency(note + 12 * octave)), seconds, time);
}

function createSampler(name) {
  const { notes, attack = 0, release, volume } = RECORDED[name];
  const urls = Object.fromEntries(notes.map((note) => [note, `${note}.mp3`]));
  return new Tone.Sampler({ urls, attack, release, volume, baseUrl: `/instruments/${name}/` });
}

// The drums enter in the second bar and stop for the title.
function playDrums(pattern, bars, beatSeconds, output) {
  const drums = {
    kick: new Tone.MembraneSynth({ volume: -7 }).connect(output),
    tom: new Tone.MembraneSynth({ octaves: 3, envelope: { attack: 0.001, decay: 0.25, sustain: 0 }, volume: -13 }).connect(output),
    hat: new Tone.NoiseSynth({ envelope: { attack: 0.001, decay: 0.04, sustain: 0 }, volume: -20 }).connect(output),
  };
  const hit = {
    kick: (time) => drums.kick.triggerAttackRelease('C1', 0.2, time),
    tom: (time) => drums.tom.triggerAttackRelease('G1', 0.1, time),
    hat: (time) => drums.hat.triggerAttackRelease(0.05, time),
  };
  for (const [drum, beats] of Object.entries(pattern)) {
    for (let bar = 1; bar < bars - 1; bar++) {
      beats.forEach((beat) => hit[drum]((bar * 4 + beat) * beatSeconds));
    }
  }
}

// A blast on every cut, as loud as the genre wants, and a big one on the title after a rising noise.
function playHits(shots, cutVolume, beatSeconds, output) {
  const boom = new Tone.MembraneSynth({ pitchDecay: 0.12, octaves: 5, envelope: { attack: 0.001, decay: 1.2, sustain: 0 }, volume: -5 }).connect(output);
  const crash = new Tone.NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: 0.001, decay: 1, sustain: 0 }, volume: -6 }).connect(output);
  const rise = new Tone.NoiseSynth({ envelope: { attack: 4 * beatSeconds, decay: 0.05, sustain: 0 }, volume: -18 }).connect(output);

  let time = 0;
  shots.forEach((shot, i) => {
    const strength = i === shots.length - 1 ? 1 : cutVolume;
    if (strength > 0) {
      boom.triggerAttackRelease('A0', 1, time, strength);
      crash.triggerAttackRelease(1, time, strength);
    }
    time += shot.beats * beatSeconds;
  });
  const titleTime = time - shots.at(-1).beats * beatSeconds;
  rise.triggerAttackRelease(4 * beatSeconds, titleTime - 4 * beatSeconds);
}

const frequency = (note) => Tone.Midi(note).toFrequency();
