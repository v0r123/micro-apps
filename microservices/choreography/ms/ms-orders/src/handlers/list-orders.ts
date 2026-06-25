
import { validate, defineHandler } from "@ms/rabbitmq";
import { listOrderSchema } from '../schemas/orders';
import { KafkaClient } from "@ms/kafka";

export const listOrderHandler = (kafka: KafkaClient) => defineHandler(
    validate(listOrderSchema),
    async (req, res) => {
        console.log('[orders-service] received:', req.body);

        await new Promise(r => setTimeout(r, 100));

        const list = [...Array(5)].map(((id) => ({
            id,
            status: 'confirmed',
            createdAt: new Date().toISOString(),
        })));

        await res.json(list);
    }
);