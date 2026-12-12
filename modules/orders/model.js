const db = require('../../config/database');

const OrderModel = {
  findAll() {
    return db.prepare(`
      SELECT o.id, o.user_id, o.total, o.status, o.created_at, o.updated_at,
             u.name AS user_name, u.email AS user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `).all();
  },

  findById(id) {
    return db.prepare(`
      SELECT o.id, o.user_id, o.total, o.status, o.created_at, o.updated_at,
             u.name AS user_name, u.email AS user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `).get(id);
  },

  findByUserId(userId) {
    return db.prepare(`
      SELECT o.id, o.user_id, o.total, o.status, o.created_at, o.updated_at,
             u.name AS user_name, u.email AS user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `).all(userId);
  },

  create({ userId, items }) {
    // Verificar que el usuario existe
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
    if (!user) {
      throw new Error(`Usuario con ID ${userId} no encontrado`);
    }

    // Calcular total y validar productos y stock
    let total = 0;
    const validatedItems = items.map(item => {
      const product = db.prepare('SELECT id, name, price, stock FROM products WHERE id = ?').get(item.productId);
      if (!product) {
        throw new Error(`Producto con ID ${item.productId} no encontrado`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Stock insuficiente para el producto ${product.name}`);
      }
      const subtotal = product.price * item.quantity;
      total += subtotal;
      return { ...item, product, subtotal };
    });

    const insertOrder = db.prepare(
      'INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)'
    );
    const orderResult = insertOrder.run(userId, total, 'pending');
    const orderId = orderResult.lastInsertRowid;

    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, quantity, price, subtotal) VALUES (?, ?, ?, ?, ?)'
    );

    const updateStock = db.prepare(
      'UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    );

    const transaction = db.transaction(() => {
      for (const item of validatedItems) {
        insertItem.run(orderId, item.productId, item.quantity, item.product.price, item.subtotal);
        updateStock.run(item.quantity, item.productId);
      }
    });

    transaction();

    return this.findById(orderId);
  },

  updateStatus(id, status) {
    const stmt = db.prepare(
      'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    );
    const result = stmt.run(status, id);
    if (result.changes === 0) return null;
    return this.findById(id);
  },

  delete(id) {
    const stmt = db.prepare('DELETE FROM orders WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  },

  getItems(orderId) {
    return db.prepare(`
      SELECT oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price, oi.subtotal, oi.created_at,
             p.name AS product_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).all(orderId);
  }
};

module.exports = OrderModel;
