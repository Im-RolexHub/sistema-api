const db = require('../../config/database');

const UserModel = {
  findAll() {
    return db.prepare('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC').all();
  },

  findById(id) {
    return db.prepare('SELECT id, name, email, created_at FROM users WHERE id = ?').get(id);
  },

  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  create({ name, email }) {
    const stmt = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)');
    const result = stmt.run(name, email);
    return this.findById(result.lastInsertRowid);
  },

  update(id, { name, email }) {
    const stmt = db.prepare('UPDATE users SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run(name, email, id);
    if (result.changes === 0) return null;
    return this.findById(id);
  },

  delete(id) {
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
};

module.exports = UserModel;
