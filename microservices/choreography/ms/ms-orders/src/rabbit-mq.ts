import { logger, RabbitMQRouter } from "@ms/rabbitmq";
import { createOrderHandler } from "./handlers/create-orders";
import { KafkaClient } from "@ms/kafka";
import { listOrderHandler } from "./handlers/list-orders";

export function createRabbitRouter(kafka: KafkaClient) {
    const router = new RabbitMQRouter({ prefetch: 5, consumerTagPrefix: 'orders-svc' });

    router
        .use(logger())
        .on('orders.create', ...createOrderHandler(kafka))
        .on('orders.list', ...listOrderHandler(kafka))

    return router;
}

