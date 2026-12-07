import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import {
  getApi, updateApi, deleteApi, updateChecks, addCheck, deleteCheck,
  updateApiSchema, updateChecksSchema, addCheckSchema,
} from '../controllers/apis.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/:id', validateObjectId('id'), getApi);
router.put('/:id', validateObjectId('id'), validate(updateApiSchema), updateApi);
router.delete('/:id', validateObjectId('id'), deleteApi);

router.put('/:id/checks', validateObjectId('id'), validate(updateChecksSchema), updateChecks);
router.post('/:id/checks', validateObjectId('id'), validate(addCheckSchema), addCheck);
router.delete('/:id/checks/:checkId', validateObjectId('id', 'checkId'), deleteCheck);

export default router;
