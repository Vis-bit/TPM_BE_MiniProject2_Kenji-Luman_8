import { Router } from "express";
import {
  getAllPokemon,
  searchPokemon,
  getPokemonByName,
  createPokemon,
  updatePokemonByName,
  deletePokemonByName,
} from "../controllers/pokemonController.js";
import {
  validateQuery,
  validateParams,
  validateBody,
} from "../middlewares/validator.js";
import {
  createPokemonSchema,
  getAllPokemonQuerySchema,
  pokemonNameParamSchema,
  searchPokemonQuerySchema,
  updatePokemonSchema,
} from "../validators/pokemonValidator.js";

const router = Router();

router.get("/search", validateQuery(searchPokemonQuerySchema), searchPokemon);

router.get("/", validateQuery(getAllPokemonQuerySchema), getAllPokemon);
router.post("/", validateBody(createPokemonSchema), createPokemon);

router.get("/:name", validateParams(pokemonNameParamSchema), getPokemonByName);
router.patch(
  "/:name",
  validateParams(pokemonNameParamSchema),
  validateBody(updatePokemonSchema),
  updatePokemonByName,
);
router.delete(
  "/:name",
  validateParams(pokemonNameParamSchema),
  deletePokemonByName,
);

export default router;
