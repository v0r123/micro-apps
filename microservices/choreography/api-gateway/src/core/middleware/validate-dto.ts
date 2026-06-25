import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { ZodSchema } from "zod";

type ValidationTarget = "body" | "query" | "params";

export function validateDto(
  schema: ZodSchema,
  target: ValidationTarget = "body",
): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      return next(result.error);
    }
    // req.query is a read-only getter in Express 5 — use Object.defineProperty
    if (target === "query") {
      Object.defineProperty(req, "query", {
        value: result.data,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    } else {
      // (req as Record<string, unknown>)[target] = result.data;
      // (req as any)[target] = result.data;
      const r = req as unknown as Record<string, unknown>;
      r[target] = result.data;
    }
    next();
  };
}
