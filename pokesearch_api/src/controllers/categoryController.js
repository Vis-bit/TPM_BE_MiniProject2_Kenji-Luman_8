import { prisma } from "../utils/prisma.js";

// GET /api/categories?name=&page=1&pageSize=10
export async function getAllCategories(req, res, next) {
  try {
    const { name, page = 1, pageSize = 10 } = req.validatedQuery ?? {};

    const where = name
      ? {
          name: {
            contains: name,
          },
        }
      : undefined;

    const skip = (page - 1) * pageSize;

    const [categories, totalCount] = await Promise.all([
      prisma.category.findMany({
        where,
        include: {
          _count: {
            select: { pokemons: true },
          },
        },
        orderBy: {
          id: "asc",
        },
        skip,
        take: pageSize,
      }),
      prisma.category.count({ where }),
    ]);

    const totalPages = totalCount === 0 ? 0 : Math.ceil(totalCount / pageSize);

    return res.status(200).json({
      count: categories.length,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages,
      },
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/categories/:id
export async function getCategoryById(req, res, next) {
  try {
    const id = req.validatedParams?.id ?? Number(req.params.id);

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        pokemons: {
          orderBy: {
            id: "asc",
          },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        error: `No category found with id ${id}.`,
      });
    }

    return res.status(200).json({
      data: category,
    });
  } catch (err) {
    return next(err);
  }
}
