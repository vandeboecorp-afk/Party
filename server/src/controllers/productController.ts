import { type Request, type Response } from 'express';
import { z } from 'zod';
import { woocommerce } from '../services/woocommerce';
import { ApiError } from '../utils/ApiError';
import type { ProductQuery } from '../types';

const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  category: z.string().optional(),
  search: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  orderby: z.enum(['date', 'title', 'price', 'popularity', 'rating', 'menu_order']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
  featured: z.coerce.boolean().optional(),
  onSale: z.coerce.boolean().optional(),
});

function paginate(page: number, limit: number, total: number, totalPages: number) {
  return { page, limit, total, totalPages };
}

export const productController = {
  /** GET /api/products */
  async list(req: Request, res: Response): Promise<void> {
    const query = listQuerySchema.parse(req.query) as ProductQuery;
    const { products, total, totalPages } = await woocommerce.getProducts(query);
    res.json({
      data: products,
      pagination: paginate(query.page ?? 1, query.limit ?? 20, total, totalPages),
    });
  },

  /** GET /api/products/search?q= */
  async search(req: Request, res: Response): Promise<void> {
    const term = z.string().min(1).parse(req.query.q);
    const limit = z.coerce.number().int().positive().max(50).optional().parse(req.query.limit) ?? 20;
    const products = await woocommerce.searchProducts(term, limit);
    res.json({ data: products });
  },

  /** GET /api/products/filter */
  async filter(req: Request, res: Response): Promise<void> {
    const schema = z.object({
      minPrice: z.coerce.number().nonnegative().optional(),
      maxPrice: z.coerce.number().nonnegative().optional(),
      category: z.string().optional(),
      page: z.coerce.number().int().positive().optional(),
      limit: z.coerce.number().int().positive().max(100).optional(),
    });
    const query = schema.parse(req.query);
    const { products, total, totalPages } = await woocommerce.getProducts(query);
    res.json({
      data: products,
      pagination: paginate(query.page ?? 1, query.limit ?? 20, total, totalPages),
    });
  },

  /** GET /api/products/:id */
  async detail(req: Request, res: Response): Promise<void> {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    try {
      const product = await woocommerce.getProduct(id);
      res.json({ data: product });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        throw ApiError.notFound(`Product ${id} not found`);
      }
      throw err;
    }
  },

  /** GET /api/categories */
  async categories(_req: Request, res: Response): Promise<void> {
    const categories = await woocommerce.getCategories();
    res.json({ data: categories });
  },
};
