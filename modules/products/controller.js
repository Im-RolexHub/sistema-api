const ProductModel = require('./model');

const ProductController = {
  getAll(req, res) {
    const products = ProductModel.findAll();
    res.json({ success: true, data: products, count: products.length });
  },

  getById(req, res) {
    const product = ProductModel.findById(parseInt(req.params.id));
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }
    res.json({ success: true, data: product });
  },

  create(req, res) {
    const { name, description, price, stock } = req.body;

    const product = ProductModel.create({ name, description, price, stock });
    res.status(201).json({
      success: true,
      data: product,
      message: 'Producto creado exitosamente'
    });
  },

  update(req, res) {
    const id = parseInt(req.params.id);
    const { name, description, price, stock } = req.body;

    const existing = ProductModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    const product = ProductModel.update(id, { name, description, price, stock });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    res.json({
      success: true,
      data: product,
      message: 'Producto actualizado exitosamente'
    });
  },

  delete(req, res) {
    const id = parseInt(req.params.id);
    const existing = ProductModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    const deleted = ProductModel.delete(id);
    if (!deleted) {
      return res.status(500).json({ success: false, message: 'No se pudo eliminar el producto' });
    }

    res.json({ success: true, message: 'Producto eliminado exitosamente' });
  }
};

module.exports = ProductController;
