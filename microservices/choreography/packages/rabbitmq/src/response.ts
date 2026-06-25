import { Channel } from 'amqplib';
import { RabbitMQResponse } from './types';

export class RabbitMQResponseImpl<TData = unknown>
  implements RabbitMQResponse<TData>
{
  private _status = 200;
  private _headers: Record<string, string> = {};
  private _sent = false;

  constructor(
    private readonly channel: Channel,
    private readonly replyTo: string,
    private readonly correlationId: string
  ) {}

  status(code: number): this {
    this._status = code;
    return this;
  }

  header(key: string, value: string): this {
    this._headers[key] = value;
    return this;
  }

  async json(data: TData): Promise<void> {
    this.assertNotSent();
    this._sent = true;

    if (!this.replyTo) return;

    this.channel.sendToQueue(
      this.replyTo,
      Buffer.from(JSON.stringify({ status: this._status, data, headers: this._headers, timestamp: Date.now() })),
      { correlationId: this.correlationId }
    );
  }

  async error(message: string, code = 500): Promise<void> {
    this.assertNotSent();
    this._sent = true;

    if (!this.replyTo) return;

    this.channel.sendToQueue(
      this.replyTo,
      Buffer.from(JSON.stringify({ status: code, error: message, timestamp: Date.now() })),
      { correlationId: this.correlationId }
    );
  }

  get sent(): boolean {
    return this._sent;
  }

  private assertNotSent(): void {
    if (this._sent) throw new Error('Response already sent');
  }
}