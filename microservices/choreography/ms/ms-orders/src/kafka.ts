import { KafkaClient } from "@ms/kafka";

export function createKafkaRouter(kafka: KafkaClient) {
    kafka.on('payments_exchange', 'payments.failed', async (payload, meta) => {
        console.log('Receive:', payload, meta)
    })

    return kafka;
}

