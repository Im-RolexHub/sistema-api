const request = require('supertest');
const app = require('../server');
const db = require('../config/database');

let token;

describe('API de Usuarios', () => {
  let createdUserId;

  beforeAll(async () => {
    // Limpiar usuarios previos
    db.prepare('DELETE FROM users').run();

    const uniqueEmail = `test${Date.now()}@ejemplo.com`;

    // Registrar usuario de prueba
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Usuario Test', email: uniqueEmail, password: '123456' });

    expect(registerRes.statusCode).toBe(201);

    // Iniciar sesión para obtener el token JWT
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: '123456' });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.token).toBeDefined();

    token = loginRes.body.token;
  });

  afterAll(() => {
    db.close();
  });

  it('debe crear un usuario nuevo', async () => {
    const res = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Juan Pérez', email: 'juan@ejemplo.com' });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Juan Pérez');
    expect(res.body.data.email).toBe('juan@ejemplo.com');
    createdUserId = res.body.data.id;
  });

  it('no debe crear usuario con email duplicado', async () => {
    const res = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Otro', email: 'juan@ejemplo.com' });
    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('debe listar todos los usuarios', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('debe obtener un usuario por ID', async () => {
    const res = await request(app)
      .get(`/api/users/${createdUserId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdUserId);
  });

  it('debe actualizar un usuario', async () => {
    const res = await request(app)
      .put(`/api/users/${createdUserId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Juan Pérez Actualizado', email: 'juan.actualizado@ejemplo.com' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Juan Pérez Actualizado');
  });

  it('debe devolver 404 para usuario inexistente', async () => {
    const res = await request(app)
      .get('/api/users/999999')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(404);
  });

  it('debe eliminar un usuario', async () => {
    const res = await request(app)
      .delete(`/api/users/${createdUserId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const resCheck = await request(app)
      .get(`/api/users/${createdUserId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(resCheck.statusCode).toBe(404);
  });
});
