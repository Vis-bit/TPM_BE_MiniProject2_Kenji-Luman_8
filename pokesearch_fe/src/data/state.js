export const state = {
  // current view: "home" | "detail"
  view: "home",

  // home
  pokemon: [],
  pagination: { page: 1, totalPages: 1, totalCount: 0 },
  currentPage: 1,
  filters: null,
  loading: false,
  error: null,
  successMsg: null,
  categories: [],

  // detail
  detailPokemon: null,
  detailLoading: false,
  detailError: null,
};

export function setState(patch) {
  Object.assign(state, patch);
}
