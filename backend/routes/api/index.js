import { Router } from 'express';
import userRoutes from './userRoutes.js';
import projectRoutes from './projectRoutes.js';
import taskRoutes from './taskRoutes.js';

const router = Router();

router.use('/users', userRoutes);
router.use('/projects', projectRoutes);
// task routes have full paths: /projects/:projectId/tasks and /tasks/:taskId
router.use('/', taskRoutes);

export default router;
