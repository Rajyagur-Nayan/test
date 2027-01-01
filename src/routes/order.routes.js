import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { ROLES } from '../constants/roles.js';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/order.validator.js';

const router = Router();

router.use(authenticate);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/my', orderController.getMyOrders);
router.get('/', authorizeRoles(ROLES.ADMIN), orderController.getAllOrders);
router.patch(
  '/:id/status',
  authorizeRoles(ROLES.ADMIN),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

export default router;
