const express = require('express');
const router = express.Router();
const controller = require('./controller');
const {
  productCreateValidation,
  productUpdateValidation,
  productIdValidation,
  handleValidationErrors
} = require('./validation');
const { authenticateToken } = require('../core/authMiddleware');

// Todas las rutas de productos requieren autenticación JWT
router.get('/', authenticateToken, controller.getAll);
router.get('/:id', authenticateToken, productIdValidation, handleValidationErrors, controller.getById);
router.post('/', authenticateToken, productCreateValidation, handleValidationErrors, controller.create);
router.put('/:id', authenticateToken, productUpdateValidation, handleValidationErrors, controller.update);
router.delete('/:id', authenticateToken, productIdValidation, handleValidationErrors, controller.delete);

module.exports = router;
