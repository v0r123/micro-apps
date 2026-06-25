import z from 'zod';
import { Handler, RequestContext } from './types';
import { ZodSchema } from 'zod';

export const logger = (): Handler => async (req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.exchange} → ${req.routingKey} (${req.correlationId})`);
    await next();
};

export const validate = <T>(schema: ZodSchema<T>): Handler<T, any> =>
    async (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            await res.status(400).error(JSON.stringify({
                name: 'ZodError',
                issues: result.error.issues,
            }));
            return;
        }
        (req as any).body = result.data;
        await next();
    };

export const timeout = (ms: number): Handler => (req, res, next) => {
    const timer = setTimeout(() => res.error('Request timeout', 408), ms);
    const _next: typeof next = async (err) => {
        clearTimeout(timer);
        await next(err);
    };
    return _next();
};

export const authenticate = (
    verify: (context: RequestContext) => boolean | Promise<boolean>
): Handler =>
    async (req, res, next) => {
        const ok = await verify(req.context);
        if (!ok) {
            await res.status(401).error('Unauthorized');
            return;
        }
        await next();
    };