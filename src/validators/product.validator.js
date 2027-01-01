import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../constants/roles.js';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format');

const productBodyBase = {
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(140),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, 'SKU must be at least 3 characters')
    .max(40)
    .regex(/^[A-Z0-9-]+$/, 'SKU may only contain letters, numbers, and hyphens'),
  brand: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  price: z.coerce.number().min(0, 'Price must be non-negative').max(1000000),
  compareAtPrice: z
    .union([z.literal(''), z.null(), z.coerce.number().min(0).max(1000000)])
    .optional()
    .transform((v) => (v === '' || v === undefined ? null : v)),
  category: z.enum(PRODUCT_CATEGORIES),
  stock: z.coerce.number().int('Stock must be a whole number').min(0).max(100000),
  image: z
    .string()
    .trim()
    .refine(
      (value) => /^https?:\/\/.+/i.test(value) || /^\/images\/[a-zA-Z0-9._/-]+$/.test(value),
      'Image must be a valid http(s) URL or a local /images/... path'
    ),
  featured: z.coerce.boolean().optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  numReviews: z.coerce.number().int().min(0).optional(),
};

export const createProductSchema = z.object({
  body: z.object(productBodyBase),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object(productBodyBase)
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

export const productIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

export const listProductsQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().optional(),
    featured: z.enum(['true', 'false']).optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating', 'name_asc']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(48).default(12),
  }),
});
