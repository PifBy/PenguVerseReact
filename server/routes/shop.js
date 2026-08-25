import { Router } from 'express';
import { checkAuth } from '../utils/checkAuth.js';
import { buyPenguin, buyEpicBox } from '../controllers/shop.js';

const router = new Router();

// POST: http://localhost:3002/api/shop/buy-box
router.post('/buy-box', checkAuth, buyPenguin);

// POST: http://localhost:3002/api/shop/buy-epic-box
router.post('/buy-epic-box', checkAuth, buyEpicBox);

export default router;