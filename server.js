const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'db.json');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'kosmeal-development-secret-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 }
}));
app.use(express.static(path.join(__dirname, 'public')));

function readDB() {
  if (!fs.existsSync(DATA_FILE)) {
    const initial = { users: [], menus: [], schedules: [], budgets: [] };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}
function writeDB(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}
function nextId(items) {
  return items.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
}
function auth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ message: 'Silakan login terlebih dahulu.' });
  next();
}
function currentUser(db, req) {
  return db.users.find(u => u.id === req.session.userId);
}

// Auth
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
  if (password.length < 6) return res.status(400).json({ message: 'Password minimal 6 karakter.' });
  const db = readDB();
  if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
    return res.status(409).json({ message: 'Email sudah terdaftar.' });
  }
  const user = { id: nextId(db.users), name: name.trim(), email: email.trim().toLowerCase(), password: await bcrypt.hash(password, 10) };
  db.users.push(user);
  writeDB(db);
  req.session.userId = user.id;
  res.status(201).json({ message: 'Registrasi berhasil.', user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email === String(email || '').trim().toLowerCase());
  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    return res.status(401).json({ message: 'Email atau password tidak sesuai.' });
  }
  req.session.userId = user.id;
  res.json({ message: 'Login berhasil.', user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/auth/logout', auth, (req, res) => {
  req.session.destroy(() => res.json({ message: 'Berhasil logout.' }));
});
app.get('/api/auth/me', auth, (req, res) => {
  const db = readDB(), user = currentUser(db, req);
  if (!user) return res.status(401).json({ message: 'Sesi tidak valid.' });
  res.json({ id: user.id, name: user.name, email: user.email });
});

// Menu CRUD
app.get('/api/menus', auth, (req, res) => {
  const db = readDB();
  res.json(db.menus.filter(x => x.userId === req.session.userId));
});
app.post('/api/menus', auth, (req, res) => {
  const { name, type, cost, duration } = req.body;
  if (!name || !type || cost === undefined || duration === undefined) return res.status(400).json({ message: 'Semua data menu wajib diisi.' });
  if (Number(cost) < 0 || Number(duration) < 0) return res.status(400).json({ message: 'Biaya dan waktu tidak boleh negatif.' });
  const db = readDB();
  const item = { id: nextId(db.menus), userId: req.session.userId, name: name.trim(), type, cost: Number(cost), duration: Number(duration) };
  db.menus.push(item); writeDB(db);
  res.status(201).json(item);
});
app.put('/api/menus/:id', auth, (req, res) => {
  const db = readDB();
  const item = db.menus.find(x => x.id === Number(req.params.id) && x.userId === req.session.userId);
  if (!item) return res.status(404).json({ message: 'Menu tidak ditemukan.' });
  const { name, type, cost, duration } = req.body;
  if (!name || !type || cost === undefined || duration === undefined) return res.status(400).json({ message: 'Semua data menu wajib diisi.' });
  Object.assign(item, { name: name.trim(), type, cost: Number(cost), duration: Number(duration) });
  writeDB(db); res.json(item);
});
app.delete('/api/menus/:id', auth, (req, res) => {
  const db = readDB();
  const item = db.menus.find(x => x.id === Number(req.params.id) && x.userId === req.session.userId);
  if (!item) return res.status(404).json({ message: 'Menu tidak ditemukan.' });
  db.menus = db.menus.filter(x => x.id !== item.id);
  db.schedules = db.schedules.filter(x => !(x.userId === req.session.userId && x.menuId === item.id));
  writeDB(db); res.json({ message: 'Menu berhasil dihapus.' });
});

// Weekly schedules
app.get('/api/schedules', auth, (req, res) => {
  const db = readDB();
  const items = db.schedules.filter(x => x.userId === req.session.userId).map(s => ({
    ...s, menu: db.menus.find(m => m.id === s.menuId && m.userId === req.session.userId) || null
  }));
  res.json(items);
});
app.post('/api/schedules', auth, (req, res) => {
  const { date, mealTime, menuId } = req.body;
  if (!date || !mealTime || !menuId) return res.status(400).json({ message: 'Tanggal, waktu makan, dan menu wajib diisi.' });
  const db = readDB();
  const menu = db.menus.find(m => m.id === Number(menuId) && m.userId === req.session.userId);
  if (!menu) return res.status(400).json({ message: 'Menu tidak ditemukan.' });
  const item = { id: nextId(db.schedules), userId: req.session.userId, date, mealTime, menuId: menu.id };
  db.schedules.push(item); writeDB(db);
  res.status(201).json({ ...item, menu });
});
app.delete('/api/schedules/:id', auth, (req, res) => {
  const db = readDB();
  const item = db.schedules.find(x => x.id === Number(req.params.id) && x.userId === req.session.userId);
  if (!item) return res.status(404).json({ message: 'Jadwal tidak ditemukan.' });
  db.schedules = db.schedules.filter(x => x.id !== item.id);
  writeDB(db); res.json({ message: 'Jadwal berhasil dihapus.' });
});

// Weekly budget
app.get('/api/budgets', auth, (req, res) => {
  const db = readDB();
  res.json(db.budgets.filter(x => x.userId === req.session.userId));
});
app.post('/api/budgets', auth, (req, res) => {
  const { weekStart, amount } = req.body;
  if (!weekStart || amount === undefined || Number(amount) < 0) return res.status(400).json({ message: 'Minggu dan nominal anggaran wajib diisi dengan benar.' });
  const db = readDB();
  let item = db.budgets.find(x => x.userId === req.session.userId && x.weekStart === weekStart);
  if (item) item.amount = Number(amount);
  else {
    item = { id: nextId(db.budgets), userId: req.session.userId, weekStart, amount: Number(amount) };
    db.budgets.push(item);
  }
  writeDB(db); res.json(item);
});

app.get('/api/dashboard', auth, (req, res) => {
  const db = readDB();
  const menus = db.menus.filter(x => x.userId === req.session.userId);
  const schedules = db.schedules.filter(x => x.userId === req.session.userId);
  const budgets = db.budgets.filter(x => x.userId === req.session.userId);
  const weekStart = req.query.weekStart || new Date().toISOString().slice(0, 10);
  const budget = budgets.find(x => x.weekStart === weekStart);
  const scheduledCost = schedules.filter(s => s.date >= weekStart && s.date <= addDays(weekStart, 6))
    .reduce((sum, s) => sum + (menus.find(m => m.id === s.menuId)?.cost || 0), 0);
  res.json({ menuCount: menus.length, scheduleCount: schedules.length, budget: budget?.amount || 0,
    estimatedCost: scheduledCost, remaining: (budget?.amount || 0) - scheduledCost, weekStart });
});
function addDays(date, days) {
  const d = new Date(date + 'T00:00:00'); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`KosMeal berjalan di http://localhost:${PORT}`));
