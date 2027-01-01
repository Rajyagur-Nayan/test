import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as cartService from '../services/cart.service.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getUserCart(req.user._id);
  res.status(200).json(new ApiResponse(200, cart, 'Cart retrieved successfully'));
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await cartService.addItemToCart(req.user._id, productId, quantity);
  res.status(200).json(new ApiResponse(200, cart, 'Product added to cart'));
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const cart = await cartService.updateCartItemQuantity(req.user._id, productId, quantity);
  res.status(200).json(new ApiResponse(200, cart, 'Cart quantity updated'));
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItemFromCart(req.user._id, req.params.productId);
  res.status(200).json(new ApiResponse(200, cart, 'Item removed from cart'));
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearUserCart(req.user._id);
  res.status(200).json(new ApiResponse(200, cart, 'Cart cleared'));
});
