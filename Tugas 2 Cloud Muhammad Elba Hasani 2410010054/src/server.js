const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Konfigurasi koneksi database diambil dari environment variable
// yang akan disuplai oleh docker-compose.yml
const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'tododb',
});

// Fungsi untuk memastikan tabel sudah dibuat saat aplikasi start
async function initDB() {
  const maxRetries = 10;
  for (let i = 0; i < maxRetries; i++) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS todos (
          id SERIAL PRIMARY KEY,
          task VARCHAR(255) NOT NULL,
          is_done BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT NOW()
        );
      `);
      console.log('✅ Database siap, tabel todos sudah dicek/dibuat.');
      return;
    } catch (err) {
      console.log(`⏳ Menunggu database siap... (percobaan ${i + 1}/${maxRetries})`);
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
  console.error('❌ Gagal terkoneksi ke database setelah beberapa kali percobaan.');
}

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ===== REST API =====

// Ambil semua todo
app.get('/api/todos', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM todos ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal mengambil data todo' });
  }
});

// Tambah todo baru
app.post('/api/todos', async (req, res) => {
  const { task } = req.body;
  if (!task || task.trim() === '') {
    return res.status(400).json({ error: 'Task tidak boleh kosong' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO todos (task) VALUES ($1) RETURNING *',
      [task]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal menambah todo' });
  }
});

// Update status selesai/belum
app.put('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  const { is_done } = req.body;
  try {
    const result = await pool.query(
      'UPDATE todos SET is_done = $1 WHERE id = $2 RETURNING *',
      [is_done, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal update todo' });
  }
});

// Hapus todo
app.delete('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM todos WHERE id = $1', [id]);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal menghapus todo' });
  }
});

// Health check (berguna untuk cek status container)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Tugas 2 Cloud - Muhammad Elba Hasani (2410010054)' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di port ${PORT}`);
  initDB();
});
