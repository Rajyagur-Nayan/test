import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { PRODUCT_CATEGORIES } from '../constants/roles.js';
import * as productService from '../services/product.service.js';

export const getProducts = asyncHandler(async (req, res) => {
  const { products, meta } = await productService.listProducts(req.query);
  res
    .status(200)
    .json(new ApiResponse(200, products, 'Products fetched successfully', meta));
});

export const getCategories = asyncHandler(async (_req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, PRODUCT_CATEGORIES, 'Categories fetched successfully'));
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  res.status(200).json(new ApiResponse(200, product, 'Product fetched successfully'));
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body, req.user._id);
  res.status(201).json(new ApiResponse(201, product, 'Product created successfully'));
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, product, 'Product updated successfully'));
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await productService.deleteProduct(req.params.id);
  res
    .status(200)
    .json(new ApiResponse(200, { id: product._id }, 'Product deleted successfully'));
});
