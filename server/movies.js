import { countAround, seededFaker } from './random.js';
import { createTrailer } from './trailer.js';

export function createPage({ region, seed, page, size, likes, reviews }) {
  const first = (page - 1) * size + 1;
  return Array.from({ length: size }, (_, i) => {
    const index = first + i;
    const movie = createMovie(region, seed, index);
    return {
      ...movie,
      likes: countAround(seededFaker(region, seed, index, 'likes'), likes),
      reviews: createReviews(region, seed, movie, reviews),
      trailer: createTrailer(seededFaker(region, seed, index, 'trailer'), region, movie),
    };
  });
}

function createMovie(region, seed, index) {
  const faker = seededFaker(region, seed, index, 'movie');
  const genreId = faker.helpers.objectKey(region.words.genre);
  return {
    index,
    genreId,
    genre: region.words.genre[genreId],
    title: faker.helpers.fake(`{{${genreId}.title}}`),
    actors: faker.helpers.multiple(() => createName(faker), { count: { min: 2, max: 4 } }),
    year: faker.number.int({ min: 1960, max: 2026 }),
  };
}

// Each review has its own generator, so raising the average only adds reviews.
function createReviews(region, seed, movie, average) {
  const count = countAround(seededFaker(region, seed, movie.index, 'reviews'), average);
  return Array.from({ length: count }, (_, i) => {
    const faker = seededFaker(region, seed, movie.index, `review ${i + 1}`);
    const text = faker.helpers.fake('{{review.text}}');
    return { author: createName(faker), text: text.replace('{actor}', faker.helpers.arrayElement(movie.actors)) };
  });
}

function createName(faker) {
  return `${faker.person.firstName()} ${faker.person.lastName()}`;
}
