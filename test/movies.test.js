import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { app } from '../server.js';

let server;
before(() => new Promise((done) => { server = app.listen(0, done); }));
after(() => server.close());

const defaults = { region: 'en-US', seed: '281474976710656', page: 1, size: 20, likes: 3.7, reviews: 4.7 };

async function getMovies(changes = {}) {
  const query = new URLSearchParams({ ...defaults, ...changes });
  const response = await fetch(`http://localhost:${server.address().port}/api/movies?${query}`);
  assert.equal(response.status, 200);
  return response.json();
}

const without = (movies, ...keys) =>
  movies.map((movie) => Object.fromEntries(Object.entries(movie).filter(([key]) => !keys.includes(key))));

const average = (numbers) => numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

test('the same seed always gives the same movies', async () => {
  assert.deepEqual(await getMovies(), await getMovies());
});

test('another seed, region or page gives other movies', async () => {
  const titles = (await getMovies()).map((movie) => movie.title);
  for (const change of [{ seed: '1' }, { region: 'de-DE' }, { page: 2 }]) {
    assert.notDeepEqual((await getMovies(change)).map((movie) => movie.title), titles);
  }
});

test('the index continues on the next page, however large the page is', async () => {
  const pages = [...(await getMovies()), ...(await getMovies({ page: 2 }))];
  assert.deepEqual(pages, await getMovies({ size: 40 }));
});

test('there is no last page', async () => {
  assert.equal((await getMovies({ page: 1_000_000_000 })).length, 20);
});

test('likes change only the like counts', async () => {
  assert.deepEqual(without(await getMovies({ likes: 9 }), 'likes'), without(await getMovies({ likes: 0.5 }), 'likes'));
});

test('more reviews keep the reviews that are already there', async () => {
  const few = await getMovies({ reviews: 1.5 });
  const many = await getMovies({ reviews: 6 });
  assert.deepEqual(without(few, 'reviews'), without(many, 'reviews'));
  few.forEach((movie, i) => assert.deepEqual(movie.reviews, many[i].reviews.slice(0, movie.reviews.length)));
});

test('fractional averages are met by chance', async () => {
  const likesFor = async (likes) => (await getMovies({ size: 50, likes })).map((movie) => movie.likes);
  assert.ok((await likesFor(0)).every((likes) => likes === 0));
  assert.ok((await likesFor(10)).every((likes) => likes === 10));

  const pages = Array.from({ length: 20 }, (_, i) => getMovies({ page: i + 1, size: 50, likes: 1.2 }));
  const likes = (await Promise.all(pages)).flat().map((movie) => movie.likes);
  assert.deepEqual(new Set(likes), new Set([1, 2]));
  assert.ok(Math.abs(average(likes) - 1.2) < 0.05);
});

test('a trailer lasts 5 to 10 seconds and ends with the title', async () => {
  for (const { title, trailer } of await getMovies({ size: 50 })) {
    const seconds = trailer.shots.reduce((sum, shot) => sum + shot.beats, 0) * trailer.beatSeconds;
    assert.ok(seconds >= 5 && seconds <= 10.001, `${seconds} s`);
    assert.equal(trailer.shots.at(-1).text, title);
  }
});

test('all texts are filled in', async () => {
  for (const region of ['en-US', 'de-DE']) {
    for (const { title, reviews, trailer } of await getMovies({ region, size: 50 })) {
      const texts = [title, ...reviews.map((review) => review.text), ...trailer.shots.map((shot) => shot.text)];
      assert.doesNotMatch(texts.join(' '), /[{}]|undefined/);
    }
  }
});

test('bad input is refused', async () => {
  for (const change of [{ region: 'xx' }, { seed: 'abc' }, { page: 0 }, { size: 51 }, { likes: 11 }, { reviews: 'a' }]) {
    const query = new URLSearchParams({ ...defaults, ...change });
    const response = await fetch(`http://localhost:${server.address().port}/api/movies?${query}`);
    assert.equal(response.status, 400);
  }
});
