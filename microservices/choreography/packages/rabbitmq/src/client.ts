import amqplib, { Channel, ConsumeMessage } from 'amqplib';
import { randomUUID } from 'crypto';
import {
  BindingKeys,
  CommandsOf,
  Exchange,
  EventsOf,
  PublishOptions,
  RollbackKey,
  RollbackOf,
} from './types';

interface ConnectOptions {
  hostname?: string;
  port?: number;
  username?: string;
  password?: string;
  heartbeat?: number;
  reconnectInterval?: number;
}

export class RabbitMQ {
  private static instance: RabbitMQ;
  private connection: amqplib.ChannelModel | null = null;
  private channel: Channel | null = null;
  private reconnectInterval: number;

  private constructor(private readonly opts: ConnectOptions = {}) {
    this.reconnectInterval = opts.reconnectInterval ?? 5000;
  }

  static getInstance(opts?: ConnectOptions): RabbitMQ {
    if (!this.instance) this.instance = new RabbitMQ(opts);
    return this.instance;
  }

  // ─── Connection ───────────────────────────────────────────────

  async connect(): Promise<void> {
    if (this.connection) return;
    try {
      this.connection = await amqplib.connect({
        hostname: this.opts.hostname ?? 'localhost',
        port: this.opts.port ?? 5672,
        username: this.opts.username ?? 'guest',
        password: this.opts.password ?? 'guest',
        heartbeat: this.opts.heartbeat ?? 60,
      });
      this.connection.on('error', (err) => this.reconnect(err));
      this.connection.on('close', () => this.reconnect());
      this.channel = await this.connection.createChannel();
      console.log('[RabbitMQ] Connected');
    } catch (err) {
      console.error('[RabbitMQ] Connection failed:', err);
      await this.reconnect(err as Error);
    }
  }

  private getChannel(): Channel {
    if (!this.channel) throw new Error('[RabbitMQ] Not connected');
    return this.channel;
  }

  private async reconnect(err?: Error): Promise<void> {
    console.error('[RabbitMQ] Reconnecting:', err?.message ?? 'closed');
    await this.close();
    setTimeout(() => this.connect(), this.reconnectInterval);
  }

  async close(): Promise<void> {
    try { await this.channel?.close(); } catch { }
    try { await this.connection?.close(); } catch { }
    this.channel = null;
    this.connection = null;
  }

  // ─── API Gateway → МС: команда с ожиданием ответа ────────────
  // Использует CommandsOf<E> — настоящее время ('orders.create')

  async publish<E extends Exchange, TReq, TRes>(
    exchange: E,
    command: CommandsOf<E>,
    message: TReq,
    opts: PublishOptions = {}
  ): Promise<TRes> {
    const ch = this.getChannel();
    await ch.assertExchange(exchange, 'topic', { durable: true });

    const correlationId = opts.correlationId ?? randomUUID();
    const timeout = opts.timeout ?? 10_000;
    const { queue: replyTo } = await ch.assertQueue('', { exclusive: true });

    const responsePromise = new Promise<TRes>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`[RabbitMQ] Timeout on ${command}`)),
        timeout
      );
      ch.consume(replyTo, (msg) => {
        if (!msg || msg.properties.correlationId !== correlationId) return;
        clearTimeout(timer);
        ch.deleteQueue(replyTo).catch(() => { });
        const parsed = JSON.parse(msg.content.toString());
        if (parsed.error) {
          try {
            const errData = JSON.parse(parsed.error);
            const rpcErr = new Error(errData.message ?? parsed.error) as any;
            rpcErr.rpcError = errData; // { name, issues } или что угодно
            reject(rpcErr);
          } catch {
            reject(new Error(parsed.error));
          }
          return;
        }
        else resolve(parsed.data as TRes);
      }, { noAck: true });
    });

    ch.publish(exchange, command as string, Buffer.from(JSON.stringify(message)), {
      correlationId,
      replyTo,
      persistent: opts.persistent ?? true,
      timestamp: Date.now(),
      priority: opts.priority,
      appId: process.env.SERVICE_NAME,
      headers: {
        ...opts.headers,
        ...(opts.context ? { 'x-context': JSON.stringify(opts.context) } : {}),
      },
    });

    return responsePromise;
  }

  // ─── МС → (rollback через RabbitMQ): fire-and-forget ─────────
  // Использует RollbackOf<EventsOf<E>> — для отката через RabbitMQ

  async emitRollback<E extends Exchange, TReq>(
    exchange: E,
    rollbackKey: RollbackOf<EventsOf<E>>,
    message: TReq,
  ): Promise<void> {
    const ch = this.getChannel();
    await ch.assertExchange(exchange, 'topic', { durable: true });
    ch.publish(exchange, rollbackKey as string, Buffer.from(JSON.stringify(message)), {
      correlationId: randomUUID(),
      persistent: true,
      timestamp: Date.now(),
      appId: process.env.SERVICE_NAME,
    });
  }

  // ─── Subscribe: МС слушает команды ───────────────────────────

  async subscribe<TMsg>(
    exchange: Exchange,
    bindingKeys: BindingKeys,
    handler: (msg: TMsg, correlationId: string, raw: ConsumeMessage) => Promise<boolean>,
    opts: { prefetch?: number; consumerTag?: string } = {}
  ): Promise<string> {
    const ch = this.getChannel();
    await ch.prefetch(opts.prefetch ?? 1);
    await ch.assertExchange(exchange, 'topic', { durable: true });

    const { queue } = await ch.assertQueue('', { exclusive: true, autoDelete: true });
    for (const key of bindingKeys) {
      await ch.bindQueue(queue, exchange, key);
    }

    const { consumerTag } = await ch.consume(queue, async (raw) => {
      if (!raw) return;
      try {
        const msg = JSON.parse(raw.content.toString()) as TMsg;
        const ok = await handler(msg, raw.properties.correlationId ?? '', raw);
        ok ? ch.ack(raw) : ch.nack(raw, false, true);
      } catch (err) {
        console.error('[RabbitMQ] Handler error:', err);
        ch.nack(raw, false, false);
      }
    }, { noAck: false, consumerTag: opts.consumerTag ?? `consumer-${randomUUID()}` });

    return consumerTag;
  }

  getRawChannel(): Channel {
    return this.getChannel();
  }
}