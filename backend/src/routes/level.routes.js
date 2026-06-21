import express from 'express';
import { getAllLevels, getLevelByNumber, submitLevelSolution } from '../controllers/level.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Tüm seviye rotaları korumalıdır (kullanıcı giriş yapmış olmalı)
router.use(protect);

router.get('/', getAllLevels);
router.get('/:levelNumber', getLevelByNumber);
router.post('/:levelNumber/submit', submitLevelSolution);

export default router;
