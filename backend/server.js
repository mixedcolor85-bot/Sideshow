const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
const db = new sqlite3.Database('./gallery.db');
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../frontend')));


// DB 테이블 생성
db.run(`
  CREATE TABLE IF NOT EXISTS artworks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    description TEXT,
    image TEXT NOT NULL
  )
`);

// 작품 목록 반환
app.get('/api/artworks', (req, res) => {
  db.all("SELECT * FROM artworks ORDER BY id ASC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 테스트용 로컬 작품 등록 (이미 backend/img/art.jpg 있어야 함)
db.get("SELECT * FROM artworks WHERE title = ?", ["Local Test"], (err, row) => {
  if (!row) {
    db.run(
      "INSERT INTO artworks (title, artist, description, image) VALUES (?, ?, ?, ?)",
      ["Local Test", "Me", "This is my local artwork", "art.jpg"]
    );
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
