import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize, dbKind } from './db.js';
import Application from './models/Application.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

console.log(`db: ${dbKind}`);

const VALID_CLASSES = ['hiphop', 'contemp', 'heels'];
const PRICE_BY_COUNT = { 1: 120, 2: 220, 3: 300 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

app.post('/api/applications', async (req, res) => {
  try {
    const { firstName, lastName, classesCount, selectedClasses, phone, email } = req.body || {};

    if (!firstName || !String(firstName).trim()) {
      return res.status(400).json({ error: 'Имя обязательно' });
    }
    if (!lastName || !String(lastName).trim()) {
      return res.status(400).json({ error: 'Фамилия обязательна' });
    }
    const count = Number(classesCount);
    if (![1, 2, 3].includes(count)) {
      return res.status(400).json({ error: 'Количество классов должно быть 1, 2 или 3' });
    }
    if (!Array.isArray(selectedClasses) || selectedClasses.length !== count) {
      return res.status(400).json({ error: `Нужно выбрать ровно ${count} класс(ов)` });
    }
    const uniq = [...new Set(selectedClasses)];
    if (uniq.length !== selectedClasses.length) {
      return res.status(400).json({ error: 'Классы не должны повторяться' });
    }
    if (!selectedClasses.every((c) => VALID_CLASSES.includes(c))) {
      return res.status(400).json({ error: 'Неизвестный класс в списке' });
    }
    if (!phone || String(phone).replace(/\D/g, '').length < 6) {
      return res.status(400).json({ error: 'Укажите корректный телефон' });
    }
    if (!email || !EMAIL_RE.test(String(email))) {
      return res.status(400).json({ error: 'Укажите корректный email' });
    }

    const totalPrice = PRICE_BY_COUNT[count];

    const application = await Application.create({
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      classesCount: count,
      selectedClasses,
      phone: String(phone).trim(),
      email: String(email).trim(),
      totalPrice
    });

    res.status(201).json({ ok: true, id: application.id, totalPrice });
  } catch (err) {
    console.error('POST /api/applications error:', err);
    res.status(500).json({ error: 'Не удалось сохранить заявку' });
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

sequelize.sync().then(() => {
  app.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
  });
}).catch((err) => {
  console.error('Failed to sync DB:', err);
  process.exit(1);
});
