import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as orderService from '../services/order.service.js';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrderFromCart(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, order, 'Order placed successfully'));
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getMyOrders(req.user._id);
  res.status(200).json(new ApiResponse(200, orders, 'Orders fetched successfully'));
});

export const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await orderService.getAllOrders();
  res.status(200).json(new ApiResponse(200, orders, 'All orders fetched successfully'));
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  res.status(200).json(new ApiResponse(200, order, 'Order status updated'));
});
