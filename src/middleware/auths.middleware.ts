import { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app.error';
import { Jwt } from '../lib/jwt.lib';

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : undefined;
  const token = req.cookies?.accessToken ?? bearer;

  if (!token) throw new AppError(401, 'Unauthorized');

  const payload = (await Jwt.verify(token, process.env.JWT_SECRET_KEY as string)) as {
    id: string;
    role: string;
  };

  // user yang login disimpan di res.locals.payload, dibaca controller lewat const { payload } = res.locals
  res.locals.payload = { id: payload.id, role: payload.role };
  next();
};

// roles dikirim dalam bentuk array, contoh: authorize(["DRIVER", "WORKER"])
export const authorize =
  (roles: string[]) =>
  (_: Request, res: Response, next: NextFunction) => {
    const { payload } = res.locals;

    if (!payload || !roles.includes(payload.role))
      throw new AppError(403, 'Forbidden: insufficient permission');
    next();
  };