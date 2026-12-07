import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import {
  listProjects, createProject, getProject, updateProject, deleteProject,
  createProjectSchema, updateProjectSchema,
} from '../controllers/projects.controller.js';
import { listApis, createApi, createApiSchema } from '../controllers/apis.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', listProjects);
router.post('/', validate(createProjectSchema), createProject);
router.get('/:id', validateObjectId('id'), getProject);
router.put('/:id', validateObjectId('id'), validate(updateProjectSchema), updateProject);
router.delete('/:id', validateObjectId('id'), deleteProject);

router.get('/:projectId/apis', validateObjectId('projectId'), listApis);
router.post('/:projectId/apis', validateObjectId('projectId'), validate(createApiSchema), createApi);

export default router;
