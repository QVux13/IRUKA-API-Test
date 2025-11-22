import { Router } from 'express';
import * as progressController from '../controllers/progress.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get today's progress
router.get('/today', progressController.getTodayProgress);

// Get progress history
router.get('/history', progressController.getProgressHistory);

// Get statistics
router.get('/statistics', progressController.getStatistics);

// Get achievements
router.get('/achievements', progressController.getAchievements);

export default router;