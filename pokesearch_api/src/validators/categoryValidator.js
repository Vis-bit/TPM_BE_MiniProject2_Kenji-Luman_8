import { z } from "zod";
import { paginationQuerySchema } from "./pokemonValidator.js";

export const getCategoriesQuerySchema = paginationQuerySchema.extend({
  name: z.string().trim().optional(),
});

export const categoryIdParamSchema = z.object({
  id: z.coerce.number().int().positive("id must be a positive integer."),
});
