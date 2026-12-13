import { z } from "zod";

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const getAllPokemonQuerySchema = paginationQuerySchema;

export const pokemonNameParamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Pokémon name is required.")
    .max(100, "Pokémon name is too long."),
});

export const searchPokemonQuerySchema = paginationQuerySchema.extend({
  name: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  isCustom: z
    .enum(["true", "false"])
    .transform((val) => val === "true")
    .optional(),
  minHeightMeters: z.coerce.number().min(0).optional(),
  maxHeightMeters: z.coerce.number().min(0).optional(),
  minWeightKg: z.coerce.number().min(0).optional(),
  maxWeightKg: z.coerce.number().min(0).optional(),
});

export const createPokemonSchema = z.object({
  name: z
    .string({ required_error: "Pokémon name is required." })
    .trim()
    .min(1, "Pokémon name cannot be empty.")
    .max(100, "Pokémon name is too long."),
  categoryId: z.coerce
    .number({ required_error: "categoryId is required." })
    .int("categoryId must be an integer.")
    .positive("categoryId must be a positive integer."),
  baseExperience: z.coerce.number().int().min(0).optional().default(0),
  heightMeters: z.coerce
    .number()
    .min(0, "heightMeters cannot be negative.")
    .optional()
    .default(0),
  weightKg: z.coerce
    .number()
    .min(0, "weightKg cannot be negative.")
    .optional()
    .default(0),
  spriteUrl: z
    .string()
    .url("spriteUrl must be a valid URL.")
    .nullable()
    .optional(),
  hp: z.coerce.number().int().min(0).optional().default(0),
  attack: z.coerce.number().int().min(0).optional().default(0),
  defense: z.coerce.number().int().min(0).optional().default(0),
  typesText: z.string().trim().min(1).optional().default("Normal"),
  abilitiesText: z.string().trim().min(1).optional().default("None"),
  movesText: z.string().trim().min(1).optional().default("Tackle"),
  isCustom: z.boolean().optional().default(true),
});

export const updatePokemonSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Pokémon name cannot be empty.")
      .max(100, "Pokémon name is too long.")
      .optional(),
    categoryId: z.coerce
      .number()
      .int("categoryId must be an integer.")
      .positive("categoryId must be a positive integer.")
      .optional(),
    baseExperience: z.coerce.number().int().min(0).optional(),
    heightMeters: z.coerce
      .number()
      .min(0, "heightMeters cannot be negative.")
      .optional(),
    weightKg: z.coerce
      .number()
      .min(0, "weightKg cannot be negative.")
      .optional(),
    spriteUrl: z
      .string()
      .url("spriteUrl must be a valid URL.")
      .nullable()
      .optional(),
    hp: z.coerce.number().int().min(0).optional(),
    attack: z.coerce.number().int().min(0).optional(),
    defense: z.coerce.number().int().min(0).optional(),
    typesText: z.string().trim().min(1).optional(),
    abilitiesText: z.string().trim().min(1).optional(),
    movesText: z.string().trim().min(1).optional(),
    isCustom: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update.",
  });
