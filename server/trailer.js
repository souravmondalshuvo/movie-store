import { readFileSync } from 'node:fs';
import { createMusic } from './music.js';

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const styles = readJson('./genres.json');
const clips = readJson('../clips/clips.json');

// Lengths of the shots in beats. The last shot shows the title.
const RHYTHMS = [
  [4, 4, 2, 2, 2, 2, 4],
  [4, 2, 2, 4, 2, 2, 4],
  [2, 2, 4, 4, 2, 2, 4],
  [4, 4, 4, 2, 2, 4],
];
const CAPTION_FONTS = ['Oswald', 'Cinzel', 'Bebas Neue', 'Special Elite'];

// A trailer is a script: which clips, texts, effects and notes the browser plays, and when.
export function createTrailer(faker, region, movie) {
  const { arrayElement: pick, arrayElements, shuffle } = faker.helpers;
  const decimal = (min, max) => faker.number.float({ min, max, fractionDigits: 2 });

  const style = styles[movie.genreId];
  const rhythm = pick(RHYTHMS);
  const film = pick(Object.values(clips[movie.genreId]));
  const footage = arrayElements(film, rhythm.length);
  const captions = createCaptions(faker, region, movie);
  const titleFont = pick(style.fonts);
  const captionFont = pick(CAPTION_FONTS.filter((font) => font !== titleFont));
  const captionY = pick([0, 170]);

  const shots = rhythm.map((beats, i) => ({
    beats,
    clip: footage[i],
    speed: decimal(0.7, 1.2),
    zoom: shuffle([1, decimal(1.1, 1.35)]),
    transition: pick(style.transitions),
    text: (captions[i] ?? '').toUpperCase(),
    font: captionFont,
    textSize: 90,
    textY: captionY,
    animation: pick(style.animations),
  }));
  Object.assign(shots.at(-1), { text: movie.title, font: titleFont, textSize: 160, textY: 0 });

  return {
    beatSeconds: 60 / faker.number.int(style.tempo),
    grade: {
      tint: pick(style.tints),
      brightness: decimal(0.9, 1.1),
      contrast: decimal(1, 1.3),
      saturation: decimal(0.7, 1.3),
    },
    shots,
    music: createMusic(faker, style, rhythm),
  };
}

function createCaptions(faker, region, movie) {
  const tagline = faker.helpers.arrayElement(region.words[movie.genreId].taglines);
  const actors = movie.actors.slice(0, 2);
  return [...tagline, ...actors, faker.helpers.fake('{{trailer.release}}')];
}
