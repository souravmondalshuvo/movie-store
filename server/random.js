import { createHash } from 'node:crypto';

// Every purpose ("movie", "likes", "review 1") gets its own generator,
// so changing the likes never changes a title.
export function seededFaker(region, seed, index, purpose) {
  const hash = createHash('sha256').update(`${region.id}:${seed}:${index}:${purpose}`).digest();
  region.faker.seed(Array.from({ length: 8 }, (_, i) => hash.readUInt32LE(i * 4)));
  return region.faker;
}

// 3.7 gives 3 or 4, and 4 comes up 70% of the time.
export function countAround(faker, average) {
  const whole = Math.floor(average);
  return whole + Number(faker.datatype.boolean(average - whole));
}
