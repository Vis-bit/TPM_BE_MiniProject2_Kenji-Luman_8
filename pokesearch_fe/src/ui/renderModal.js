import { state } from "../data/state.js";

export function populateCategorySelects(selects, categories) {
  selects.forEach((sel) => {
    // Keep first placeholder option, remove the rest
    while (sel.options.length > 1) sel.remove(1);
    categories.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name;
      sel.appendChild(opt);
    });
  });
}

export function showModal(overlay) {
  overlay.hidden = false;
  // Reset form
  const form = overlay.querySelector("form");
  if (form) form.reset();
  const errorEl = overlay.querySelector(".modal-status");
  if (errorEl) {
    errorEl.hidden = true;
    errorEl.textContent = "";
  }
  // Focus first field
  const first = overlay.querySelector("input, select");
  if (first) setTimeout(() => first.focus(), 50);
}

export function hideModal(overlay) {
  overlay.hidden = true;
}
