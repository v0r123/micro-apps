import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError, BadRequestError, ConflictError, InternalError } from "./app-error";

// ─── Prisma error shape helpers ───────────────────────────────────────────────

interface RpcValidationError {
  name: "ZodError";
  issues: {
    path: (string | number)[];
    message: string;
    code: string;
  }[];
};

interface PrismaClientKnownRequestError extends Error {
  code: string;            // e.g. "P2003", "P2014"
  meta?: { field_name?: string; cause?: string };
}

interface PrismaClientUnknownRequestError extends Error {
  clientVersion: string;  // only on PrismaClientUnknownRequestError
}

function isPrismaKnown(err: unknown): err is PrismaClientKnownRequestError {
  return (
    err instanceof Error &&
    err.constructor.name === "PrismaClientKnownRequestError" &&
    typeof (err as PrismaClientKnownRequestError).code === "string"
  );
}

export function isZodError(value: unknown): value is RpcValidationError {
  return (
    (value as any)?.name === 'ZodError' &&   // ← было value?.error?.name
    Array.isArray((value as any)?.issues)
  );
}

function isPrismaUnknown(err: unknown): err is PrismaClientUnknownRequestError {
  return (
    err instanceof Error &&
    err.constructor.name === "PrismaClientUnknownRequestError"
  );
}

/**
 * Attempt to extract a human-readable FK/constraint message from a raw Prisma
 * unknown-request error (connector-level errors that Prisma doesn't model explicitly).
 *
 * PostgreSQL FK violation codes:
 *   23001 – RESTRICT violation (can't delete, referenced elsewhere)
 *   23503 – FOREIGN KEY violation (referenced row missing)
 *   23505 – UNIQUE violation
 */
function parsePrismaConstraintMessage(err: PrismaClientUnknownRequestError): string | null {
  const msg = err.message;

  // FK RESTRICT / DELETE violation  (code 23001)
  if (msg.includes("23001") || msg.includes("RESTRICT")) {
    // Try to extract the table name that holds the reference
    const refTableMatch = msg.match(/таблице\s+"([^"]+)"/i) ?? msg.match(/table\s+"([^"]+)"/i);
    const refTable = refTableMatch?.[1];
    if (refTable) {
      return `This record cannot be deleted because it is referenced by "${refTable}". Remove the references first.`;
    }
    return "This record cannot be deleted because it is still referenced elsewhere. Remove the references first.";
  }

  // FK NOT EXIST violation (code 23503)
  if (msg.includes("23503")) {
    return "The referenced record does not exist.";
  }

  // UNIQUE violation (code 23505)
  if (msg.includes("23505")) {
    return "A record with these values already exists.";
  }

  return null;
}

// ─── Main error handler ───────────────────────────────────────────────────────

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // ── Zod validation error ──
  if (err instanceof ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join(".") || "root";
      if (!details[key]) details[key] = [];
      details[key]!.push(issue.message);
    }
    const appErr = new BadRequestError("Validation failed", details);
    res.status(400).json({
      success: false,
      error: { code: appErr.code, message: appErr.message, details: appErr.details },
    });
    return;
  }

  const rpcError = (err as any)?.rpcError;
  if (isZodError(rpcError)) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Validation failed', details: rpcError.issues },
    });
    return;
  }
  
  // ── Known app error ──
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  // ── Prisma known request errors (e.g. P2002 unique, P2003 FK) ──
  if (isPrismaKnown(err)) {
    let message: string;
    switch (err.code) {
      case "P2002":
        message = "A record with these values already exists.";
        break;
      case "P2003":
      case "P2014":
        message = "This record cannot be deleted because it is still referenced elsewhere. Remove the references first.";
        break;
      case "P2025":
        message = "Record not found.";
        break;
      default:
        message = `Database constraint error (${err.code}).`;
    }
    const conflict = new ConflictError(message);
    res.status(conflict.statusCode).json({
      success: false,
      error: { code: conflict.code, message: conflict.message },
    });
    return;
  }

  // ── Prisma unknown request errors (connector-level, e.g. FK RESTRICT) ──
  if (isPrismaUnknown(err)) {
    const humanMessage = parsePrismaConstraintMessage(err);
    if (humanMessage) {
      const conflict = new ConflictError(humanMessage);
      console.warn("[errorHandler] Prisma constraint error (handled):", err.message.slice(0, 200));
      res.status(conflict.statusCode).json({
        success: false,
        error: { code: conflict.code, message: conflict.message },
      });
      return;
    }
  }

  // ── Unexpected error ──
  console.error("[errorHandler] Unexpected error:", err);
  const internal = new InternalError();
  res.status(500).json({
    success: false,
    error: { code: internal.code, message: internal.message },
  });
}
