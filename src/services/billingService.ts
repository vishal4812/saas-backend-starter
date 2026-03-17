import Stripe from 'stripe';
import prisma from '../config/db';
import { ENV } from '../config/env';

const stripe = new Stripe(ENV.STRIPE_SECRET_KEY);

export const createCustomer = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  if (user.stripeCustomerId) return { stripeCustomerId: user.stripeCustomerId };

  const customer = await stripe.customers.create({ email: user.email, name: user.name });

  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  });

  return { stripeCustomerId: customer.id };
};

export const createSubscription = async (userId: string, priceId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  if (!user.stripeCustomerId) throw new Error('Create a Stripe customer first');

  const subscription = await stripe.subscriptions.create({
    customer: user.stripeCustomerId,
    items: [{ price: priceId }],
    payment_behavior: 'default_incomplete',
    expand: ['latest_invoice.payment_intent'],
  });

  await prisma.subscription.create({
    data: {
      userId,
      stripeSubscriptionId: subscription.id,
      status: subscription.status,
      plan: priceId,
    },
  });

  return { subscriptionId: subscription.id, status: subscription.status };
};

export const cancelSubscription = async (userId: string, subscriptionId: string) => {
  const sub = await prisma.subscription.findFirst({
    where: { userId, stripeSubscriptionId: subscriptionId },
  });
  if (!sub) throw new Error('Subscription not found');

  await stripe.subscriptions.cancel(subscriptionId);

  await prisma.subscription.update({
    where: { id: sub.id },
    data: { status: 'canceled' },
  });

  return { message: 'Subscription canceled' };
};

export const handleWebhook = async (payload: Buffer, sig: string) => {
  const event = stripe.webhooks.constructEvent(payload, sig, ENV.STRIPE_WEBHOOK_SECRET);

  switch (event.type) {
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      await prisma.subscription.updateMany({
        where: { stripeSubscriptionId: subscription.id },
        data: { status: subscription.status },
      });
      break;
    }
    default:
      break;
  }

  return { received: true };
};
