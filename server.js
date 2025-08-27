const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Database
const db = new sqlite3.Database('./cameras.db', (err) => {
  if (err) console.error(err.message);
  else console.log('Connected to SQLite DB.');
});

// Create table if not exists
db.run(`CREATE TABLE IF NOT EXISTS cameras (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  lat REAL,
  lng REAL
)`);

app.use(express.static('public'));


app.get('/', (req, res) => {
  res.send('Camera API is running 🚀');
});


// Get all cameras
app.get('/api/cameras', (req, res) => {
  db.all("SELECT * FROM cameras", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

// Save (or update) camera
// Save (or update) camera
app.post('/api/cameras', (req, res) => {
  const { id, name, ip = "", description = "", lat, lng } = req.body;

  if (!name || lat == null || lng == null) {
    return res.status(400).json({ error: "Missing fields" });
  }

  if (id) {
    // update existing
    db.run(
      `UPDATE cameras SET name = ?, ip = ?, description = ?, lat = ?, lng = ? WHERE id = ?`,
      [name, ip, description, lat, lng, id],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });

        db.get(`SELECT * FROM cameras WHERE id = ?`, [id], (err, row) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json(row);
        });
      }
    );
  } else {
    // insert new
    db.run(
      `INSERT INTO cameras (name, ip, description, lat, lng) VALUES (?, ?, ?, ?, ?)`,
      [name, ip, description, lat, lng],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });

        db.get(`SELECT * FROM cameras WHERE id = ?`, [this.lastID], (err, row) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json(row);
        });
      }
    );
  }
});


// Update existing camera
app.put("/api/cameras/:id", (req, res) => {
  const { id } = req.params;
  const { name, ip, description, lat, lng } = req.body;

  db.run(
    `UPDATE cameras 
     SET name = ?, ip = ?, description = ?, lat = ?, lng = ? 
     WHERE id = ?`,
    [name, ip, description, lat, lng, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, changes: this.changes });
    }
  );
});

// Delete a camera by ID
app.delete("/api/cameras/:id", (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM cameras WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, deleted: this.changes });
  });
});



app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
