import { Router } from 'express';
import { createCustomer, createSubscription, cancelSubscription, webhook } from '../controllers/billingController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * /billing/create-customer:
 *   post:
 *     summary: Create a Stripe customer for the logged-in user
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stripe customer created
 */
router.post('/create-customer', authenticate, createCustomer);

/**
 * @swagger
 * /billing/create-subscription:
 *   post:
 *     summary: Create a Stripe subscription
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [priceId]
 *             properties:
 *               priceId: { type: string, example: price_xxx }
 *     responses:
 *       200:
 *         description: Subscription created
 */
router.post('/create-subscription', authenticate, createSubscription);

/**
 * @swagger
 * /billing/cancel-subscription:
 *   post:
 *     summary: Cancel a Stripe subscription
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subscriptionId]
 *             properties:
 *               subscriptionId: { type: string, example: sub_xxx }
 *     responses:
 *       200:
 *         description: Subscription canceled
 */
router.post('/cancel-subscription', authenticate, cancelSubscription);

/**
 * @swagger
 * /billing/webhook:
 *   post:
 *     summary: Stripe webhook handler
 *     tags: [Billing]
 *     responses:
 *       200:
 *         description: Webhook received
 */
router.post('/webhook', webhook);

export default router;
