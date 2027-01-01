import { z } from 'zod';
import { ORDER_STATUSES } from '../constants/roles.js';

export const createOrderSchema = z.object({
  body: z.object({
    shippingAddress: z.object({
      fullName: z.string().trim().min(2, 'Full name is required').max(100),
      street: z.string().trim().min(4, 'Street address is required').max(200),
      city: z.string().trim().min(2, 'City is required').max(100),
      state: z.string().trim().min(2, 'State/Province is required').max(100),
      postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
      country: z.string().trim().min(2, 'Country is required').max(100),
    }),
    paymentMethod: z.enum(['card', 'cod']).default('card'),
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid order ID format'),
  }),
  body: z.object({
    status: z.enum(ORDER_STATUSES),
  }),
});
