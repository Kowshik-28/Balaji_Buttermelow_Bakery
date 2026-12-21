const searchInput = document.querySelector("#search");
const filters = document.querySelectorAll(".filter");
const cards = document.querySelectorAll(".product-card");
const savedOnly = document.querySelector("#saved-only");
const noResults = document.querySelector("#no-results");
const clearFilters = document.querySelector("#clear-filters");
let selected = location.search === "?saved=1" ? savedOnly : filters[0];

function filterMenu() {
  const query = searchInput.value.trim().toLowerCase();
  const favourites = selected === savedOnly;
  let matches = 0;
  filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === selected)));

  cards.forEach((card) => {
    const category = card.dataset.productCategory;
    const saved = card.querySelector("[data-save]").getAttribute("aria-pressed") === "true";
    const inCategory = favourites ? saved : !selected.dataset.category || category === selected.dataset.category;
    const text = card.querySelector(".product-body").textContent + " " + category;
    card.hidden = !inCategory || !text.toLowerCase().includes(query);
    if (!card.hidden) matches++;
  });

  document.querySelector("#result-count").textContent = matches + (matches === 1 ? " treat" : " treats");
  noResults.hidden = matches > 0;
  if (!matches && cards.length) {
    const noSaved = favourites && !query;
    noResults.querySelector("h2").textContent = noSaved ? "No favourites yet" : "No treats found";
    noResults.querySelector("p").textContent = noSaved
      ? "Tap the heart on a treat to save it here."
      : "Try another search or category.";
  }
}

function selectFilter(filter) {
  selected = filter;
  const nextUrl = selected === savedOnly ? "/menu?saved=1" : "/menu";
  if (location.protocol !== "file:") history.replaceState(null, "", nextUrl);
  filterMenu();
}

filters.forEach((filter) => filter.addEventListener("click", () => selectFilter(filter)));
if (clearFilters) {
  clearFilters.addEventListener("click", () => {
    searchInput.value = "";
    selectFilter(filters[0]);
    searchInput.focus();
  });
}

searchInput.addEventListener("input", filterMenu);
window.addEventListener("favourites:updated", filterMenu);
if (location.hash === "#search") searchInput.focus();
filterMenu();
