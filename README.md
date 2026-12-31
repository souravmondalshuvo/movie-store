# Movie Store

A shop window for movies that do not exist. Titles, actors, reviews and trailers are all generated from a seed, so the same seed always shows the same movies.

**Live:** https://movie-store-sourav.onrender.com

## Features

- English (USA) and German (Germany), each with its own movies
- Any seed of up to 30 digits, or a random one
- Average likes and reviews from 0 to 10, fractions included
- Table with pages and gallery with infinite scroll
- An 8 to 10 second trailer with music for every movie

## How it works

The server builds each page in memory and stores nothing.

1. `server/random.js` hashes the region, seed, movie number and purpose into a random generator. Likes, reviews, trailers and titles have separate generators, so changing one never changes another.
2. `server/movies.js` picks titles, names and reviews with Faker, using the word lists in `locales/`.
3. `server/trailer.js` writes a script for the trailer: clips, speed, zoom, colours, captions, transitions and notes.
4. `web/trailer/` plays that script in the browser: Pixi.js draws the picture, GSAP moves it and Tone.js plays the music.

## Add a region

Copy a file in `locales/`, translate it and name it after the region, for example `fr-FR.json`. Its `order` sets the place in the list; the page starts with the first region. No code changes are needed.

## Run it

Needs Node.js 24.2 or newer.

```bash
npm ci
npm run build
npm start
```

Then open http://localhost:3000. Run the tests with `npm test`.

## Credits

The trailers use short clips from open and public domain films and recordings of real instruments. See [CREDITS.md](CREDITS.md).
