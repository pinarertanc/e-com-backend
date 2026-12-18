import { Request, Response } from 'express';
import { getAllOrders, getOrderById, getOrdersByUserId } from './store';

const getMyOrders = async (req: Request, res: Response) => {
  const userId = req.auth?.payload?.sub;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized — missing user identity' });
    return;
  }
  const userOrders = await getOrdersByUserId(userId as string);
  res.status(200).json(userOrders);
};

const getOneById = async (req: Request, res: Response) => {
  const userId = req.auth?.payload?.sub;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized — missing user identity' });
    return;
  }

  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const order = await getOrderById(id);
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
  const orders = await getAllOrders();
  res.status(200).json(orders);
};

export { getMyOrders, getOneById, listAll };
