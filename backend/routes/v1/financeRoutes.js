const express = require('express');
const router = express.Router();
const financeController = require('../../controllers/financeController');
const authMiddleware = require('../../middlewares/authMiddleware');
const requireIAM = require('../../middlewares/iamMiddleware'); 

router.use(authMiddleware);


router.post('/accounts', requireIAM('finance:manage'), financeController.createAccount);


router.get('/dashboard', requireIAM('finance:read'), financeController.getDashboard);


router.post('/invoices', requireIAM('invoice:create'), financeController.createInvoice);

router.get('/invoices', financeController.getInvoices); 


router.post('/payments', requireIAM('payment:create'), financeController.recordPayment);


router.post('/expenses', financeController.createExpense); 
router.get('/expenses', requireIAM('finance:read'), financeController.getExpenses);

module.exports = router;
