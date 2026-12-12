const OrderModel = require('./model');

const OrderController = {
  getAll(req, res) {
    const orders = OrderModel.findAll();
    const ordersWithItems = orders.map(order => ({
      ...order,
      items: OrderModel.getItems(order.id)
    }));
    res.json({ success: true, data: ordersWithItems, count: orders.length });
  },

  getById(req, res) {
    const order = OrderModel.findById(parseInt(req.params.id));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    }
    order.items = OrderModel.getItems(order.id);
    res.json({ success: true, data: order });
  },

  create(req, res) {
    const { userId, items } = req.body;

    try {
      const order = OrderModel.create({ userId, items });
      res.status(201).json({
        success: true,
        data: order,
        message: 'Orden creada exitosamente'
      });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  },

  updateStatus(req, res) {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    const existing = OrderModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    }

    const order = OrderModel.updateStatus(id, status);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    }

    res.json({
      success: true,
      data: order,
      message: 'Estado de la orden actualizado exitosamente'
    });
  },

  delete(req, res) {
    const id = parseInt(req.params.id);
    const existing = OrderModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    }

    const deleted = OrderModel.delete(id);
    if (!deleted) {
      return res.status(500).json({ success: false, message: 'No se pudo eliminar la orden' });
    }

    res.json({ success: true, message: 'Orden eliminada exitosamente' });
  }
};

module.exports = OrderController;
