import { readdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { Faker, allLocales } from '@faker-js/faker';

const folder = new URL('../locales/', import.meta.url);

// The words of a region extend Faker, so its templates can use them, e.g. {{horror.place}}.
function loadRegion(file) {
  const { name, order, fakerLocales, ...words } = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
  const locale = [words, ...fakerLocales.map((id) => allLocales[id]), allLocales.base];
  return { id: basename(file, '.json'), name, order, words, faker: new Faker({ locale }) };
}

const files = readdirSync(folder).filter((file) => file.endsWith('.json'));

const list = files.map(loadRegion).sort((a, b) => a.order - b.order);

export const regions = new Map(list.map((region) => [region.id, region]));
