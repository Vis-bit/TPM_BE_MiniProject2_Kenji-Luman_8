const BASE = "http://localhost:3000/api";

export async function fetchAllPokemon({ page = 1, pageSize = 20 } = {}) {
  const url = new URL(`${BASE}/pokemon`);
  url.searchParams.set("page", page);
  url.searchParams.set("pageSize", pageSize);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch Pokémon (${res.status})`);
  return res.json();
}

export async function searchPokemon(params) {
  const url = new URL(`${BASE}/pokemon/search`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== "" && v !== undefined && v !== null) url.searchParams.set(k, v);
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  return res.json();
}

export async function fetchPokemonByName(name) {
  const res = await fetch(`${BASE}/pokemon/${encodeURIComponent(name)}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Not found (${res.status})`);
  return body;
}

export async function createPokemon(data) {
  const res = await fetch(`${BASE}/pokemon`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || `Create failed (${res.status})`);
  return body;
}

export async function updatePokemon(name, data) {
  const res = await fetch(`${BASE}/pokemon/${encodeURIComponent(name)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || `Update failed (${res.status})`);
  return body;
}

export async function fetchCategories() {
  const url = new URL(`${BASE}/categories`);
  url.searchParams.set("pageSize", 100);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch categories (${res.status})`);
  return res.json();
}
