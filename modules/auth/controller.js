const AuthModel = require('./model');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

if (!JWT_SECRET) {
  throw new Error('Falta la variable de entorno JWT_SECRET');
}

const AuthController = {
  async register(req, res) {
    const { name, email, password } = req.body;

    const existing = AuthModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Ya existe un usuario con este email' });
    }

    const user = await AuthModel.create({ name, email, password });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: { id: user.id, name: user.name, email: user.email },
      token
    });
  },

  async login(req, res) {
    const { email, password } = req.body;

    const user = AuthModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }

    const isValid = await AuthModel.verifyPassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: { id: user.id, name: user.name, email: user.email },
      token
    });
  },

  me(req, res) {
    // req.user es inyectado por el middleware de autenticación
    res.json({
      success: true,
      data: req.user
    });
  }
};

module.exports = AuthController;
