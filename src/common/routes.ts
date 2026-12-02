import { Router } from 'express';

const router: Router = Router();

// import routes
import userRouterV1 from '../resources/users/routes';
import userRouterV2 from '../resources/users/routes.v2';
// Higher level routes definition
router.use('/v1/users', userRouterV1);
router.use('/v2/users', userRouterV2);
export default router;
