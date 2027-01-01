import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format');

export const addToCartSchema = z.object({
  body: z.object({
    productId: objectIdSchema,
    quantity: z.coerce.number().int().min(1).max(99).default(1),
  }),
});

export const updateCartItemSchema = z.object({
  params: z.object({
    productId: objectIdSchema,
  }),
  body: z.object({
    quantity: z.coerce.number().int().min(1).max(99),
  }),
});

export const removeCartItemSchema = z.object({
  params: z.object({
    productId: objectIdSchema,
  }),
});
