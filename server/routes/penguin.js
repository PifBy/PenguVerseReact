import { Router } from 'express';
import { checkAuth } from '../utils/checkAuth.js';
import {getInventory, setActivePenguin} from '../controllers/penguin.js';

const router = new Router();

// GET http://localhost:3002/api/penguin/my
router.get('/my', checkAuth, getInventory);

// POST http://localhost:3002/api/penguin/set-active
router.post('/set-active', checkAuth, setActivePenguin);

export default router;