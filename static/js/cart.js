const CART_KEY = "treats-by-mimi-cart-v1";
const SAVED_KEY = "buttermelow-favourites-v1";

function readList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

function readCart() {
  return readList(CART_KEY);
}

function saveList(key, values) {
  try {
    localStorage.setItem(key, JSON.stringify(values));
    return true;
  } catch (error) {
    showToast("Allow storage in this browser to save your selections.");
    return false;
  }
}

function refreshCart() {
  const count = readCart().reduce((total, item) => total + item.quantity, 0);
  document.querySelector("[data-cart-count]").textContent = count;
  window.dispatchEvent(new CustomEvent("cart:updated"));
}

function writeCart(cart) {
  if (!saveList(CART_KEY, cart)) return false;
  refreshCart();
  return true;
}

function addToCart(item) {
  const cart = readCart();
  const existing = cart.find((entry) => entry.id === item.id);
  if (existing) {
    if (existing.quantity >= 50) return showToast("You can add up to 50 of each treat.");
    existing.quantity += 1;
  } else {
    cart.push(Object.assign({}, item, { quantity: 1 }));
  }
  if (writeCart(cart)) showToast(`${item.name} added to your cart`);
}

function showToast(message) {
  const toast = document.querySelector(".toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
}

function refreshSaved() {
  const saved = readList(SAVED_KEY);
  document.querySelector(".saved-link").classList.toggle("has-saved", saved.length > 0);
  document.querySelectorAll("[data-save]").forEach((button) => {
    button.setAttribute("aria-pressed", String(saved.includes(button.dataset.save)));
  });
  window.dispatchEvent(new CustomEvent("favourites:updated"));
}

function toggleSaved(id) {
  const saved = new Set(readList(SAVED_KEY));
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  if (!saveList(SAVED_KEY, Array.from(saved))) return;
  refreshSaved();
  showToast(saved.has(id) ? "Saved to favourites" : "Removed from favourites");
}

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

function setNavigation(open) {
  siteNav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}

document.addEventListener("click", (event) => {
  if (navToggle.contains(event.target)) {
    setNavigation(!siteNav.classList.contains("open"));
    return;
  }
  setNavigation(false);
  const save = event.target.closest("[data-save]");
  if (save) toggleSaved(save.dataset.save);
  const button = event.target.closest(".add-to-cart");
  if (button) addToCart(JSON.parse(button.dataset.item));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("open")) {
    setNavigation(false);
    navToggle.focus();
  }
});

function syncStorefront() {
  refreshCart();
  refreshSaved();
}

window.addEventListener("storage", syncStorefront);
window.addEventListener("pageshow", syncStorefront);
syncStorefront();
window.TreatsCart = { readCart, writeCart, showToast, CART_KEY };
