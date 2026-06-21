import express from 'express';
import { register, login, getMe, completeQuiz, purchaseHint } from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/complete-quiz', protect, completeQuiz);
router.post('/purchase-hint', protect, purchaseHint);

export default router;
