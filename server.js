import express from 'express';
import { regions } from './server/regions.js';
import { createPage } from './server/movies.js';
import { readQuery } from './server/query.js';

export const app = express();

app.use(express.static('dist'));
app.use('/clips', express.static('clips', { maxAge: '30d' }));

app.get('/api/regions', (req, res) => {
  res.json([...regions.values()].map(({ id, name }) => ({ id, name })));
});

app.get('/api/movies', (req, res) => {
  const { error, query } = readQuery(req.query);
  if (error) return res.status(400).json({ error });
  res.json(createPage(query));
});

if (import.meta.main) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Movie store: http://localhost:${port}`));
}
