import crypto from 'crypto';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { computeOrderTotals } from './cart.service.js';

const generateOrderNumber = () => {
  const stamp = Date.now().toString(36).toUpperCase();
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `MRD-${stamp}-${suffix}`;
};

export const createOrderFromCart = async (userId, { shippingAddress, paymentMethod }) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your cart is empty. Add items before checking out.');
  }

  const validItems = cart.items.filter((item) => item.product !== null);
  if (validItems.length === 0) {
    throw new ApiError(400, 'No valid products found in your cart.');
  }

  // Reserve inventory atomically with rollback if any line fails
  const decremented = [];
  try {
    for (const item of validItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        throw new ApiError(
          400,
          `Insufficient stock for "${item.product.name}". Please adjust your cart quantity.`
        );
      }
      decremented.push({ productId: item.product._id, quantity: item.quantity });
    }
  } catch (err) {
    if (decremented.length > 0) {
      await Promise.all(
        decremented.map(({ productId, quantity }) =>
          Product.findByIdAndUpdate(productId, { $inc: { stock: quantity } })
        )
      );
    }
    throw err;
  }

  const orderItems = validItems.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    sku: item.product.sku,
    image: item.product.image,
    price: item.product.price,
    quantity: item.quantity,
  }));

  const rawSubtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totals = computeOrderTotals(rawSubtotal);

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: userId,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    ...totals,
    status: 'processing',
  });

  cart.items = [];
  await cart.save();

  return order;
};

export const getMyOrders = async (userId) =>
  Order.find({ user: userId }).sort({ createdAt: -1 });

export const getAllOrders = async () =>
  Order.find().sort({ createdAt: -1 }).populate('user', 'name email');

export const updateOrderStatus = async (orderId, status) => {
  const order = await Order.findByIdAndUpdate(
    orderId,
    { status },
    { new: true, runValidators: true }
  ).populate('user', 'name email');

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  return order;
};
