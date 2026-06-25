import { ConsumeMessage } from 'amqplib';

// ─── Past tense ───────────────────────────────────────────────────

type IrregularPast = {
  cancel: 'cancelled';
  fail: 'failed';
  auth: 'authenticated';
  read: 'read';
  'refresh-token': 'refresh-token-refreshed';
};

type PastTense<T extends string> = T extends keyof IrregularPast
  ? IrregularPast[T]
  : T extends `${infer Root}e`
  ? `${Root}ed`
  : `${T}ed`;

// ─── Microservices ────────────────────────────────────────────────

const MICROSERVICES = [
  'orders',
  'payments',
  'aggregators',
  'notifications',
  'identities',
  'compensations'
] as const;

export type Microservice = typeof MICROSERVICES[number];
export type Exchange = `${Microservice}_exchange`;

export const Microservices = Object.fromEntries(
  MICROSERVICES.map(m => [m, `${m}_exchange`])
) as { [M in Microservice]: `${M}_exchange` };

type MicroserviceVerbs = Record<Microservice, string> & {
  orders: 'create' | 'cancel' | 'confirm' | 'fail' | 'list';
  payments: 'create' | 'fail' | 'refund' | 'list';
  aggregators: 'reserve' | 'release' | 'fail';
  notifications: 'send' | 'fail';
  identities: 'register' | 'verify' | 'auth' | 'fail';
  compensations: 'create' | 'complete' | 'fail';
};

// ─── RabbitMQ: команды (настоящее время) — api-gateway → МС ──────
// Формат: 'orders.create', 'payment.refund'

type CommandMap = {
  [M in Microservice as `${M}_exchange`]: `${M}.${MicroserviceVerbs[M]}`;
};

export type CommandKey = CommandMap[keyof CommandMap];

export type CommandsOf<E extends Exchange> = E extends keyof CommandMap
  ? CommandMap[E]
  : never;

// ─── Kafka: события (прошедшее время) — МС → МС ──────────────────
// Формат: 'orders.created', 'payment.failed'

type EventMap = {
  [M in Microservice as `${M}_exchange`]: `${M}.${PastTense<MicroserviceVerbs[M]>}`;
};

export type RoutingKey = EventMap[keyof EventMap];
export type RollbackKey = `${RoutingKey}.rollback`;
export type BindingKeys = RoutingKey[];

export type EventsOf<E extends Exchange> = E extends keyof EventMap
  ? EventMap[E]
  : never;

export type RollbackOf<R extends RoutingKey> = `${R}.rollback`;

export type ExchangeOf<R extends RoutingKey> = {
  [E in keyof EventMap]: R extends EventMap[E] ? E : never;
}[keyof EventMap];

// ─── Kafka topic = exchange name ──────────────────────────────────

export type KafkaTopic = Exchange; // 'order_exchange', 'payment_exchange' ...

// ─── Request / Response ───────────────────────────────────────────

export interface RabbitMQRequest<TBody = unknown> {
  body: TBody;
  context: RequestContext;
  correlationId: string;
  headers: Record<string, unknown>;
  timestamp: number;
  exchange: string;
  routingKey: string;
  replyTo?: string;
  raw: ConsumeMessage;
}

export interface RabbitMQResponse<TData = unknown> {
  status(code: number): this;
  header(key: string, value: string): this;
  json(data: TData): Promise<void>;
  error(message: string, code?: number): Promise<void>;
}

export type NextFunction = (error?: Error) => void | Promise<void>;

export type Handler<TReq = unknown, TRes = unknown> = (
  req: RabbitMQRequest<TReq>,
  res: RabbitMQResponse<TRes>,
  next: NextFunction
) => Promise<void> | void;

// ─── Publish options ──────────────────────────────────────────────

export interface PublishOptions {
  correlationId?: string;
  replyTo?: string;
  headers?: Record<string, unknown>;
  timeout?: number;
  priority?: number;
  persistent?: boolean;
  context?: RequestContext;
}

export interface KafkaPublishOptions {
  key?: string;
  headers?: Record<string, string>;
  partition?: number;
}

export function defineHandler<TBody>(
  ...handlers: Handler<TBody, any>[]
): [Handler<TBody, any>, ...Handler<TBody, any>[]] {
  return handlers as [Handler<TBody, any>, ...Handler<TBody, any>[]];
}

export interface RequestContext {
  userId: string;
  role?: string;
}