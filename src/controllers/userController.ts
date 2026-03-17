import { Response, NextFunction } from 'express';
import * as userService from '../services/userService';
import { AuthRequest } from '../middleware/authMiddleware';

export const getUsers = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await userService.getAllUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

export const getUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await userService.getUserById(req.params['id'] as string);
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params['id'] as string;
    if (req.user!.role !== 'ADMIN' && req.user!.userId !== id) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }
    const user = await userService.updateUser(id, req.body);
    res.json({ message: 'User updated', user });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await userService.deleteUser(req.params['id'] as string);
    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};
