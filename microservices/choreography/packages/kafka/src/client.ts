import { Kafka, Producer, Consumer, KafkaConfig, EachMessagePayload } from 'kafkajs';
import { randomUUID } from 'crypto';
import {
  Exchange,
  EventsOf,
  KafkaTopic,
  KafkaPublishOptions,
  RollbackOf,
} from '@ms/rabbitmq';

interface KafkaConnectOptions {
  brokers: string[];
  clientId?: string;
  groupId?: string;
}

export class KafkaClient {
  private static instance: KafkaClient;
  private kafka: Kafka;
  private producer: Producer | null = null;
  private consumers: Consumer[] = [];
  private groupId: string;

  private constructor(private readonly opts: KafkaConnectOptions) {
    this.groupId = opts.groupId ?? `service-${randomUUID()}`;
    this.kafka = new Kafka({
      clientId: opts.clientId ?? process.env.SERVICE_NAME ?? 'ms-client',
      brokers: opts.brokers,
    });
  }

  static getInstance(opts?: KafkaConnectOptions): KafkaClient {
    if (!this.instance) {
      if (!opts) throw new Error('[Kafka] opts required on first call');
      this.instance = new KafkaClient(opts);
    }
    return this.instance;
  }

  // ─── Connection ───────────────────────────────────────────────

  async connect(): Promise<void> {
    this.producer = this.kafka.producer();
    await this.producer.connect();
    console.log('[Kafka] Producer connected');
  }

  async close(): Promise<void> {
    await this.producer?.disconnect();
    for (const c of this.consumers) await c.disconnect();
    this.consumers = [];
    console.log('[Kafka] Disconnected');
  }

  // ─── МС → МС: публикация события (прошедшее время) ──────────
  // topic = exchange name ('order_exchange')
  // event = 'orders.created', 'payment.failed' ...

  async emit<E extends Exchange, TPayload>(
    topic: E,
    event: EventsOf<E> | RollbackOf<EventsOf<E>>,
    payload: TPayload,
    opts: KafkaPublishOptions = {}
  ): Promise<void> {
    if (!this.producer) throw new Error('[Kafka] Not connected');

    await this.producer.send({
      topic,
      messages: [{
        key: opts.key ?? randomUUID(),
        value: JSON.stringify({
          event,
          data: payload,
          timestamp: Date.now(),
          serviceId: process.env.SERVICE_NAME,
        }),
        headers: opts.headers,
        partition: opts.partition,
      }],
    });
  }

  // ─── Подписка на события конкретного exchange ─────────────────

  async on<E extends Exchange, TPayload>(
    topic: E,
    event: EventsOf<E> | RollbackOf<EventsOf<E>> | '*',
    handler: (payload: TPayload, meta: { event: string; timestamp: number }) => Promise<void>,
    opts: { fromBeginning?: boolean; groupId?: string } = {}
  ): Promise<void> {
    const consumer = this.kafka.consumer({
      groupId: opts.groupId ?? this.groupId,
    });

    await consumer.connect();
    await consumer.subscribe({ topic, fromBeginning: opts.fromBeginning ?? false });

    await consumer.run({
      eachMessage: async ({ message }: EachMessagePayload) => {
        if (!message.value) return;

        try {
          const parsed = JSON.parse(message.value.toString()) as {
            event: string;
            data: TPayload;
            timestamp: number;
          };

          // Фильтруем по event если не wildcard
          if (event !== '*' && parsed.event !== event) return;

          await handler(parsed.data, { event: parsed.event, timestamp: parsed.timestamp });
        } catch (err) {
          console.error('[Kafka] Handler error:', err);
        }
      },
    });

    this.consumers.push(consumer);
  }

  // ─── Подписка на несколько топиков сразу ─────────────────────

  async onMany<TPayload>(
    topics: Exchange[],
    handler: (
      payload: TPayload,
      meta: { topic: string; event: string; timestamp: number }
    ) => Promise<void>,
    opts: { fromBeginning?: boolean; groupId?: string } = {}
  ): Promise<void> {
    const consumer = this.kafka.consumer({
      groupId: opts.groupId ?? this.groupId,
    });

    await consumer.connect();

    for (const topic of topics) {
      await consumer.subscribe({ topic, fromBeginning: opts.fromBeginning ?? false });
    }

    await consumer.run({
      eachMessage: async ({ topic, message }: EachMessagePayload) => {
        if (!message.value) return;
        try {
          const parsed = JSON.parse(message.value.toString()) as {
            event: string;
            data: TPayload;
            timestamp: number;
          };
          await handler(parsed.data, { topic, event: parsed.event, timestamp: parsed.timestamp });
        } catch (err) {
          console.error('[Kafka] Handler error:', err);
        }
      },
    });

    this.consumers.push(consumer);
  }
}