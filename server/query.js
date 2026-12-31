import { regions } from './regions.js';

const inRange = (value, min, max) => value >= min && value <= max;

export function readQuery({ region, seed, page, size, likes, reviews }) {
  const query = {
    region: regions.get(region),
    seed: /^\d{1,30}$/.test(seed) ? BigInt(seed) : null,
    page: Number(page),
    size: Number(size),
    likes: Number(likes),
    reviews: Number(reviews),
  };

  if (!query.region) return { error: 'Unknown region.' };
  if (query.seed === null) return { error: 'The seed must be a whole number of up to 30 digits.' };
  if (!Number.isSafeInteger(query.page * query.size) || query.page < 1) return { error: 'The page must be 1 or more.' };
  if (!Number.isInteger(query.size) || !inRange(query.size, 1, 50)) return { error: 'The size must be 1 to 50.' };
  if (!inRange(query.likes, 0, 10)) return { error: 'Likes must be 0 to 10.' };
  if (!inRange(query.reviews, 0, 10)) return { error: 'Reviews must be 0 to 10.' };
  return { query };
}
