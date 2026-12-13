import { prisma } from "../utils/prisma.js";
import { getNextDexId } from "../utils/nextDexId.js";

// GET /api/pokemon?page=1&pageSize=10
export async function getAllPokemon(req, res, next) {
  try {
    const { page = 1, pageSize = 10 } = req.validatedQuery ?? {};
    const skip = (page - 1) * pageSize;

    const [entries, totalCount] = await Promise.all([
      prisma.pokemonEntry.findMany({
        include: {
          category: true,
        },
        orderBy: {
          id: "asc",
        },
        skip,
        take: pageSize,
      }),
      prisma.pokemonEntry.count(),
    ]);

    const totalPages = totalCount === 0 ? 0 : Math.ceil(totalCount / pageSize);

    return res.status(200).json({
      count: entries.length,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
      data: entries,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/pokemon/search?name=&category=&categoryId=&isCustom=&minHeightMeters=&maxHeightMeters=&minWeightKg=&maxWeightKg=&page=1&pageSize=10
export async function searchPokemon(req, res, next) {
  try {
    const {
      name,
      category,
      categoryId,
      isCustom,
      minHeightMeters,
      maxHeightMeters,
      minWeightKg,
      maxWeightKg,
      page = 1,
      pageSize = 10,
    } = req.validatedQuery ?? {};

    const where = {};

    if (name) {
      where.name = { contains: name };
    }

    if (isCustom !== undefined) {
      where.isCustom = isCustom;
    }

    if (categoryId !== undefined || category) {
      where.category = {
        ...(categoryId !== undefined ? { id: categoryId } : {}),
        ...(category ? { name: { contains: category } } : {}),
      };
    }

    if (minHeightMeters !== undefined || maxHeightMeters !== undefined) {
      where.heightMeters = {
        ...(minHeightMeters !== undefined ? { gte: minHeightMeters } : {}),
        ...(maxHeightMeters !== undefined ? { lte: maxHeightMeters } : {}),
      };
    }

    if (minWeightKg !== undefined || maxWeightKg !== undefined) {
      where.weightKg = {
        ...(minWeightKg !== undefined ? { gte: minWeightKg } : {}),
        ...(maxWeightKg !== undefined ? { lte: maxWeightKg } : {}),
      };
    }

    const skip = (page - 1) * pageSize;

    const [entries, totalCount] = await Promise.all([
      prisma.pokemonEntry.findMany({
        where,
        include: {
          category: true,
        },
        orderBy: {
          id: "asc",
        },
        skip,
        take: pageSize,
      }),
      prisma.pokemonEntry.count({ where }),
    ]);

    const totalPages = totalCount === 0 ? 0 : Math.ceil(totalCount / pageSize);

    return res.status(200).json({
      count: entries.length,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
      data: entries,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/pokemon/:name
export async function getPokemonByName(req, res, next) {
  try {
    const name = req.validatedParams?.name ?? req.params.name;

    const pokemon = await prisma.pokemonEntry.findUnique({
      where: { name },
      include: {
        category: true,
      },
    });

    if (!pokemon) {
      return res.status(404).json({
        error: `No Pokémon found with name "${name}".`,
      });
    }

    return res.status(200).json({
      data: pokemon,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/pokemon
export async function createPokemon(req, res, next) {
  try {
    const {
      name,
      categoryId,
      baseExperience = 0,
      heightMeters = 0,
      weightKg = 0,
      spriteUrl = null,
      hp = 0,
      attack = 0,
      defense = 0,
      typesText = "Normal",
      abilitiesText = "None",
      movesText = "Tackle",
      isCustom = true,
    } = req.body;

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return res.status(400).json({
        error: `Category with id ${categoryId} does not exist.`,
      });
    }

    const nextDexId = await getNextDexId();

    const created = await prisma.pokemonEntry.create({
      data: {
        dexId: nextDexId,
        name,
        categoryId,
        baseExperience,
        heightMeters,
        weightKg,
        spriteUrl,
        hp,
        attack,
        defense,
        typesText,
        abilitiesText,
        movesText,
        isCustom,
      },
      include: {
        category: true,
      },
    });

    return res.status(201).json({
      message: "Pokémon created successfully.",
      data: created,
    });
  } catch (err) {
    if (err?.code === "P2002") {
      return res.status(409).json({
        error: `A Pokémon with the name "${req.body?.name?.trim()}" already exists.`,
      });
    }
    return next(err);
  }
}

// PATCH /api/pokemon/:name
export async function updatePokemonByName(req, res, next) {
  try {
    const name = req.validatedParams?.name ?? req.params.name;
    const updates = req.body;

    if (updates.categoryId !== undefined) {
      const category = await prisma.category.findUnique({
        where: { id: updates.categoryId },
      });

      if (!category) {
        return res.status(400).json({
          error: `Category with id ${updates.categoryId} does not exist.`,
        });
      }
    }

    const updated = await prisma.pokemonEntry.update({
      where: { name },
      data: updates,
      include: {
        category: true,
      },
    });

    return res.status(200).json({
      message: "Pokémon updated successfully.",
      data: updated,
    });
  } catch (err) {
    if (err?.code === "P2002") {
      return res.status(409).json({
        error: `A Pokémon with the name "${req.body?.name?.trim()}" already exists.`,
      });
    }
    if (err?.code === "P2025") {
      return res.status(404).json({
        error: `No Pokémon found with name "${req.params.name}".`,
      });
    }
    return next(err);
  }
}

// DELETE /api/pokemon/:name
export async function deletePokemonByName(req, res, next) {
  try {
    const name = req.validatedParams?.name ?? req.params.name;

    await prisma.pokemonEntry.delete({
      where: { name },
    });

    return res.status(200).json({
      message: "Pokémon deleted successfully.",
    });
  } catch (err) {
    if (err?.code === "P2025") {
      return res.status(404).json({
        error: `No Pokémon found with name "${req.params.name}".`,
      });
    }
    return next(err);
  }
}
