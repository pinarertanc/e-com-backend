import { Request, Response } from 'express';
import { getAllOrders, getOrderById, getOrdersByUserId } from './store';

/**
 * Orders controller.
 *
 * NOTE: Orders are CREATED by the Stripe webhook (`checkout.session.completed`),
 * NOT by a POST endpoint. This controller only provides read access.
 *
 * Auth0 `checkJwt` middleware populates `req.auth.payload.sub` with the user id.
 */

const getMyOrders = async (req: Request, res: Response) => {
  const userId = req.auth?.payload?.sub;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized — missing user identity' });
    return;
  }
  const orders = getOrdersByUserId(userId as string);
  res.status(200).json(orders);
};

const getOneById = async (req: Request, res: Response) => {
  const userId = req.auth?.payload?.sub;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized — missing user identity' });
    return;
  }

  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const order = getOrderById(id);
  if (!order) {
    res.status(404).json({ error: 'Order is not found' });
    return;
  }

  if (order?.userId !== userId) {
    res.status(404).json({ error: 'Forbidden' });
    return;
  }
  res.status(200).json(order);
};

const listAll = async (_req: Request, res: Response) => {
  const orders = getAllOrders();
  res.status(200).json(orders);
};

export { getMyOrders, getOneById, listAll };
