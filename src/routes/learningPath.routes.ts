import { Router } from 'express';
import * as pathController from '../controllers/learningPath.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get next lesson recommendation
router.get('/next-lesson', pathController.getNextLesson);

// Get learning path overview
router.get('/overview', pathController.getLearningPathOverview);

export default router;