export const categories = ["Todo", "Hamburguesas", "Hot dogs", "Alitas", "Papas", "Bebidas", "Postres"];

const cheese = ["Queso extra", 18];
const jalapeno = ["Jalapeños", 12];
const ranch = ["Ranch de la casa", 15];
const bacon = ["Tocino crujiente", 25];

export const products = [
  { id: "doble", name: "Doble Bocado", category: "Hamburguesas", tag: "De la casa", price: 149, image: "burger", description: "Doble carne smash, queso americano, pepinillos y salsa de la casa.", extras: [cheese, bacon, jalapeno] },
  { id: "fuego", name: "Dog Calle Fuego", category: "Hot dogs", tag: "Picante", price: 99, image: "hotdog", description: "Salchicha a la plancha, cebolla crujiente y aderezo de chipotle.", extras: [cheese, bacon, jalapeno] },
  { id: "bufalo", name: "Alitas Búfalo", category: "Alitas", tag: "Picante", price: 139, image: "alitas", description: "Seis alitas doradas, bañadas en salsa búfalo con un toque de limón.", extras: [ranch, ["Salsa búfalo aparte", 15]] },
  { id: "verde", name: "Verde Bocado", category: "Hamburguesas", tag: "Vegetariano", price: 129, image: "veggie", description: "Medallón de garbanzo, jitomate, lechuga y aderezo de cilantro.", extras: [cheese, jalapeno, ["Aguacate", 22]] },
  { id: "papas", name: "Papas de la Casa", category: "Papas", tag: "Vegetariano", price: 65, image: "papas", description: "Papas crujientes, sal de ajo, hierbas y parmesano con cuajo vegetal.", extras: [cheese, jalapeno, ranch] },
  { id: "citrico", name: "Cítrico del Barrio", category: "Bebidas", tag: "Sin alcohol", price: 55, image: "bebida", description: "Mocktail de cítricos con limón recién exprimido y hielo.", extras: [["Chamoy", 10], ["Escarchado de chile", 10]] },
  { id: "helado", name: "Bocado Helado", category: "Postres", tag: "Nuevo", price: 79, image: "postre", description: "Helado de vainilla, galleta de chocolate y un buen chorro de fudge.", extras: [["Galleta extra", 12], ["Fudge extra", 15]] },
];

const duo = { id: "duo", name: "Plan para Dos", price: 329, image: "combo", description: "Dos Doble Bocado, una orden de papas y dos bebidas cítricas.", extras: [cheese, ["Papas extra", 65]], tag: "Para compartir" };

const specials = [
  { id: "salsero", name: "Domingo Salsero", price: 179, image: "alitas", description: "Seis alitas búfalo, papas de la casa y ranch.", extras: [ranch] },
  { id: "dog-combo", name: "Plan Callejero", price: 159, image: "hotdog", description: "Dog Calle Fuego, papas de la casa y aderezo de chipotle.", extras: [cheese, jalapeno] },
  { id: "smash-combo", name: "La Hora Smash", price: 199, image: "burger", description: "Doble Bocado, papas de la casa y aderezo de la casa.", extras: [bacon, cheese] },
];

export const imageSizes = {
  burger: [1280, 1063], hotdog: [720, 480], alitas: [720, 490], veggie: [720, 422],
  papas: [720, 1080], bebida: [720, 1080], postre: [720, 1281], combo: [720, 900],
};

export const shippingFee = 39;
const demoNumber = "520000000000";
const moneyFormat = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
export const money = (value) => moneyFormat.format(value);

const cdmx = "America/Mexico_City";
const cdmxClock = new Intl.DateTimeFormat("en-US", { timeZone: cdmx, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const cdmxDate = new Intl.DateTimeFormat("es-MX", { timeZone: cdmx, weekday: "long" });
const closingHours = { Sun: 21, Mon: 22, Tue: 22, Wed: 22, Thu: 22, Fri: 23, Sat: 23 };

export function restaurantStatus(date) {
  const { weekday, hour, minute } = Object.fromEntries(cdmxClock.formatToParts(date).map(({ type, value }) => [type, value]));
  const now = Number(hour) * 60 + Number(minute);
  const daily = weekday === "Sun" ? specials[0] : weekday === "Fri" || weekday === "Sat" ? specials[2] : specials[1];
  return { isOpen: now >= 13 * 60 && now < closingHours[weekday] * 60, day: cdmxDate.format(date), deals: [{ ...daily, tag: "Promo del día" }, duo] };
}

const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

export function filterMenu(category, query) {
  const terms = normalize(query.trim()).split(/\s+/);
  return products.filter((item) => {
    const text = normalize(`${item.name} ${item.description} ${item.category} ${item.tag}`);
    return (category === "Todo" || item.category === category) && terms.every((term) => text.includes(term));
  });
}

export function makeLine(item, extras) {
  const price = extras.reduce((sum, [, cost]) => sum + cost, item.price);
  return { key: JSON.stringify([item.id, extras.map(([name]) => name)]), name: item.name, extras, price, quantity: 1 };
}

export function summarize(lines, mode) {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shipping = (lines.length && mode === "envio") ? shippingFee : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}

export function makeOrder(lines, mode, address, notes) {
  const { subtotal, shipping, total } = summarize(lines, mode);
  const delivery = mode === "envio";
  const message = [
    "⚡ *PLAN BOCADO · PEDIDO DEMO*",
    "Simulación; no preparar ni enviar.",
    "",
    ...lines.map(({ quantity, name, extras, price }) => {
      const options = extras.length ? ` (+ ${extras.map(([extra]) => extra).join(", ")})` : "";
      return `• ${quantity} × ${name}${options} — ${money(price * quantity)}`;
    }),
    "",
    `Entrega: ${delivery ? "Envío a domicilio" : "Recoger en mostrador"}`,
    ...(delivery ? [`Dirección de ejemplo: ${address.trim()}`] : []),
    ...(notes.trim() ? [`Notas: ${notes.trim()}`] : []),
    `Subtotal: ${money(subtotal)} MXN`,
    `Envío: ${money(shipping)} MXN`,
    `*Total: ${money(total)} MXN*`,
  ].join("\n");
  return { message, url: `https://wa.me/${demoNumber}?text=${encodeURIComponent(message)}` };
}
