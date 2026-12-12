const { body, param, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array()
    });
  }
  next();
};

const orderCreateValidation = [
  body('userId')
    .isInt({ min: 1 }).withMessage('El ID de usuario debe ser un número entero válido'),
  body('items')
    .isArray({ min: 1 }).withMessage('Debe incluir al menos un ítem en la orden'),
  body('items.*.productId')
    .isInt({ min: 1 }).withMessage('El ID del producto debe ser un número entero válido'),
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('La cantidad debe ser un número entero mayor a 0')
];

const orderIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('El ID de la orden debe ser un número entero')
];

const orderStatusValidation = [
  param('id').isInt({ min: 1 }).withMessage('El ID de la orden debe ser un número entero'),
  body('status')
    .notEmpty().withMessage('El estado es obligatorio')
    .isIn(['pending', 'completed', 'cancelled']).withMessage('Estado inválido: pending, completed o cancelled')
];

module.exports = {
  orderCreateValidation,
  orderIdValidation,
  orderStatusValidation,
  handleValidationErrors
};
