import { Router } from 'express';
import { checkAuth } from '../utils/checkAuth.js';
import { createOrder, verifyPayment } from '../controllers/tonPayment.js';

const router = new Router();

// POST /api/ton/create-order
router.post('/create-order', checkAuth, createOrder);

// POST /api/ton/verify-payment
router.post('/verify-payment', checkAuth, verifyPayment);

export default router;
