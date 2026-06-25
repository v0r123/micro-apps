import express from "express";
import helmet from "helmet";
import { errorHandler } from "./core/errors";
import { globalRateLimiter } from "./core/middleware";
import { HttpCodes } from "@ms/types";
import { RabbitMQ } from '@ms/rabbitmq'
import { ordersRouter } from "./api/routers/orders.router";
 
export async function createApp() {

  const mq = RabbitMQ.getInstance({
    hostname: process.env.RABBITMQ_HOST ?? 'localhost',
    port: Number(process.env.RABBITMQ_PORT) || 5672,
    username: process.env.RABBITMQ_USERNAME ?? 'guest',
    password: process.env.RABBITMQ_PASSWORD ?? 'guest',
  });

  await mq.connect();

  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(globalRateLimiter);
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", code: HttpCodes.OK, timestamp: new Date().toISOString() });
  });


  app.use('/orders', ordersRouter);

  app.use(errorHandler);

  return app;
}