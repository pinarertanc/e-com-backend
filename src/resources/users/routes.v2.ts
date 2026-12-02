import { Router } from 'express';
import userController from './controller';
import { validateBody } from '../../middlewares/validate';
import { createUserV2Schema } from './validation';

const router = Router();

// define routes
router.route('/').post(validateBody(createUserV2Schema), userController.createV2);

export default router;
