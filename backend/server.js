import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize, dbKind } from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

console.log(`db: ${dbKind}`);

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from the backend 👋' });
});

app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', db: dbKind });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (process.env.NODE_ENV === 'production') {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  app.use(express.static(path.join(__dirname, 'public')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});
