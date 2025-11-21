import { Router } from 'express';
import * as childController from '../controllers/child.controller';
import { authenticate, authorizeParent } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication and parent role
router.use(authenticate);
router.use(authorizeParent);

// CRUD operations
router.post('/', childController.createChild);
router.get('/', childController.getChildren);
router.get('/:id', childController.getChildById);
router.put('/:id', childController.updateChild);
router.delete('/:id', childController.deleteChild);

export default router;