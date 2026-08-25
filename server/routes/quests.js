import { Router } from 'express';
import { completeQuest } from '../controllers/quests.js';
import { checkAuth } from '../utils/checkAuth.js';

const router = new Router();

// POST: /api/quests/complete
router.post('/complete', checkAuth, completeQuest);

export default router;