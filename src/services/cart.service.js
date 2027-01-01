import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_COST = 12;
export const TAX_RATE = 0.08;

const roundMoney = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;

export const computeOrderTotals = (subtotal) => {
  const safeSubtotal = roundMoney(subtotal);
  const shippingCost =
    safeSubtotal === 0 || safeSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const tax = roundMoney(safeSubtotal * TAX_RATE);
  const totalAmount = roundMoney(safeSubtotal + shippingCost + tax);
  return { subtotal: safeSubtotal, shippingCost, tax, totalAmount };
};

const formatCart = async (cartDoc) => {
  if (!cartDoc) {
    return {
      items: [],
      itemCount: 0,
      ...computeOrderTotals(0),
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    };
  }

  await cartDoc.populate('items.product');

  const validItems = cartDoc.items.filter((item) => item.product !== null);
  if (validItems.length !== cartDoc.items.length) {
    cartDoc.items = validItems;
    await cartDoc.save();
  }

  let subtotal = 0;
  let itemCount = 0;

  const items = validItems.map((item) => {
    const lineTotal = roundMoney(item.product.price * item.quantity);
    subtotal += lineTotal;
    itemCount += item.quantity;

    return {
      product: item.product,
      quantity: item.quantity,
      lineTotal,
    };
  });

  return {
    items,
    itemCount,
    ...computeOrderTotals(subtotal),
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
};

export const getUserCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  return formatCart(cart);
};

export const addItemToCart = async (userId, productId, quantity = 1) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (product.stock < 1) {
    throw new ApiError(400, `${product.name} is currently out of stock.`);
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId.toString()
  );

  const nextQty = existingIndex >= 0 ? cart.items[existingIndex].quantity + quantity : quantity;
  if (nextQty > product.stock) {
    throw new ApiError(
      400,
      `Only ${product.stock} unit${product.stock === 1 ? '' : 's'} of ${product.name} available in stock.`
    );
  }
  if (nextQty > 99) {
    throw new ApiError(400, 'Maximum 99 units allowed per item.');
  }

  if (existingIndex >= 0) {
    cart.items[existingIndex].quantity = nextQty;
  } else {
    cart.items.push({ product: product._id, quantity });
  }

  await cart.save();
  return formatCart(cart);
};

export const updateCartItemQuantity = async (userId, productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (quantity > product.stock) {
    throw new ApiError(
      400,
      `Only ${product.stock} unit${product.stock === 1 ? '' : 's'} of ${product.name} available in stock.`
    );
  }

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId.toString()
  );
  if (itemIndex === -1) {
    throw new ApiError(404, 'Item not found in cart.');
  }

  cart.items[itemIndex].quantity = quantity;
  await cart.save();
  return formatCart(cart);
};

export const removeItemFromCart = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    return formatCart(null);
  }

  cart.items = cart.items.filter((item) => item.product.toString() !== productId.toString());
  await cart.save();
  return formatCart(cart);
};

export const clearUserCart = async (userId) => {
  const cart = await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { new: true }
  );
  return formatCart(cart);
};
