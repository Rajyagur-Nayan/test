import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { ROLES } from '../constants/roles.js';
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdParamSchema,
  updateProductSchema,
} from '../validators/product.validator.js';

const router = Router();

router.get('/', validate(listProductsQuerySchema), productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', validate(productIdParamSchema), productController.getProduct);

router.post(
  '/',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  validate(createProductSchema),
  productController.createProduct
);
router.put(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  validate(updateProductSchema),
  productController.updateProduct
);
router.patch(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  validate(updateProductSchema),
  productController.updateProduct
);
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  validate(productIdParamSchema),
  productController.deleteProduct
);

export default router;
