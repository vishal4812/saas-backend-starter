import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

export const generateToken = (userId: string, role: string): string => {
  return jwt.sign({ userId, role }, ENV.JWT_SECRET, { expiresIn: '7d' });
};
