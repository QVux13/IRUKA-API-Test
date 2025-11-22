import { Router } from 'express';
import * as sessionController from '../controllers/session.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Start new session
router.post('/start', sessionController.startSession);

// Log activity during session
router.post('/:id/activity-log', sessionController.logActivity);

// Finish session
router.post('/:id/finish', sessionController.finishSession);

// Get session details
router.get('/:id', sessionController.getSessionDetails);

export default router;