import express from "express";
import * as products from "../controllers/products.js";
import * as customers from "../controllers/customers.js";
import * as transactions from "../controllers/transactions.js";
import { getGeography } from "../controllers/client.js";
import { productSchema } from "../validators/product.js";
import { customerCreateSchema, customerUpdateSchema } from "../validators/customer.js";
import { transactionSchema } from "../validators/transaction.js";
import { protect, restrictTo } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import validateObjectId from "../middleware/validateObjectId.js";
import wrap from "../middleware/asyncHandler.js";

const router = express.Router();
const adminOnly = restrictTo("admin", "superadmin");
const checkId = validateObjectId("id");

router.use(protect);

router.get("/products", wrap(products.getProducts));
router.post("/products", adminOnly, validate(productSchema), wrap(products.createProduct));
router.put("/products/:id", adminOnly, checkId, validate(productSchema), wrap(products.updateProduct));
router.delete("/products/:id", adminOnly, checkId, wrap(products.deleteProduct));

router.get("/customers", adminOnly, wrap(customers.getCustomers));
router.post("/customers", adminOnly, validate(customerCreateSchema), wrap(customers.createCustomer));
router.put("/customers/:id", adminOnly, checkId, validate(customerUpdateSchema), wrap(customers.updateCustomer));
router.delete("/customers/:id", adminOnly, checkId, wrap(customers.deleteCustomer));

router.get("/transactions", wrap(transactions.getTransactions));
router.post("/transactions", adminOnly, validate(transactionSchema), wrap(transactions.createTransaction));
router.delete("/transactions/:id", adminOnly, checkId, wrap(transactions.deleteTransaction));

router.get("/geography", wrap(getGeography));

export default router;
