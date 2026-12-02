import { Router } from 'express';
import userController from './controller';
import { validateBody } from '../../middlewares/validate';
import { createUserV1Schema } from './validation';

const router = Router();

// define routes
router.route('/').get(userController.getAll).post(validateBody(createUserV1Schema), userController.createV1);

export default router;
