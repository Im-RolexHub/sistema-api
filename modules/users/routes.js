const express = require('express');
const router = express.Router();
const controller = require('./controller');
const {
  userCreateValidation,
  userUpdateValidation,
  userIdValidation,
  handleValidationErrors
} = require('./validation');
const { authenticateToken } = require('../core/authMiddleware');

// Rutas públicas
router.post('/', userCreateValidation, handleValidationErrors, controller.create);

// Rutas protegidas (requieren token)
router.get('/', authenticateToken, controller.getAll);
router.get('/:id', authenticateToken, userIdValidation, handleValidationErrors, controller.getById);
router.put('/:id', authenticateToken, userUpdateValidation, handleValidationErrors, controller.update);
router.delete('/:id', authenticateToken, userIdValidation, handleValidationErrors, controller.delete);

module.exports = router;
