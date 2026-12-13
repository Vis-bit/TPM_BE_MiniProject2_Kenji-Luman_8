import { prisma } from "../src/utils/prisma.js";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon";

const CATEGORIES = [
  {
    name: "Starter",
    description: "Classic partner Pokémon chosen at the start of a journey.",
  },
  {
    name: "Electric & Speed",
    description: "Fast, high-mobility Pokémon known for agility and spark.",
  },
  {
    name: "Powerhouse",
    description:
      "Heavy-hitting Pokémon with strong offensive or defensive stats.",
  },
  {
    name: "Mystic & Special",
    description: "Unique or rare Pokémon with notable abilities and traits.",
  },
];

// 20 PokéAPI Pokémon mapped to a category name
const SEED_POKEMON = [
  { name: "bulbasaur", category: "Starter" },
  { name: "ivysaur", category: "Starter" },
  { name: "venusaur", category: "Powerhouse" },
  { name: "charmander", category: "Starter" },
  { name: "charmeleon", category: "Starter" },
  { name: "charizard", category: "Powerhouse" },
  { name: "squirtle", category: "Starter" },
  { name: "wartortle", category: "Starter" },
  { name: "blastoise", category: "Powerhouse" },
  { name: "caterpie", category: "Starter" },
  { name: "pikachu", category: "Electric & Speed" },
  { name: "raichu", category: "Electric & Speed" },
  { name: "vulpix", category: "Mystic & Special" },
  { name: "jigglypuff", category: "Mystic & Special" },
  { name: "psyduck", category: "Mystic & Special" },
  { name: "machop", category: "Powerhouse" },
  { name: "geodude", category: "Powerhouse" },
  { name: "gengar", category: "Mystic & Special" },
  { name: "eevee", category: "Electric & Speed" },
  { name: "snorlax", category: "Powerhouse" },
];

function formatLabel(slug = "") {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mapPokeApiToEntry(raw, categoryId) {
  const stats = {};
  for (const entry of raw.stats || []) {
    if (entry?.stat?.name) {
      stats[entry.stat.name] = entry.base_stat ?? 0;
    }
  }

  const typesText = (raw.types || [])
    .map((t) => formatLabel(t.type?.name || ""))
    .filter(Boolean)
    .join(", ");

  const abilitiesText = (raw.abilities || [])
    .map((a) => formatLabel(a.ability?.name || ""))
    .filter(Boolean)
    .join(", ");

  const movesText = (raw.moves || [])
    .slice(0, 4)
    .map((m) => formatLabel(m.move?.name || ""))
    .filter(Boolean)
    .join(", ");

  // PokéAPI returns height in decimeters (1 m = 10 dm) and weight in hectograms (1 kg = 10 hg)
  const heightMeters = Number(((raw.height ?? 0) / 10).toFixed(2));
  const weightKg = Number(((raw.weight ?? 0) / 10).toFixed(2));

  return {
    dexId: raw.id ?? null,
    name: formatLabel(raw.name || ""),
    baseExperience: Number(raw.base_experience ?? 0),
    heightMeters,
    weightKg,
    spriteUrl:
      raw.sprites?.other?.["official-artwork"]?.front_default ||
      raw.sprites?.front_default ||
      null,
    hp: Number(stats.hp ?? 0),
    attack: Number(stats.attack ?? 0),
    defense: Number(stats.defense ?? 0),
    typesText: typesText || "Normal",
    abilitiesText: abilitiesText || "None",
    movesText: movesText || "Tackle",
    isCustom: false,
    categoryId,
  };
}

async function fetchPokemonFromApi(name) {
  const response = await fetch(
    `${POKEAPI_BASE_URL}/${encodeURIComponent(name)}`,
  );
  if (!response.ok) {
    throw new Error(`PokéAPI returned ${response.status} for "${name}"`);
  }
  return response.json();
}

async function seed() {
  console.log("Seeding categories...");
  const categoryMap = new Map();

  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { name: cat.name },
      update: { description: cat.description },
      create: cat,
    });
    categoryMap.set(cat.name, record.id);
  }

  console.log(`Fetching ${SEED_POKEMON.length} Pokémon from PokéAPI...`);
  let seededCount = 0;

  for (const item of SEED_POKEMON) {
    const categoryId = categoryMap.get(item.category);
    const rawPokemon = await fetchPokemonFromApi(item.name);
    const data = mapPokeApiToEntry(rawPokemon, categoryId);

    await prisma.pokemonEntry.upsert({
      where: { name: data.name },
      update: data,
      create: data,
    });

    seededCount += 1;
  }

  console.log(
    `Seed completed: ${CATEGORIES.length} categories, ${seededCount} Pokémon entries.`,
  );
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
