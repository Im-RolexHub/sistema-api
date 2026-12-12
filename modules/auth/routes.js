const express = require('express');
const router = express.Router();
const controller = require('./controller');
const {
  authRegisterValidation,
  authLoginValidation,
  handleValidationErrors
} = require('./validation');
const { authenticateToken } = require('../core/authMiddleware');

router.post('/register', authRegisterValidation, handleValidationErrors, controller.register);
router.post('/login', authLoginValidation, handleValidationErrors, controller.login);
router.get('/me', authenticateToken, controller.me);

module.exports = router;
