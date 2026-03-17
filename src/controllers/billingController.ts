import { Request, Response, NextFunction } from 'express';
import * as billingService from '../services/billingService';
import { AuthRequest } from '../middleware/authMiddleware';

export const createCustomer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await billingService.createCustomer(req.user!.userId);
    res.json({ message: 'Stripe customer created', ...result });
  } catch (err) {
    next(err);
  }
};

export const createSubscription = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { priceId } = req.body;
    const result = await billingService.createSubscription(req.user!.userId, priceId);
    res.json({ message: 'Subscription created', ...result });
  } catch (err) {
    next(err);
  }
};

export const cancelSubscription = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { subscriptionId } = req.body;
    const result = await billingService.cancelSubscription(req.user!.userId, subscriptionId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const webhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sig = req.headers['stripe-signature'] as string;
    const result = await billingService.handleWebhook(req.body as Buffer, sig);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
