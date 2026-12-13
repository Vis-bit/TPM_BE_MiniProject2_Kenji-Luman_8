import { state, setState } from "./data/state.js";
import {
  fetchAllPokemon,
  searchPokemon,
  fetchPokemonByName,
  createPokemon,
  fetchCategories,
} from "./utils/api.js";
import { renderHome } from "./ui/renderHome.js";
import { renderDetail } from "./ui/renderDetail.js";
import { populateCategorySelects, showModal, hideModal } from "./ui/renderModal.js";

const PAGE_SIZE = 20;

// ── DOM refs ────────────────────────────────────────────────────────────────
const homePage      = document.getElementById("home-page");
const detailPage    = document.getElementById("detail-page");

// Home elements
const grid          = document.getElementById("pokemon-grid");
const paginationEl  = document.getElementById("pagination");
const statusEl      = document.getElementById("home-status");
const resultsInfoEl = document.getElementById("results-info");

// Search form
const searchForm    = document.getElementById("search-form");
const fName         = document.getElementById("f-name");
const fCategory     = document.getElementById("f-category");
const fCategoryId   = document.getElementById("f-categoryId");
const fIsCustom     = document.getElementById("f-isCustom");
const fMinH         = document.getElementById("f-minHeight");
const fMaxH         = document.getElementById("f-maxHeight");
const fMinW         = document.getElementById("f-minWeight");
const fMaxW         = document.getElementById("f-maxWeight");
const clearBtn      = document.getElementById("clear-btn");
const searchBtn     = document.getElementById("search-btn");

// Add pokemon modal
const addBtn        = document.getElementById("add-btn");
const modalOverlay  = document.getElementById("add-modal");
const modalClose    = document.getElementById("modal-close");
const addForm       = document.getElementById("add-form");
const modalStatus   = document.getElementById("modal-status");
const addCategoryId = document.getElementById("add-categoryId");

// Detail section
const detailSection = document.getElementById("detail-section");

// ── View switcher ────────────────────────────────────────────────────────────
function showHome() {
  setState({ view: "home" });
  homePage.hidden = false;
  detailPage.hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showDetail() {
  setState({ view: "detail" });
  homePage.hidden = true;
  detailPage.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ── Home: load pokemon ────────────────────────────────────────────────────────
async function loadPokemon(filters, pageNum) {
  setState({ loading: true, error: null, successMsg: null });
  renderHome({ grid, paginationEl, statusEl, resultsInfoEl });

  try {
    const hasFilter =
      filters &&
      Object.values(filters).some(
        (v) => v !== "" && v !== null && v !== undefined,
      );

    let res;
    if (hasFilter) {
      res = await searchPokemon({ ...filters, page: pageNum, pageSize: PAGE_SIZE });
    } else {
      res = await fetchAllPokemon({ page: pageNum, pageSize: PAGE_SIZE });
    }

    setState({
      pokemon: res.data || [],
      pagination: res.pagination || {
        page: pageNum,
        totalPages: 1,
        totalCount: res.count || 0,
      },
      loading: false,
    });
  } catch (err) {
    setState({ loading: false, error: err.message, pokemon: [] });
  }

  renderHome({ grid, paginationEl, statusEl, resultsInfoEl });
}

// ── Home: search ─────────────────────────────────────────────────────────────
function readFilters() {
  return {
    name: fName?.value.trim() ?? "",
    category: fCategory?.value.trim() ?? "",
    categoryId: fCategoryId?.value ?? "",
    isCustom: fIsCustom?.value ?? "",
    minHeightMeters: fMinH?.value ?? "",
    maxHeightMeters: fMaxH?.value ?? "",
    minWeightKg: fMinW?.value ?? "",
    maxWeightKg: fMaxW?.value ?? "",
  };
}

searchForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const filters = readFilters();
  setState({ filters, currentPage: 1 });
  loadPokemon(filters, 1);
});

clearBtn?.addEventListener("click", () => {
  searchForm?.reset();
  setState({ filters: null, currentPage: 1 });
  loadPokemon(null, 1);
});

// ── Home: pagination ──────────────────────────────────────────────────────────
paginationEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-page]");
  if (!btn || btn.disabled) return;
  const page = Number(btn.dataset.page);
  setState({ currentPage: page, pagination: { ...state.pagination, page } });
  loadPokemon(state.filters, page);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ── Home: click card to go to detail ─────────────────────────────────────────
grid?.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-pokemon-name]");
  if (!link) return;
  e.preventDefault();
  const name = link.dataset.pokemonName;
  navigateToDetail(name);
});

// ── Detail: load ─────────────────────────────────────────────────────────────
async function navigateToDetail(name) {
  setState({ detailLoading: true, detailError: null, detailPokemon: null });
  showDetail();
  renderDetail(detailSection);

  try {
    const res = await fetchPokemonByName(name);
    setState({ detailLoading: false, detailPokemon: res.data });
  } catch (err) {
    setState({ detailLoading: false, detailError: err.message });
  }

  renderDetail(detailSection);
  attachDetailBackButtons();
}

function attachDetailBackButtons() {
  detailSection
    .querySelectorAll("#detail-back-btn, #detail-back-err-btn")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        showHome();
      });
    });
}

// ── Add pokemon modal ─────────────────────────────────────────────────────────
addBtn?.addEventListener("click", () => showModal(modalOverlay));
modalClose?.addEventListener("click", () => hideModal(modalOverlay));

modalOverlay?.addEventListener("click", (e) => {
  if (e.target === modalOverlay) hideModal(modalOverlay);
});

addForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  modalStatus.hidden = true;
  modalStatus.textContent = "";

  const submitBtn = addForm.querySelector("[type=submit]");
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating…";

  try {
    const data = {
      name:           addForm["add-name"].value.trim(),
      categoryId:     Number(addForm["add-categoryId"].value),
      baseExperience: Number(addForm["add-baseXp"].value) || 0,
      heightMeters:   Number(addForm["add-height"].value) || 0,
      weightKg:       Number(addForm["add-weight"].value) || 0,
      spriteUrl:      addForm["add-sprite"].value.trim() || null,
      hp:             Number(addForm["add-hp"].value) || 0,
      attack:         Number(addForm["add-attack"].value) || 0,
      defense:        Number(addForm["add-defense"].value) || 0,
      typesText:      addForm["add-types"].value.trim() || "Normal",
      abilitiesText:  addForm["add-abilities"].value.trim() || "None",
      movesText:      addForm["add-moves"].value.trim() || "Tackle",
      isCustom:       true,
    };

    const result = await createPokemon(data);
    hideModal(modalOverlay);
    setState({
      successMsg: `"${result.data.name}" was added successfully.`,
    });
    // Reload current page
    await loadPokemon(state.filters, state.currentPage || 1);
    // Auto-clear success after 4s
    setTimeout(() => {
      setState({ successMsg: null });
      renderHome({ grid, paginationEl, statusEl, resultsInfoEl });
    }, 4000);
  } catch (err) {
    modalStatus.hidden = false;
    modalStatus.className = "status error modal-status";
    modalStatus.textContent = err.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Create Pokémon";
  }
});

// ── Boot ──────────────────────────────────────────────────────────────────────
async function boot() {
  // Load categories for selects
  try {
    const res = await fetchCategories();
    setState({ categories: res.data || [] });
    populateCategorySelects(
      [fCategoryId, addCategoryId].filter(Boolean),
      state.categories,
    );
  } catch (_) {
    // non-fatal
  }

  // Initial pokemon load
  loadPokemon(null, 1);
}

boot();
