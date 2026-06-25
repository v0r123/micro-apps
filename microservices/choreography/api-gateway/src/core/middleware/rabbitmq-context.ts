// middleware/rabbitmq-context.ts
import { Request, Response, NextFunction } from 'express';
import { RabbitMQ } from '@ms/rabbitmq';

export const withRabbitMQContext = (rabbitmq: RabbitMQ) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const originalPublish = rabbitmq.publish.bind(rabbitmq);

    rabbitmq.publish = (exchange, command, message, opts = {}) =>
      originalPublish(exchange, command, message, {
        ...opts,
        context: opts.context ?? (req.user ? {
          userId: req.user.sub,
          role: req.user.isRoot ? 'root' : 'user',
        } : undefined),
      });

    next();
  };