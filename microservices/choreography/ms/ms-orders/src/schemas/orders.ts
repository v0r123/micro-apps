import z from "zod";

export const createOrderSchema = z.object({
    userId: z.string().min(1).max(100),
    items: z.array(z.string())
});

export const listOrderSchema = z.object({
    userId: z.string()
});

export type CreateOrderDto = z.infer<typeof createOrderSchema>;
