import { state } from "../data/state.js";
import { formatDexId, typeColors, splitText } from "../utils/helpers.js";

function makeTypeBadge(type, colors) {
  const span = document.createElement("span");
  span.className = "badge";
  span.textContent = type;
  span.style.background = colors.bg;
  span.style.color = colors.text;
  span.style.borderColor = colors.border;
  return span;
}

function makeStatBar(label, value, max = 255) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const color = pct >= 70 ? "#15803d" : pct >= 40 ? "#2563eb" : "#b91c1c";

  const row = document.createElement("div");
  row.className = "stat-bar-row";

  const lbl = document.createElement("span");
  lbl.className = "stat-bar-label";
  lbl.textContent = label;

  const val = document.createElement("span");
  val.className = "stat-bar-value";
  val.textContent = value;

  const track = document.createElement("div");
  track.className = "stat-bar-track";
  const fill = document.createElement("div");
  fill.className = "stat-bar-fill";
  fill.style.width = `${pct}%`;
  fill.style.background = color;
  track.appendChild(fill);

  row.append(lbl, val, track);
  return row;
}

function makeTagList(items) {
  const ul = document.createElement("ul");
  ul.className = "tag-list";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.appendChild(li);
  });
  return ul;
}

function makeSection(title, content) {
  const section = document.createElement("div");
  section.className = "detail-section";
  const h = document.createElement("h2");
  h.className = "section-title";
  h.textContent = title;
  section.append(h, content);
  return section;
}

function makeInfoList(pairs) {
  const dl = document.createElement("dl");
  dl.className = "info-list";
  pairs.forEach(([label, value]) => {
    const div = document.createElement("div");
    div.className = "info-row";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    div.append(dt, dd);
    dl.appendChild(div);
  });
  return dl;
}

export function renderDetail(detailSection) {
  detailSection.innerHTML = "";

  if (state.detailLoading) {
    const wrap = document.createElement("div");
    wrap.style.cssText =
      "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:4rem 2rem;color:var(--muted)";
    const spinner = document.createElement("div");
    spinner.style.cssText =
      "width:2.5rem;height:2.5rem;border:3px solid rgba(42,81,63,0.2);border-top-color:var(--color-tertiary);border-radius:50%;animation:spin 0.8s linear infinite";
    // inject keyframe once
    if (!document.getElementById("spin-keyframe")) {
      const style = document.createElement("style");
      style.id = "spin-keyframe";
      style.textContent = "@keyframes spin{to{transform:rotate(360deg)}}";
      document.head.appendChild(style);
    }
    const p = document.createElement("p");
    p.textContent = "Loading…";
    wrap.append(spinner, p);
    detailSection.appendChild(wrap);
    return;
  }

  if (state.detailError) {
    const wrap = document.createElement("div");
    wrap.style.cssText =
      "display:flex;flex-direction:column;align-items:center;gap:1rem;padding:4rem 2rem";
    const msg = document.createElement("p");
    msg.className = "status error";
    msg.textContent = state.detailError;
    const backBtn = document.createElement("button");
    backBtn.className = "back-link";
    backBtn.textContent = "← Back to Pokédex";
    backBtn.id = "detail-back-err-btn";
    wrap.append(msg, backBtn);
    detailSection.appendChild(wrap);
    return;
  }

  const p = state.detailPokemon;
  if (!p) return;

  const types = splitText(p.typesText || "Normal");
  const abilities = splitText(p.abilitiesText || "None");
  const moves = splitText(p.movesText || "Tackle");
  const colors = typeColors(p.typesText);

  // ── Hero band ────────────────────────────────────────────────────────────
  const heroBand = document.createElement("div");
  heroBand.className = "hero-band";
  heroBand.style.background = colors.bg;
  heroBand.style.borderColor = colors.border;

  const heroInner = document.createElement("div");
  heroInner.className = "hero-inner";

  const backBtn = document.createElement("button");
  backBtn.className = "back-link";
  backBtn.textContent = "← Back";
  backBtn.id = "detail-back-btn";

  const editBtn = document.createElement("button");
  editBtn.className = "btn-edit";
  editBtn.textContent = "✎ Edit";
  editBtn.id = "detail-edit-btn";
  editBtn.dataset.pokemonName = p.name;

  const heroNav = document.createElement("div");
  heroNav.className = "hero-nav";
  heroNav.append(backBtn, editBtn);

  const heroContent = document.createElement("div");
  heroContent.className = "hero-content";

  // Left: text
  const heroText = document.createElement("div");
  heroText.className = "hero-text";

  const heroMeta = document.createElement("div");
  heroMeta.className = "hero-meta";

  const dexIdEl = document.createElement("span");
  dexIdEl.className = "detail-dex-id";
  dexIdEl.textContent = formatDexId(p.dexId, p.id);
  heroMeta.appendChild(dexIdEl);

  if (p.isCustom) {
    const cb = document.createElement("span");
    cb.className = "badge custom-badge";
    cb.textContent = "Custom";
    heroMeta.appendChild(cb);
  }

  if (p.category) {
    const cat = document.createElement("span");
    cat.className = "detail-category";
    cat.textContent = p.category.name;
    heroMeta.appendChild(cat);
  }

  const nameEl = document.createElement("h1");
  nameEl.className = "detail-name";
  nameEl.style.color = colors.text;
  nameEl.textContent = p.name;

  const typeList = document.createElement("div");
  typeList.className = "type-list";
  types.forEach((t) => typeList.appendChild(makeTypeBadge(t, colors)));

  heroText.append(heroMeta, nameEl, typeList);

  // Right: sprite
  let spriteEl;
  if (p.spriteUrl) {
    spriteEl = document.createElement("img");
    spriteEl.className = "detail-sprite";
    spriteEl.src = p.spriteUrl;
    spriteEl.alt = `${p.name} sprite`;
  } else {
    spriteEl = document.createElement("div");
    spriteEl.className = "detail-sprite-placeholder";
    spriteEl.textContent = "?";
  }

  heroContent.append(heroText, spriteEl);
  heroInner.append(heroNav, heroContent);
  heroBand.appendChild(heroInner);

  // ── Body ─────────────────────────────────────────────────────────────────
  const body = document.createElement("div");
  body.className = "detail-body";
  const bodyInner = document.createElement("div");
  bodyInner.className = "detail-body-inner";
  const columns = document.createElement("div");
  columns.className = "detail-columns";

  // Left column
  const leftCol = document.createElement("div");
  leftCol.className = "detail-col";

  // Measurements
  const measureGrid = document.createElement("dl");
  measureGrid.className = "measure-grid";
  [
    ["Height", `${(p.heightMeters ?? 0).toFixed(1)} m`],
    ["Weight", `${(p.weightKg ?? 0).toFixed(1)} kg`],
    ["Base XP", p.baseExperience ?? 0],
  ].forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "measure-item";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    item.append(dt, dd);
    measureGrid.appendChild(item);
  });
  leftCol.appendChild(makeSection("Measurements", measureGrid));
  leftCol.appendChild(makeSection("Abilities", makeTagList(abilities)));
  leftCol.appendChild(makeSection("Moves", makeTagList(moves)));

  // Right column
  const rightCol = document.createElement("div");
  rightCol.className = "detail-col";

  const statBars = document.createElement("div");
  statBars.className = "stat-bars";
  statBars.append(
    makeStatBar("HP", p.hp ?? 0),
    makeStatBar("Attack", p.attack ?? 0),
    makeStatBar("Defense", p.defense ?? 0),
  );
  rightCol.appendChild(makeSection("Base stats", statBars));

  const infoList = makeInfoList([
    ["Pokédex ID", formatDexId(p.dexId, p.id)],
    ["Source", p.isCustom ? "Custom" : "Official"],
    ["Added", new Date(p.createdAt).toLocaleDateString()],
  ]);
  rightCol.appendChild(makeSection("Info", infoList));

  columns.append(leftCol, rightCol);
  bodyInner.appendChild(columns);
  body.appendChild(bodyInner);

  detailSection.append(heroBand, body);
}
