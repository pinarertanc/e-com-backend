import logger from '../../common/logger';

export enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum ShippingStatus {
  NOT_SHIPPED = 'NOT_SHIPPED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
}

export interface Address {
  line1: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  checkoutSessionId: string;
  userId: string | null;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  address: Address;
  shippingStatus: ShippingStatus;
}

type OrderDocument = {
  id: string;
  checkoutSessionId: string;
  userId: string;
  status: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  address: Address;
  shippingStatus: string;
};

function toOrder(OrderDoc: OrderDocument): Order {
  return {
    id: OrderDoc.id,
    checkoutSessionId: OrderDoc.checkoutSessionId,
    userId: OrderDoc.userId,
    status: OrderDoc.status as OrderStatus,
    createdAt: OrderDoc.createdAt instanceof Date ? OrderDoc.createdAt : new Date(OrderDoc.createdAt),
    updatedAt: OrderDoc.updatedAt instanceof Date ? OrderDoc.updatedAt : new Date(OrderDoc.updatedAt),
    address: OrderDoc.address,
    shippingStatus: OrderDoc.shippingStatus as ShippingStatus,
  };
}

export type NewOrder = {
  checkoutSessionId: string;
  userId: string;
  status: OrderStatus;
  address: Address;
  shippingStatus: ShippingStatus;
};

export const createOrder = async (data: NewOrder): Promise<Order> => {
  const orderDoc = await db.orm.orders.create({
    checkoutSessionId: data.checkoutSessionId,
    userId: data.userId,
    status: data.status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    address: data.address,
    shippingStatus: 'NOT_SHIPPED',
  });

  logger.info(`Order created: ${orderDoc.id}`);

  return toOrder(orderDoc);
};

export const updateOrder = async (checkoutSessionId: string, status: OrderStatus): Promise<Order> => {
  const orderDoc = await db.orm.orders.where({ checkoutSessionId }).update({
    status: status,
    updatedAt: new Date().toISOString(),
  });

  if (!orderDoc) {
    throw new Error(`No order found for checkout session ${checkoutSessionId}`);
  }

  logger.info(`Order updated: ${orderDoc.id}`);

  return toOrder(orderDoc);
};

export const getAllOrders = async (): Promise<Order[]> => {
  const orderDocs = await db.orm.orders.all();
  return orderDocs.map(toOrder);
};

export const getOrderById = async (id: string): Promise<Order | null> => {
  const orderDoc = await db.orm.orders.where({ id }).first();
  return orderDoc ? toOrder(orderDoc) : null;
};

export const getOrdersByUserId = async (userId: string): Promise<Order[]> => {
  const orderDocs = await db.orm.orders.where({ userId }).all();
  return orderDocs.map(toOrder);
};
