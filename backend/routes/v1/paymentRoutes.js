const express = require('express');
const router = express.Router();
const paymentController = require('../../controllers/Payment/paymentController');
const authMiddleware = require('../../middlewares/authMiddleware');


router.post('/webhook/:provider', paymentController.webhook); 


router.use(authMiddleware);


router.get('/products', paymentController.getProducts);


router.post('/orders', paymentController.createOrder);
router.get('/orders', paymentController.getUserOrders);


router.post('/payments/create', paymentController.createPayment);
router.post('/payments/verify', paymentController.verifyPayment);


router.get('/subscriptions', paymentController.getSubscriptions);
router.get('/invoices', paymentController.getInvoices);

module.exports = router;
