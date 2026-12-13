import { Router } from "express";
import {
  getAllCategories,
  getCategoryById,
} from "../controllers/categoryController.js";
import { validateParams, validateQuery } from "../middlewares/validator.js";
import {
  categoryIdParamSchema,
  getCategoriesQuerySchema,
} from "../validators/categoryValidator.js";

const router = Router();

router.get("/", validateQuery(getCategoriesQuerySchema), getAllCategories);
router.get("/:id", validateParams(categoryIdParamSchema), getCategoryById);

export default router;
