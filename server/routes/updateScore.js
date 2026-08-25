import { Router } from 'express'
import {checkAuth} from "../utils/checkAuth.js";
import {updateScore} from "../controllers/updateScore.js";

const router = new Router();

// Update http://localhost:3002/api/game/update-score
router.post("/update-score", checkAuth, updateScore);

export default router;