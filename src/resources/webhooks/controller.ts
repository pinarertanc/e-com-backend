import Stripe from 'stripe';
import logger from '../../common/logger';
import { STRIPE_ENDPOINT_SECRET } from '../../common/stripe';
import { Request, Response } from 'express';
import { upsertOrder, markOrderExpired, markOrderRefunded } from '../orders/store';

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

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      logger.info(`checkout.session.completed - session ${session.id}`);

      const order = upsertOrder(session.id, {
        userId: (session.metadata?.userId as string) ?? 'google-oauth2|115099880114970704071',
        customerEmail: session.customer_details?.email ?? null,
        amountTotal: session.amount_total,
        currency: session.currency,
        status: 'paid',
      });
      logger.info(`Order created/updated: ${order.id}`);
      break;
    }
    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session;
      logger.info(`checkout.session.expired — session ${session.id}`);
      markOrderExpired(session.id);
      break;
    }
    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId = typeof charge.payment_intent === 'string' ? charge.payment_intent : null;
      logger.info(`charge.refunded — paymentIntent ${paymentIntentId}`);

      if (paymentIntentId) {
        markOrderRefunded(paymentIntentId);
      }
      break;
    }

    default:
      logger.info(`Unhandled event type: ${event.type}`);
  }

  response.sendStatus(200);
};

export { receiveUpdates };
