import { prisma } from "./prisma.js";

const POKEAPI_SPECIES_URL = "https://pokeapi.co/api/v2/pokemon-species";

let cachedPokeApiMaxId = null;

async function fetchHighestPokeApiDexId() {
  if (cachedPokeApiMaxId !== null) {
    return cachedPokeApiMaxId;
  }

  try {
    const countRes = await fetch(`${POKEAPI_SPECIES_URL}?limit=1`);
    if (!countRes.ok) return 0;

    const countData = await countRes.json();
    const totalCount = Number(countData?.count ?? 0);
    if (totalCount <= 0) return 0;

    const latestRes = await fetch(`${POKEAPI_SPECIES_URL}/${totalCount}`);
    if (!latestRes.ok) {
      cachedPokeApiMaxId = totalCount;
      return cachedPokeApiMaxId;
    }

    const latestData = await latestRes.json();
    cachedPokeApiMaxId = Number(latestData?.id ?? totalCount);
    return cachedPokeApiMaxId;
  } catch {
    return 0;
  }
}

export async function getNextDexId() {
  const [pokeApiMaxId, dbMaxResult] = await Promise.all([
    fetchHighestPokeApiDexId(),
    prisma.pokemonEntry.aggregate({
      _max: { dexId: true },
    }),
  ]);

  const dbMaxId = Number(dbMaxResult?._max?.dexId ?? 0);
  return Math.max(pokeApiMaxId, dbMaxId) + 1;
}
