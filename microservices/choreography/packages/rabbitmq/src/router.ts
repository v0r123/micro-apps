import { Channel, ConsumeMessage } from 'amqplib';
import { randomUUID } from 'crypto';
import { RabbitMQResponseImpl } from './response';
import { Exchange, Handler, NextFunction, RabbitMQRequest, RabbitMQResponse, RequestContext } from './types';

interface Route {
  pattern: string; // supports 'user.*' and '#'
  handlers: Handler[];
}

export interface RouterOptions {
  prefetch?: number;
  consumerTagPrefix?: string;
}

export class RabbitMQRouter<TBody = unknown> {
  private readonly routes: Route[] = [];
  private readonly globalMiddlewares: Handler[] = [];
  private readonly subRouters: Array<{ prefix: string; router: RabbitMQRouter }> = [];

  constructor(private readonly options: RouterOptions = {}) { }

  // ─── Middleware ───────────────────────────────────────────────

  use<TNewBody>(handler: Handler<TNewBody, any>): RabbitMQRouter<TNewBody>;
  use(prefix: string, router: RabbitMQRouter): this;
  use<TNewBody>(prefixOrHandler: string | Handler<TNewBody, any>, router?: RabbitMQRouter): this | RabbitMQRouter<TNewBody> {
    if (typeof prefixOrHandler === 'string' && router) {
      this.subRouters.push({ prefix: prefixOrHandler, router });
    } else {
      this.globalMiddlewares.push(prefixOrHandler as Handler);
    }
    return this as unknown as RabbitMQRouter<TNewBody>;
  }

  // ─── Route registration ───────────────────────────────────────
  on(pattern: string, ...handlers: Handler<TBody, any>[]): this;

  on<TNewBody>(
    pattern: string,
    validate: Handler<TNewBody, any>,
    ...handlers: Handler<TNewBody, any>[]
  ): this;

  on(pattern: string, ...handlers: Handler<any, any>[]): this;

  on(pattern: string, ...handlers: Handler<any, any>[]): this {
    this.routes.push({ pattern, handlers: handlers as any });
    return this;
  }
  // on(pattern: string, ...handlers: Handler<TBody, any>[]): this {
  //   this.routes.push({ pattern, handlers: handlers as any });
  //   return this;
  // }

  // ─── Message dispatch ─────────────────────────────────────────

  async dispatch(
    routingKey: string,
    channel: Channel,
    msg: ConsumeMessage
  ): Promise<boolean> {
    const req = this.buildRequest(routingKey, channel, msg);
    const res = new RabbitMQResponseImpl(
      channel,
      msg.properties.replyTo ?? '',
      msg.properties.correlationId ?? ''
    );

    try {
      await this.execute(routingKey, req, res);
      return true;
    } catch (err) {
      if (!res.sent) {
        await res.error(err instanceof Error ? err.message : 'Internal error');
      }
      return false;
    }
  }

  private async execute(
    routingKey: string,
    req: RabbitMQRequest,
    res: RabbitMQResponse
  ): Promise<void> {
    // Check sub-routers first
    for (const { prefix, router } of this.subRouters) {
      if (routingKey.startsWith(prefix)) {
        const subKey = routingKey.slice(prefix.length).replace(/^\./, '');
        const subReq = { ...req, routingKey: subKey };
        return router.execute(subKey, subReq, res);
      }
    }

    // Find matching route
    const route = this.routes.find((r) => this.matches(r.pattern, routingKey));
    if (!route) return;

    const handlers = [...this.globalMiddlewares, ...route.handlers];
    await this.runChain(handlers, req, res);
  }

  private async runChain(
    handlers: Handler[],
    req: RabbitMQRequest,
    res: RabbitMQResponse
  ): Promise<void> {
    let i = 0;

    const next: NextFunction = async (err?: Error) => {
      if (err) throw err;
      if (i < handlers.length) {
        await handlers[i++](req, res, next);
      }
    };

    await next();
  }

  // ─── Start consuming ──────────────────────────────────────────

  async listen<E extends Exchange>(
    channel: Channel,
    exchange: E,
    exchangeType: 'topic' | 'direct' = 'topic'
  ): Promise<string> {
    await channel.prefetch(this.options.prefetch ?? 1);
    await channel.assertExchange(exchange, exchangeType, { durable: true });

    const { queue } = await channel.assertQueue('', {
      exclusive: true,
      autoDelete: true,
    });

    const patterns = this.collectPatterns();
    for (const pattern of patterns) {
      await channel.bindQueue(queue, exchange, pattern);
    }

    const { consumerTag } = await channel.consume(
      queue,
      async (msg) => {
        if (!msg) return;
        const routingKey = msg.fields.routingKey;
        const ok = await this.dispatch(routingKey, channel, msg);
        ok ? channel.ack(msg) : channel.nack(msg, false, false);
      },
      {
        noAck: false,
        consumerTag: `${this.options.consumerTagPrefix ?? 'router'}-${randomUUID()}`,
      }
    );

    return consumerTag;
  }

  // ─── Helpers ──────────────────────────────────────────────────

  private collectPatterns(): string[] {
    const patterns = this.routes.map((r) => r.pattern);
    for (const { prefix } of this.subRouters) {
      patterns.push(`${prefix}.#`);
    }
    return patterns.length ? patterns : ['#'];
  }

  private matches(pattern: string, routingKey: string): boolean {
    const p = pattern.split('.');
    const k = routingKey.split('.');
    let pi = 0;
    let ki = 0;

    while (pi < p.length && ki < k.length) {
      if (p[pi] === '#') return true;
      if (p[pi] !== '*' && p[pi] !== k[ki]) return false;
      pi++;
      ki++;
    }

    return pi === p.length && ki === k.length;
  }

  private buildRequest(
    routingKey: string,
    _channel: Channel,
    msg: ConsumeMessage
  ): RabbitMQRequest {
    let body: unknown;
    try {
      body = JSON.parse(msg.content.toString());
    } catch {
      body = msg.content.toString();
    }

    let context: RequestContext = { userId: '' };
    try {
      const raw = msg.properties.headers?.['x-context'];
      if (raw) context = JSON.parse(raw as string);
    } catch { }

    return {
      body,
      correlationId: msg.properties.correlationId ?? '',
      headers: msg.properties.headers ?? {},
      timestamp: msg.properties.timestamp ?? Date.now(),
      exchange: msg.fields.exchange,
      routingKey,
      replyTo: msg.properties.replyTo,
      raw: msg,
      context,
    };
  }
}