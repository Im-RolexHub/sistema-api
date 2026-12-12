const request = require('supertest');
const app = require('../server');
const db = require('../config/database');

let token;
let productId;

describe('API de Productos', () => {
  beforeAll(async () => {
    // Limpiar productos y usuarios previos
    db.prepare('DELETE FROM products').run();
    db.prepare('DELETE FROM users').run();

    const uniqueEmail = `producttest${Date.now()}@ejemplo.com`;

    // Registrar usuario de prueba
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Producto Test', email: uniqueEmail, password: '123456' });

    // Iniciar sesión para obtener token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: '123456' });

    expect(loginRes.statusCode).toBe(200);
    token = loginRes.body.token;
  });

  afterAll(() => {
    db.close();
  });

  it('debe crear un producto nuevo', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Laptop Dell',
        description: 'Laptop de 15 pulgadas, 16GB RAM',
        price: 1200.50,
        stock: 10
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Laptop Dell');
    expect(res.body.data.price).toBe(1200.50);
    expect(res.body.data.stock).toBe(10);
    productId = res.body.data.id;
  });

  it('no debe crear producto con precio negativo', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Producto inválido',
        price: -10,
        stock: 5
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('debe listar todos los productos', async () => {
    const res = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('debe obtener un producto por ID', async () => {
    const res = await request(app)
      .get(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(productId);
  });

  it('debe actualizar un producto', async () => {
    const res = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Laptop Dell Actualizada',
        price: 1100.00,
        stock: 8
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Laptop Dell Actualizada');
    expect(res.body.data.price).toBe(1100.00);
    expect(res.body.data.stock).toBe(8);
  });

  it('debe devolver 404 para producto inexistente', async () => {
    const res = await request(app)
      .get('/api/products/999999')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(404);
  });

  it('debe eliminar un producto', async () => {
    const res = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const resCheck = await request(app)
      .get(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(resCheck.statusCode).toBe(404);
  });
});
