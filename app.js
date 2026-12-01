import { categories, products, imageSizes, money, restaurantStatus, filterMenu, makeLine, summarize, makeOrder } from "./menu.mjs";

const $ = (selector, root = document) => root.querySelector(selector);
const search = $("#menu-search");
const filters = $("#filters");
const productDialog = $("#product-dialog");
const productForm = $("#product-form");
const cartDialog = $("#cart-dialog");
const cartLines = $("#cart-lines");
const checkout = $("#checkout");
const addressField = $("#address-field");
const addressInput = checkout.elements.address;
const orderPreview = $("#order-preview");
const nav = $("#navegacion");
const navToggle = $("#nav-toggle");
const cartTrigger = $("#cart-trigger");
const cart = new Map();
let deals = [];
let activeCategory = "Todo";
let currentProduct;
let lastDay;
let toastTimer;

function productCard(item, promo = false) {
  const [width, height] = imageSizes[item.image];
  return `<article class="${promo ? "promo-card" : "product-card"}">
    <div class="product-image"><img src="./assets/${item.image}.webp" alt="" width="${width}" height="${height}" loading="lazy" decoding="async">
    <span class="tag" data-tag="${item.tag}">${item.tag}</span></div>
    <div class="product-body"><h3>${item.name}</h3><p>${item.description}</p>
    <div class="product-foot"><span class="price">${money(item.price)}</span><button type="button" class="button secondary" data-product="${item.id}" aria-label="Agregar ${item.name}">Agregar <span aria-hidden="true">+</span></button></div></div>
  </article>`;
}

function refreshHours() {
  const { isOpen, day, deals: newDeals } = restaurantStatus(new Date());
  $("#open-badge").dataset.open = isOpen;
  $("#open-label").textContent = isOpen ? "Abierto ahora" : "Cerrado";
  if (day === lastDay) return;
  lastDay = day;
  deals = newDeals;
  $("#promo-day").textContent = `Promo de hoy · ${day}`;
  $("#promo-grid").innerHTML = deals.map((item) => productCard(item, true)).join("");
}

function renderMenu() {
  const items = filterMenu(activeCategory, search.value);
  $("#results-summary").textContent = `${items.length} ${items.length === 1 ? "producto" : "productos"} en el menú`;
  $("#product-grid").innerHTML = items.length ? items.map((item) => productCard(item)).join("") :
    '<p class="empty-state">No encontramos ese antojo. Prueba otra palabra o elige otra categoría.</p>';
}

function openProduct(id) {
  const item = [...products, ...deals].find((product) => product.id === id);
  if (!item) return;
  currentProduct = item;
  $("#product-title").textContent = item.name;
  $("#product-description").textContent = item.description;
  $("#product-extras").innerHTML = item.extras.map(([name, price], index) =>
    `<label><input type="checkbox" name="extra" value="${index}"><span>${name}</span><span>+ ${money(price)}</span></label>`
  ).join("");
  updateProductPrice();
  productDialog.showModal();
}

function selectedExtras() {
  return [...productForm.querySelectorAll("input:checked")].map((input) => currentProduct.extras[Number(input.value)]);
}

function updateProductPrice() {
  const { price } = makeLine(currentProduct, selectedExtras());
  $("#product-add").textContent = `Agregar al pedido · ${money(price)}`;
}

function notify(message) {
  const toast = $("#toast");
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 2600);
}

function clearPreview() {
  orderPreview.hidden = true;
  $("#order-message").value = "";
  $("#whatsapp-link").removeAttribute("href");
}

function renderCheckout() {
  const mode = checkout.elements.mode.value;
  const { subtotal, shipping, total } = summarize([...cart.values()], mode);
  addressField.hidden = addressInput.disabled = mode !== "envio";
  addressInput.required = mode === "envio";
  $("#subtotal").textContent = money(subtotal);
  $("#shipping").textContent = shipping ? money(shipping) : "Sin costo";
  $("#total").textContent = money(total);
  clearPreview();
}

function renderCart(focusIndex, action) {
  const lines = [...cart.values()];
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  $("#cart-count").textContent = count;
  cartTrigger.setAttribute("aria-label", `Ver pedido: ${count} ${count === 1 ? "artículo" : "artículos"}`);
  checkout.hidden = !lines.length;
  cartLines.innerHTML = lines.length ? lines.map(({ name, extras, quantity, price }, index) =>
    `<div class="line-item">
      <div><strong>${name}</strong><p>${extras.length ? extras.map(([extra]) => extra).join(", ") + " · " : ""}${money(price * quantity)}</p></div>
      <div class="qty"><button type="button" class="icon-button" data-index="${index}" data-qty="-1" aria-label="${quantity === 1 ? "Quitar" : "Restar uno de"} ${name}">−</button><span aria-label="Cantidad: ${quantity}">${quantity}</span><button type="button" class="icon-button" data-index="${index}" data-qty="1" aria-label="Sumar uno de ${name}">+</button></div>
    </div>`
  ).join("") : '<p class="empty-state">Aún no hay nada en tu pedido. Elige algo del menú para empezar.</p>';

  if (focusIndex !== undefined) {
    const next = $(`[data-index="${Math.min(focusIndex, lines.length - 1)}"][data-qty="${action}"]`, cartLines);
    (next || $("[data-close]", cartDialog)).focus();
  }
  renderCheckout();
}

function toggleNav(open) {
  nav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", open);
  navToggle.setAttribute("aria-label", open ? "Cerrar navegación" : "Abrir navegación");
  $("use", navToggle).setAttribute("href", open ? "#i-close" : "#i-menu");
}

filters.innerHTML = categories.map((category, index) =>
  `<button class="filter" type="button" data-category="${category}" aria-pressed="${index === 0}">${category}</button>`
).join("");
filters.addEventListener("click", (event) => {
  const selected = event.target.closest("[data-category]");
  if (!selected) return;
  $('[aria-pressed="true"]', filters).setAttribute("aria-pressed", "false");
  selected.setAttribute("aria-pressed", "true");
  activeCategory = selected.dataset.category;
  renderMenu();
});
search.addEventListener("input", renderMenu);

document.addEventListener("click", (event) => {
  const productButton = event.target.closest("[data-product]");
  if (productButton) openProduct(productButton.dataset.product);
  const closeButton = event.target.closest("[data-close]");
  if (closeButton) closeButton.closest("dialog").close();
});
productForm.addEventListener("change", updateProductPrice);
productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const line = makeLine(currentProduct, selectedExtras());
  const previous = cart.get(line.key);
  if (previous) previous.quantity += 1;
  else cart.set(line.key, line);
  productDialog.close();
  renderCart();
  notify(`${line.name} se agregó a tu pedido.`);
});

cartTrigger.addEventListener("click", () => cartDialog.showModal());
cartLines.addEventListener("click", (event) => {
  const button = event.target.closest("[data-qty]");
  if (!button) return;
  const index = Number(button.dataset.index);
  const adjustment = Number(button.dataset.qty);
  const line = [...cart.values()][index];
  line.quantity += adjustment;
  if (!line.quantity) cart.delete(line.key);
  renderCart(index, adjustment);
});
checkout.addEventListener("input", () => {
  addressInput.setCustomValidity("");
  renderCheckout();
});
checkout.addEventListener("submit", (event) => {
  event.preventDefault();
  const mode = checkout.elements.mode.value;
  if (mode === "envio" && !addressInput.value.trim()) {
    addressInput.setCustomValidity("Escribe una dirección de ejemplo.");
    addressInput.reportValidity();
    return;
  }
  const { message, url } = makeOrder([...cart.values()], mode, addressInput.value, checkout.elements.notes.value);
  $("#order-message").value = message;
  const link = $("#whatsapp-link");
  link.href = url;
  orderPreview.hidden = false;
  link.focus();
});

navToggle.addEventListener("click", () => toggleNav(navToggle.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) toggleNav(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
    toggleNav(false);
    navToggle.focus();
  }
});

if ("IntersectionObserver" in window) {
  const entrance = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.classList.add("in-view");
        entrance.unobserve(target);
      }
    });
  }, { threshold: .1 });
  document.querySelectorAll(".reveal").forEach((section) => entrance.observe(section));
}

renderMenu();
renderCart();
refreshHours();
setInterval(refreshHours, 30_000);
