import { Request, Response, NextFunction } from 'express';
import { users } from './data';
import { CreateUserV1Input, CreateUserV2Input } from './validation';

const getAll = (req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

const createV1 = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, email } = req.body as CreateUserV1Input;

    return res.status(201).json({
      username,
      email,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

const createV2 = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, surname, email } = req.body as CreateUserV2Input;

    return res.status(201).json({
      name,
      surname,
      email,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAll,
  createV1,
  createV2,
};
