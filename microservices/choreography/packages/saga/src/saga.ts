import { randomUUID } from 'crypto';
import { Exchange, EventsOf, RollbackOf, RabbitMQ } from '@ms/rabbitmq';

// ─── Types ────────────────────────────────────────────────────────

interface SagaStep<E extends Exchange = Exchange> {
  exchange: E;
  event: EventsOf<E>;
  rollback: RollbackOf<EventsOf<E>>;
  data: unknown;
  timestamp: number;
  status: 'pending' | 'completed' | 'failed';
}

interface SagaState {
  correlationId: string;
  steps: SagaStep[];
  status: 'running' | 'completed' | 'failed' | 'rolled_back';
  createdAt: number;
}

interface SagaOptions {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
}

// ─── In-memory store (swap for Redis in prod) ─────────────────────

class SagaStore {
  private store = new Map<string, SagaState>();

  get(id: string): SagaState | undefined {
    return this.store.get(id);
  }

  set(id: string, state: SagaState): void {
    this.store.set(id, state);
  }

  delete(id: string): void {
    this.store.delete(id);
  }

  activeIds(): string[] {
    return [...this.store.keys()];
  }
}

// ─── SagaManager ─────────────────────────────────────────────────

export class SagaManager {
  private readonly store = new SagaStore();
  private readonly opts: Required<SagaOptions>;

  constructor(
    private readonly mq: RabbitMQ,
    opts: SagaOptions = {}
  ) {
    this.opts = {
      maxRetries: opts.maxRetries ?? 3,
      retryDelay: opts.retryDelay ?? 1000,
      timeout: opts.timeout ?? 30_000,
    };
  }

  /**
   * Run a saga step with automatic retry and rollback on failure.
   *
   * @example
   * await saga.run('order_exchange', 'orders.created', async () => {
   *   return mq.publish('order_exchange', 'orders.created', payload);
   * }, payload);
   */
  async run<E extends Exchange, TResult>(
    exchange: E,
    event: EventsOf<E>,
    action: () => Promise<TResult>,
    data: unknown = {},
    correlationId = randomUUID()
  ): Promise<TResult> {
    this.store.set(correlationId, {
      correlationId,
      steps: [],
      status: 'running',
      createdAt: Date.now(),
    });

    const rollback = `${event}.rollback` as RollbackOf<EventsOf<E>>;
    this.addStep(correlationId, { exchange, event, rollback, data, timestamp: Date.now(), status: 'pending' });

    try {
      const result = await this.withRetry(action);
      this.updateStatus(correlationId, 'completed');
      this.store.delete(correlationId);
      return result;
    } catch (err) {
      this.updateStatus(correlationId, 'failed');
      await this.rollback(correlationId);
      throw err;
    }
  }

  // ─── Private ─────────────────────────────────────────────────

  private async withRetry<T>(action: () => Promise<T>, attempt = 0): Promise<T> {
    try {
      return await action();
    } catch (err) {
      if (attempt >= this.opts.maxRetries) throw err;
      await this.delay(this.opts.retryDelay);
      return this.withRetry(action, attempt + 1);
    }
  }

  private async rollback(correlationId: string): Promise<void> {
    const state = this.store.get(correlationId);
    if (!state) return;

    for (const step of [...state.steps].reverse()) {
      try {
        await this.mq.publish(step.exchange, step.rollback as any, {
          correlationId,
          data: step.data,
        });
      } catch (err) {
        console.error(`[Saga] Rollback failed for ${step.rollback}:`, err);
      }
    }

    this.updateStatus(correlationId, 'rolled_back');
    this.store.delete(correlationId);
  }

  private addStep(correlationId: string, step: SagaStep): void {
    const state = this.store.get(correlationId);
    if (state) state.steps.push(step);
  }

  private updateStatus(correlationId: string, status: SagaState['status']): void {
    const state = this.store.get(correlationId);
    if (state) state.status = status;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, ms));
  }

  getActiveIds(): string[] {
    return this.store.activeIds();
  }
}