
import { validate, defineHandler, Microservices } from "@ms/rabbitmq";
import { createOrderSchema } from '../schemas/orders';
import { KafkaClient } from "@ms/kafka";

export const createOrderHandler = (kafka: KafkaClient) => defineHandler(
    validate(createOrderSchema),
    async (req, res) => {
        console.log('[orders-service] received:', req.body);

        await new Promise(r => setTimeout(r, 100));

        const orders = {
            orderId: `ord_${Date.now()}`,
            status: 'confirmed',
            items: (req.body as any).items ?? [],
            createdAt: new Date().toISOString(),
        };

        await res.json(orders);
        await kafka.emit(Microservices.orders, 'orders.created', orders);
    }
);