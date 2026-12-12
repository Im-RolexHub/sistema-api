const request = require('supertest');
const app = require('../server');
const db = require('../config/database');

let token;
let orderId;
let userId;
let productId;

describe('API de Órdenes', () => {
  beforeAll(async () => {
    // Limpiar tablas en orden debido a claves foráneas
    db.prepare('DELETE FROM order_items').run();
    db.prepare('DELETE FROM orders').run();
    db.prepare('DELETE FROM products').run();
    db.prepare('DELETE FROM users').run();

    const uniqueEmail = `orderstest${Date.now()}@ejemplo.com`;

    // Registrar usuario de prueba
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ordenes Test', email: uniqueEmail, password: '123456' });
    expect(registerRes.statusCode).toBe(201);
    userId = registerRes.body.data.id;

    // Iniciar sesión para obtener token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: '123456' });

    expect(loginRes.statusCode).toBe(200);
    token = loginRes.body.token;

    // Crear un producto para usarlo en las órdenes
    const productRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Producto para orden',
        description: 'Producto de prueba para órdenes',
        price: 50.00,
        stock: 100
      });
    expect(productRes.statusCode).toBe(201);
    productId = productRes.body.data.id;
  });

  afterAll(() => {
    db.close();
  });

  it('debe crear una orden nueva con ítems', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        userId,
        items: [
          { productId, quantity: 2 }
        ]
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.total).toBe(100.00);
    expect(res.body.data.status).toBe('pending');
    orderId = res.body.data.id;
  });

  it('debe listar todas las órdenes', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('debe obtener una orden por ID con sus ítems', async () => {
    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(orderId);
    expect(Array.isArray(res.body.data.items)).toBe(true);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('debe actualizar el estado de una orden', async () => {
    const res = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('completed');
  });

  it('debe devolver 404 para orden inexistente', async () => {
    const res = await request(app)
      .get('/api/orders/999999')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(404);
  });

  it('debe rechazar orden con stock insuficiente', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        userId,
        items: [
          { productId, quantity: 999999 }
        ]
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('debe rechazar orden con usuario inexistente', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        userId: 999999,
        items: [
          { productId, quantity: 1 }
        ]
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('debe eliminar una orden', async () => {
    const res = await request(app)
      .delete(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const resCheck = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(resCheck.statusCode).toBe(404);
  });
});
