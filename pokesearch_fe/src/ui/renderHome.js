import { state } from "../data/state.js";
import { formatDexId, typeColors, splitText } from "../utils/helpers.js";

// ── Type badge element ─────────────────────────────────────────────────────
function makeTypeBadge(type, colors) {
  const span = document.createElement("span");
  span.className = "badge";
  span.textContent = type;
  span.style.background = colors.bg;
  span.style.color = colors.text;
  span.style.borderColor = colors.border;
  return span;
}

// ── Pokemon card ───────────────────────────────────────────────────────────
function buildCard(pokemon) {
  const types = splitText(pokemon.typesText || "Normal");
  const colors = typeColors(pokemon.typesText);

  const link = document.createElement("a");
  link.className = "pokemon-card-link";
  link.href = "#";
  link.dataset.pokemonName = pokemon.name;
  link.setAttribute("aria-label", `View ${pokemon.name} details`);

  const article = document.createElement("article");
  article.className = "pokemon-card";

  // Header
  const cardHeader = document.createElement("div");
  cardHeader.className = "card-header";
  const dexId = document.createElement("span");
  dexId.className = "dex-id";
  dexId.textContent = formatDexId(pokemon.dexId, pokemon.id);
  cardHeader.appendChild(dexId);
  if (pokemon.isCustom) {
    const customBadge = document.createElement("span");
    customBadge.className = "badge custom-badge";
    customBadge.textContent = "Custom";
    customBadge.style.marginLeft = "auto";
    cardHeader.appendChild(customBadge);
  }

  // Sprite
  let spriteEl;
  if (pokemon.spriteUrl) {
    spriteEl = document.createElement("img");
    spriteEl.className = "sprite";
    spriteEl.src = pokemon.spriteUrl;
    spriteEl.alt = `${pokemon.name} sprite`;
    spriteEl.loading = "lazy";
  } else {
    spriteEl = document.createElement("div");
    spriteEl.className = "sprite-placeholder";
    spriteEl.textContent = "?";
  }

  // Name row
  const nameRow = document.createElement("div");
  nameRow.className = "name-row";
  const nameEl = document.createElement("h2");
  nameEl.className = "pokemon-name";
  nameEl.textContent = pokemon.name;
  nameRow.appendChild(nameEl);
  if (pokemon.category) {
    const catEl = document.createElement("span");
    catEl.className = "category-label";
    catEl.textContent = pokemon.category.name;
    nameRow.appendChild(catEl);
  }

  // Types
  const typeList = document.createElement("div");
  typeList.className = "type-list";
  types.forEach((t) => typeList.appendChild(makeTypeBadge(t, colors)));

  // Measurements
  const measurements = document.createElement("dl");
  measurements.className = "measurements";
  [
    ["Height", `${(pokemon.heightMeters ?? 0).toFixed(1)} m`],
    ["Weight", `${(pokemon.weightKg ?? 0).toFixed(1)} kg`],
  ].forEach(([label, val]) => {
    const div = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = val;
    div.append(dt, dd);
    measurements.appendChild(div);
  });

  // Stats
  const stats = document.createElement("div");
  stats.className = "stats";
  [
    ["HP", pokemon.hp],
    ["ATK", pokemon.attack],
    ["DEF", pokemon.defense],
  ].forEach(([label, val]) => {
    const span = document.createElement("span");
    const lbl = document.createElement("span");
    lbl.className = "stat-label";
    lbl.textContent = label;
    const strong = document.createElement("strong");
    strong.textContent = val ?? 0;
    span.append(lbl, strong);
    stats.appendChild(span);
  });

  article.append(cardHeader, spriteEl, nameRow, typeList, measurements, stats);
  link.appendChild(article);
  return link;
}

// ── Pagination ─────────────────────────────────────────────────────────────
function buildPagination(container) {
  const { pagination } = state;
  container.innerHTML = "";

  if (!pagination || pagination.totalPages <= 1) return;

  const { page, totalPages } = pagination;

  function makeBtn(label, pg, isActive = false) {
    const btn = document.createElement("button");
    btn.textContent = label;
    if (isActive) btn.classList.add("active");
    if (isActive) btn.setAttribute("aria-current", "page");
    btn.dataset.page = pg;
    return btn;
  }

  // Prev
  const prev = makeBtn("←", page - 1);
  prev.disabled = page <= 1;
  prev.setAttribute("aria-label", "Previous page");
  container.appendChild(prev);

  const range = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);

  if (start > 1) {
    container.appendChild(makeBtn("1", 1));
    if (start > 2) {
      const ell = document.createElement("span");
      ell.className = "ellipsis";
      ell.textContent = "…";
      container.appendChild(ell);
    }
  }

  for (let i = start; i <= end; i++) {
    container.appendChild(makeBtn(String(i), i, i === page));
  }

  if (end < totalPages) {
    if (end < totalPages - 1) {
      const ell = document.createElement("span");
      ell.className = "ellipsis";
      ell.textContent = "…";
      container.appendChild(ell);
    }
    container.appendChild(makeBtn(String(totalPages), totalPages));
  }

  // Next
  const next = makeBtn("→", page + 1);
  next.disabled = page >= totalPages;
  next.setAttribute("aria-label", "Next page");
  container.appendChild(next);
}

// ── Skeletons ──────────────────────────────────────────────────────────────
function buildSkeletons(grid, count = 20) {
  grid.innerHTML = "";
  grid.className = "pokemon-grid";
  for (let i = 0; i < count; i++) {
    const sk = document.createElement("div");
    sk.className = "skeleton";
    grid.appendChild(sk);
  }
}

// ── Main render ────────────────────────────────────────────────────────────
export function renderHome({
  grid,
  paginationEl,
  statusEl,
  resultsInfoEl,
}) {
  // Status message
  if (statusEl) {
    statusEl.hidden = true;
    statusEl.textContent = "";
    statusEl.className = "status";

    if (state.error) {
      statusEl.hidden = false;
      statusEl.classList.add("error");
      statusEl.textContent = state.error;
    } else if (state.successMsg) {
      statusEl.hidden = false;
      statusEl.classList.add("success");
      statusEl.textContent = state.successMsg;
    }
  }

  // Results info
  if (resultsInfoEl) {
    if (state.loading) {
      resultsInfoEl.textContent = "Loading…";
    } else if (!state.error) {
      const { totalCount, page, totalPages } = state.pagination || {};
      let txt = `${totalCount ?? 0} Pokémon`;
      if (totalPages > 1) txt += ` · Page ${page} of ${totalPages}`;
      resultsInfoEl.textContent = txt;
    } else {
      resultsInfoEl.textContent = "";
    }
  }

  // Grid
  if (grid) {
    if (state.loading) {
      buildSkeletons(grid, 20);
      return;
    }

    grid.innerHTML = "";

    if (!state.pokemon.length) {
      grid.className = "pokemon-grid empty-state";
      const box = document.createElement("div");
      box.className = "empty-state-box";
      box.textContent = "No Pokémon match these filters.";
      grid.appendChild(box);
    } else {
      grid.className = "pokemon-grid";
      state.pokemon.forEach((p) => grid.appendChild(buildCard(p)));
    }
  }

  // Pagination
  if (paginationEl) buildPagination(paginationEl);
}
