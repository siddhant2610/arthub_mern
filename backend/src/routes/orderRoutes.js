// src/routes/orderRoutes.js

const express = require('express');

const router = express.Router();

const orderController = require('../controllers/orderController');

const auth = require('../middleware/auth');



 

router.get('/', auth,orderController.listOrders);

// POST /api/v1/orders/checkout

router.post('/checkout', auth, orderController.createOrder);


 

// GET /api/v1/orders/:id

router.get('/:id', auth, orderController.getOrder);


 

// PUT /api/v1/orders/:id/status  (artist/admin)

router.put('/:id/status', auth, orderController.updateOrderStatus);


 

module.exports = router;