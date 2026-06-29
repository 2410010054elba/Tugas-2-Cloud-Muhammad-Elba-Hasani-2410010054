# Tugas 2 Cloud — Muhammad Elba Hasani (NPM 2410010054)

Aplikasi **To-Do List** sederhana berbasis **Node.js (Express)** dan **PostgreSQL**, dikemas menggunakan **Docker** dan dijalankan dengan **Docker Compose**.

## 📦 Stack Aplikasi
- **Backend**: Node.js + Express (REST API)
- **Database**: PostgreSQL 16
- **Frontend**: HTML, CSS, JavaScript (disajikan langsung oleh Express)
- **Orkestrasi**: Docker Compose (2 service: `app` dan `db`)

## 📁 Struktur Folder
```
.
├── Dockerfile
├── docker-compose.yml
├── package.json
├── .dockerignore
├── src/
│   └── server.js
└── public/
    ├── index.html
    ├── style.css
    └── app.js
```

## 🚀 Cara Menjalankan

1. Pastikan **Docker** dan **Docker Compose** sudah terinstall.
2. Clone repository ini, lalu masuk ke foldernya:
   ```bash
   git clone <url-repo-ini>
   cd <nama-folder>
   ```
3. Jalankan dengan Docker Compose:
   ```bash
   docker compose up --build
   ```
4. Buka browser dan akses:
   ```
   http://localhost:3000
   ```
5. Untuk menghentikan aplikasi:
   ```bash
   docker compose down
   ```
   Tambahkan `-v` jika ingin menghapus juga volume database:
   ```bash
   docker compose down -v
   ```

## ⚙️ Cara Kerja Docker Compose
`docker-compose.yml` mendefinisikan dua service yang saling terhubung lewat satu network bridge (`tugas2-network`):

| Service | Image / Build         | Port Host:Container | Keterangan                              |
|---------|------------------------|----------------------|------------------------------------------|
| `app`   | Build dari `Dockerfile`| 3000:3000             | Aplikasi Express, terhubung ke service `db` lewat hostname `db` |
| `db`    | `postgres:16-alpine`    | 5432:5432             | Database PostgreSQL, datanya disimpan permanen di volume `db-data` |

Service `app` menunggu service `db` (`depends_on`) dan memiliki mekanisme **retry** otomatis di kode (`server.js`) agar tidak error saat database belum sepenuhnya siap menerima koneksi.

## 🔌 REST API Endpoint

| Method | Endpoint            | Keterangan                     |
|--------|----------------------|---------------------------------|
| GET    | `/api/health`        | Cek status server               |
| GET    | `/api/todos`         | Ambil semua data todo           |
| POST   | `/api/todos`         | Tambah todo baru `{ "task": "..." }` |
| PUT    | `/api/todos/:id`     | Update status selesai `{ "is_done": true }` |
| DELETE | `/api/todos/:id`     | Hapus todo                      |

## ✅ Status Pengujian
Aplikasi telah diuji secara lokal (Node.js + PostgreSQL) sebelum dikemas ke Docker:
- Server berhasil start dan otomatis membuat tabel `todos` jika belum ada.
- Endpoint `GET`, `POST`, `PUT`, `DELETE` semuanya berfungsi dan tersimpan permanen di database.
- Frontend (HTML/CSS/JS) berhasil disajikan oleh Express dan terhubung ke API.

---
**Nama**: Muhammad Elba Hasani
**NPM**: 2410010054
**Tugas**: Tugas 2 — Cloud Computing (Docker Compose)
