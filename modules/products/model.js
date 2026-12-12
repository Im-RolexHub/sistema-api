const db = require('../../config/database');

const ProductModel = {
  findAll() {
    return db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
  },

  findById(id) {
    return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  },

  create({ name, description, price, stock }) {
    const stmt = db.prepare(
      'INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(name, description, price, stock);
    return this.findById(result.lastInsertRowid);
  },

  update(id, { name, description, price, stock }) {
    const stmt = db.prepare(
      'UPDATE products SET name = ?, description = ?, price = ?, stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    );
    const result = stmt.run(name, description, price, stock, id);
    if (result.changes === 0) return null;
    return this.findById(id);
  },

  delete(id) {
    const stmt = db.prepare('DELETE FROM products WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
};

module.exports = ProductModel;
