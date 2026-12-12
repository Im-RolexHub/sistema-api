const express = require('express');
const router = express.Router();
const controller = require('./controller');
const {
  orderCreateValidation,
  orderIdValidation,
  orderStatusValidation,
  handleValidationErrors
} = require('./validation');
const { authenticateToken } = require('../core/authMiddleware');

// Todas las rutas de órdenes requieren autenticación JWT
router.get('/', authenticateToken, controller.getAll);
router.get('/:id', authenticateToken, orderIdValidation, handleValidationErrors, controller.getById);
router.post('/', authenticateToken, orderCreateValidation, handleValidationErrors, controller.create);
router.put('/:id/status', authenticateToken, orderStatusValidation, handleValidationErrors, controller.updateStatus);
router.delete('/:id', authenticateToken, orderIdValidation, handleValidationErrors, controller.delete);

module.exports = router;
