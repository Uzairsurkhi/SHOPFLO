import { z } from "zod";

export const cartProductSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

export const cartSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  date: z.string().min(1),
  products: z.array(cartProductSchema).min(1),
  __v: z.number().int().nonnegative().optional(),
});

export const deleteCartResponseSchema = z.union([cartSchema, z.null()]);

export const cartListSchema = z.array(cartSchema);

export const createCartPayloadSchema = z.object({
  userId: z.number().int().positive(),
  date: z.string().min(1),
  products: z.array(cartProductSchema).min(1),
});

export type Cart = z.infer<typeof cartSchema>;
export type CartProduct = z.infer<typeof cartProductSchema>;
export type CreateCartPayload = z.infer<typeof createCartPayloadSchema>;
