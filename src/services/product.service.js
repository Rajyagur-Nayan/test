import { Product } from '../models/Product.js';
import { Cart } from '../models/Cart.js';
import { ApiError } from '../utils/ApiError.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_MAP = {
  newest: { createdAt: -1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  rating: { rating: -1, numReviews: -1 },
  name_asc: { name: 1 },
};

export const listProducts = async (query) => {
  const {
    search,
    category,
    featured,
    minPrice,
    maxPrice,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = query;

  const filter = {};

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { name: safeRegex },
      { description: safeRegex },
      { brand: safeRegex },
      { sku: safeRegex },
      { category: safeRegex },
    ];
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (featured !== undefined) {
    filter.featured = featured === 'true';
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(48, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;
  const sortOption = SORT_MAP[sort] || SORT_MAP.newest;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'name email'),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      hasNextPage: pageNum * limitNum < total,
      hasPrevPage: pageNum > 1,
    },
  };
};

export const getProductById = async (productId) => {
  const product = await Product.findById(productId).populate('createdBy', 'name email');
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }
  return product;
};

export const createProduct = async (payload, userId) => {
  const product = await Product.create({
    ...payload,
    createdBy: userId,
  });
  return product.populate('createdBy', 'name email');
};

export const updateProduct = async (productId, payload) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  Object.assign(product, payload);
  await product.save();
  return product.populate('createdBy', 'name email');
};

export const deleteProduct = async (productId) => {
  const product = await Product.findByIdAndDelete(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  // Remove deleted product references from all active user carts
  await Cart.updateMany({}, { $pull: { items: { product: product._id } } });
  return product;
};
