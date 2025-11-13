const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// User routes
router.post('/', protect, orderController.createOrder);
router.get('/my-orders', protect, orderController.getMyOrders);
router.get('/:id', protect, orderController.getOrderById);

// Admin routes
router.get('/admin/orders', protect, admin, orderController.getAllOrders);
router.put('/admin/orders/:id', protect, admin, orderController.updateOrderStatus);

module.exports = router;
