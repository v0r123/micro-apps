import "dotenv/config";
import { env } from './core/env';
import { Exchange, RabbitMQ } from '@ms/rabbitmq'
import { KafkaClient } from "@ms/kafka";
import { createRabbitRouter } from './rabbit-mq'
import { createKafkaRouter } from "./kafka";

export async function createApp() {

  const mq = RabbitMQ.getInstance({
    hostname: env.RABBITMQ_HOST,
    port: env.RABBITMQ_PORT,
    username: env.RABBITMQ_USERNAME,
    password: env.RABBITMQ_PASSWORD,
  });

  const kafka = KafkaClient.getInstance({
    groupId: env.MICRO,
    brokers: [env.KAFKA_HOST]
  });

  await mq.connect();
  await kafka.connect();

  const ch = mq.getRawChannel();
  createRabbitRouter(kafka).listen(ch, `${env.MICRO}_exchange` as Exchange);
  // createKafkaRouter(kafka);
}

createApp().catch(console.error);