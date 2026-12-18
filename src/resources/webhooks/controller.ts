import Stripe from 'stripe';
import logger from '../../common/logger';
import { STRIPE_ENDPOINT_SECRET } from '../../common/stripe';
import { Request, Response } from 'express';
import { ShippingStatus, OrderStatus, createOrder, Address } from '../orders/store';

const receiveUpdates = async (request: Request, response: Response) => {
  let event: Stripe.Event;
  logger.info('receiveUpdates');

  if (STRIPE_ENDPOINT_SECRET) {
    const signature = request.headers['stripe-signature'];

    if (!signature) {
      logger.error('stripe signature is missin from the request');
      return response.sendStatus(404);
    }

    try {
      event = Stripe.webhooks.constructEvent(request.body, signature, STRIPE_ENDPOINT_SECRET);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknow error';
      logger.error(`webhook signature erification failed : ${message}`);
      return response.sendStatus(400);
    }
  } else {
    event = request.body as Stripe.Event;
    logger.warn('No STRIPE_WEBHOOK-SECRET set - skipping signature erification (not safe for production)');
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        logger.info(`checkout.session.completed - session ${session.id}`);

        const userId = session.metadata?.userId;
        if (!userId) {
          throw new Error(`Checkout session ${session.id} is missing userId`);
        }

        const rawAddress = session.metadata?.address;
        if (!rawAddress) {
          throw new Error(`Checkout session ${session.id} is missing address`);
        }

        const parsedAddress = JSON.parse(rawAddress) as Address;

        const order = await createOrder({
          userId,
          checkoutSessionId: session.id,
          status: OrderStatus.PAID,
          address: parsedAddress,
          shippingStatus: ShippingStatus.NOT_SHIPPED,
        });
        logger.info(`Order created/updated: ${order.id}`);
        break;
      }

      default:
        logger.info(`Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknow error';
    logger.error(`webhook persistance failed : ${message}`);
    return response.sendStatus(500);
  }
  response.sendStatus(200);
};

export { receiveUpdates };
