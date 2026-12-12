const UserModel = require('./model');

const UserController = {
  getAll(req, res) {
    const users = UserModel.findAll();
    res.json({ success: true, data: users, count: users.length });
  },

  getById(req, res) {
    const user = UserModel.findById(parseInt(req.params.id));
    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }
    res.json({ success: true, data: user });
  },

  create(req, res) {
    const { name, email } = req.body;

    const existing = UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Ya existe un usuario con este email' });
    }

    const user = UserModel.create({ name, email });
    res.status(201).json({ success: true, data: user, message: 'Usuario creado exitosamente' });
  },

  update(req, res) {
    const id = parseInt(req.params.id);
    const { name, email } = req.body;

    const existing = UserModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    if (email && email !== existing.email) {
      const emailExists = UserModel.findByEmail(email);
      if (emailExists) {
        return res.status(409).json({ success: false, message: 'Ya existe un usuario con este email' });
      }
    }

    const user = UserModel.update(id, { name, email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    res.json({ success: true, data: user, message: 'Usuario actualizado exitosamente' });
  },

  delete(req, res) {
    const id = parseInt(req.params.id);
    const existing = UserModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    const deleted = UserModel.delete(id);
    if (!deleted) {
      return res.status(500).json({ success: false, message: 'No se pudo eliminar el usuario' });
    }

    res.json({ success: true, message: 'Usuario eliminado exitosamente' });
  }
};

module.exports = UserController;
