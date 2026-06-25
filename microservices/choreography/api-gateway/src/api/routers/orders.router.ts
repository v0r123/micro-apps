import { Router, Request, Response } from 'express';
import { Microservices, RabbitMQ } from '@ms/rabbitmq';
import { HttpCodes } from '@ms/types';
import { authenticate } from '../../core/middleware';
import { withRabbitMQContext } from '../../core/middleware/rabbitmq-context';

const router = Router();

const rabbitmq = RabbitMQ.getInstance();

// router.use(authenticate);           // 1. parse JWT → req.user
// router.use(withRabbitMQContext(rabbitmq)); // 2. read req.user → context

// POST /orders
router.post('/', async (req: Request, res: Response, next) => {
  rabbitmq.publish(
    Microservices.orders,
    'orders.create',
    req.body,
    { timeout: 5000 }
  ).then((result) => {
    res.status(201).json(result);
  }).catch(next)
});

router.get('/:id', async (req: Request, res: Response, next) => {
  rabbitmq.publish(
    Microservices.orders,
    'orders.list',
    req.body,
    { timeout: 5000 }
  ).then((result) => {
    res.status(HttpCodes.OK).json(result);
  }).catch(next)
});

// GET /orders/health
router.get('/health', (_req, res) => {
  res.json({ queue: 'order_exchange', status: 'ok' });
});

export { router as ordersRouter };