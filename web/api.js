async function getJson(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export const getRegions = () => getJson('/api/regions');

export const getMovies = (query, signal) => getJson(`/api/movies?${new URLSearchParams(query)}`, { signal });
