import assert from "node:assert/strict";
import test from "node:test";
import { filterMenu, makeLine, makeOrder, products, restaurantStatus, summarize } from "./menu.mjs";

test("combina categoría con búsqueda sin distinguir tildes ni mayúsculas", () => {
  assert.deepEqual(filterMenu("Alitas", "  BUFALO ").map(({ id }) => id), ["bufalo"]);
  assert.equal(filterMenu("Postres", "bufalo").length, 0);
  assert.equal(filterMenu("Todo", "").length, products.length);
});

test("usa el horario de CDMX y cambia la promo de acuerdo con el día local", () => {
  const status = (timestamp) => restaurantStatus(new Date(timestamp));
  assert.equal(status("2026-07-18T18:59:00Z").isOpen, false);
  assert.equal(status("2026-07-18T19:00:00Z").isOpen, true);
  assert.equal(status("2026-07-19T04:59:00Z").deals[0].id, "smash-combo");
  assert.equal(status("2026-07-19T05:00:00Z").isOpen, false);
  assert.equal(status("2026-07-19T06:00:00Z").deals[0].id, "salsero");
  assert.equal(status("2026-07-20T03:00:00Z").isOpen, false);
});

test("calcula extras, cantidades y envío e incluye los datos correctos en WhatsApp", () => {
  const item = products[0];
  const extra = [item.extras[0]];
  const line = { ...makeLine(item, extra), quantity: 2 };
  assert.notEqual(line.key, makeLine(item, []).key);
  assert.deepEqual(summarize([line], "envio"), { subtotal: 334, shipping: 39, total: 373 });
  assert.equal(summarize([], "envio").total, 0);
  const { message, url } = makeOrder([line], "envio", "Calle de prueba 10", "¡Salsa aparte!");
  const link = new URL(url);
  assert.equal(link.origin + link.pathname, "https://wa.me/520000000000");
  assert.equal(link.searchParams.get("text"), message);
  assert.match(message, /2 × Doble Bocado \(\+ Queso extra\) — \$334/);
  assert.match(message, /Dirección de ejemplo: Calle de prueba 10/);
  assert.match(message, /Notas: ¡Salsa aparte!/);
  assert.match(message, /Total: \$373 MXN/);
  const pickup = makeOrder([line], "recoger", "No incluir", "").message;
  assert.match(pickup, /Recoger en mostrador/);
  assert.doesNotMatch(pickup, /Dirección|Notas/);
});
