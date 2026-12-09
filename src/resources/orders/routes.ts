import { Router } from 'express';
import { checkJwt, requireAdmin } from '../../common/auth';
import { getMyOrders, getOneById, listAll } from './controller';

const router = Router();

router.get('/', checkJwt, getMyOrders);

router.get('/all', checkJwt, requireAdmin, listAll);

router.get('/:id', checkJwt, getOneById);

export { router as ordersRouter };
