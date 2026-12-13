export function formatDexId(dexId, id) {
  return "#" + String(dexId ?? id).padStart(3, "0");
}

export function typeColors(typesText = "") {
  const t = (typesText || "").split(",")[0].trim().toLowerCase();
  const map = {
    fire:     { bg: "#fff1e6", text: "#c2410c", border: "#fdba74" },
    water:    { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" },
    grass:    { bg: "#f0fdf4", text: "#15803d", border: "#bbf7d0" },
    electric: { bg: "#fefce8", text: "#a16207", border: "#fde047" },
    psychic:  { bg: "#fdf4ff", text: "#7e22ce", border: "#e9d5ff" },
    ice:      { bg: "#ecfeff", text: "#0e7490", border: "#a5f3fc" },
    dragon:   { bg: "#eef2ff", text: "#3730a3", border: "#c7d2fe" },
    dark:     { bg: "#f8fafc", text: "#1e293b", border: "#cbd5e1" },
    fairy:    { bg: "#fff1f2", text: "#be123c", border: "#fda4af" },
    fighting: { bg: "#fff7ed", text: "#c2410c", border: "#fdba74" },
    poison:   { bg: "#fdf4ff", text: "#6b21a8", border: "#d8b4fe" },
    ground:   { bg: "#fefce8", text: "#854d0e", border: "#fef08a" },
    flying:   { bg: "#eff6ff", text: "#2563eb", border: "#bfdbfe" },
    bug:      { bg: "#f7fee7", text: "#3f6212", border: "#bef264" },
    rock:     { bg: "#f8fafc", text: "#44403c", border: "#d6d3d1" },
    ghost:    { bg: "#f5f3ff", text: "#5b21b6", border: "#c4b5fd" },
    steel:    { bg: "#f8fafc", text: "#374151", border: "#d1d5db" },
    normal:   { bg: "#f8fafc", text: "#374151", border: "#e2e8f0" },
  };
  return map[t] ?? map.normal;
}

export function splitText(str) {
  return (str || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
