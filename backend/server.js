// server.js
// -------------------
// 백엔드 서버 (Node.js + Express)
// -------------------
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const db = new sqlite3.Database('./gallery.db');
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// -------------------
// static 경로 설정
// -------------------
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use(express.static(path.join(__dirname, '../frontend')));

// -------------------
// DB 테이블 생성 (image UNIQUE)
// -------------------
db.run(`
  CREATE TABLE IF NOT EXISTS artworks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    description TEXT,
    image TEXT NOT NULL UNIQUE
  )
`);

// -------------------
// 백엔드/img 폴더 자동 스캔 후 DB에 추가 (수정된 코드)
// 서버가 시작될 때마다 기존 데이터를 지우고 다시 삽입
// -------------------
const imgFolder = path.join(__dirname, 'img');

// 서버 시작 시 기존 artworks 테이블의 데이터를 모두 비움
db.run("DELETE FROM artworks", err => {
  if (err) {
    console.error('기존 데이터 삭제 오류:', err);
    return;
  }
  
  // 데이터 삭제 후 새로운 이미지 스캔 및 삽입
  fs.readdir(imgFolder, (err, files) => {
    if (err) {
      console.error('img 폴더 읽기 오류:', err);
      return;
    }
  
    const stmt = db.prepare(`INSERT OR IGNORE INTO artworks (title, artist, description, image) VALUES (?, ?, ?, ?)`);
  
    files.forEach(file => {
      const ext = path.extname(file).toLowerCase();
      // HEIC 확장자 인식하도록 추가 (단, 브라우저 호환성 문제 있음)
      if (['.png', '.jpg', '.jpeg', '.gif', '.heic'].includes(ext)) {
        stmt.run([file, "Unknown Artist", "No description", file], err => {
          if (err) console.error('DB 추가 오류:', err);
        });
      }
    });
  
    stmt.finalize();
  });
});

// -------------------
// 작품 목록 API
// -------------------
app.get('/api/artworks', (req, res) => {
  db.all("SELECT * FROM artworks", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// -------------------
// 서버 시작
// -------------------
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});