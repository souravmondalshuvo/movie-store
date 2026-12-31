import { getMovies, getRegions } from './api.js';

const PAGE_SIZE = 12;

const randomSeed = () => crypto.getRandomValues(new BigUint64Array(1))[0].toString();

// The state of the page. The table shows one page, the gallery keeps adding pages.
export const store = () => ({
  regions: [],
  region: '',
  seed: '20270101',
  likes: 3.7,
  reviews: 2.5,
  view: 'table',

  movies: [],
  page: 1,
  error: '',
  watching: false,
  request: null,
  randomSeed,
  titleShot: (movie) => movie.trailer.shots.at(-1),

  async init() {
    this.regions = await getRegions();
    this.region = this.regions[0].id;
    for (const parameter of ['region', 'seed', 'likes', 'reviews', 'view']) {
      this.$watch(parameter, () => this.restart());
    }
    this.restart();
  },

  restart() {
    // Bootstrap scrolls smoothly, which would keep the end of the gallery in sight and load more pages.
    window.scrollTo({ top: 0, behavior: 'instant' });
    this.goTo(1);
  },

  async goTo(page) {
    const movies = await this.load(page);
    if (movies) this.show(movies);
  },

  async loadMore() {
    if (this.request || this.view !== 'gallery') return;
    const movies = await this.load(this.page + 1);
    if (movies) this.show([...this.movies, ...movies]);
  },

  // On a tall screen the end of the gallery can still be in sight, so it needs the next page at once.
  show(movies) {
    this.movies = movies;
    this.$nextTick(() => this.watching && this.loadMore());
  },

  // A newer request cancels the one before it, so old data never replaces new data.
  async load(page) {
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    const { region, seed, likes, reviews } = this;
    try {
      const movies = await getMovies({ region, seed, likes, reviews, page, size: PAGE_SIZE }, request.signal);
      this.page = page;
      this.error = '';
      return movies;
    } catch (error) {
      if (error.name !== 'AbortError') this.error = error.message;
    } finally {
      if (this.request === request) this.request = null;
    }
  },
});
