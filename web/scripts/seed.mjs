import { createClient } from "@supabase/supabase-js";

// Fixed demo rates: EUR value of one unit of the currency.
// 1 EUR = 400 HUF, 25 CZK, 5 RON.
const RATES = [
  { currency: "EUR", eur_per_unit: "1" },
  { currency: "HUF", eur_per_unit: "0.0025" },
  { currency: "CZK", eur_per_unit: "0.040" },
  { currency: "RON", eur_per_unit: "0.20" },
];

const PRODUCTS = [
  { name: "Linen Throw Blanket", price: "42.00" },
  { name: "Ceramic Pour-Over Kettle", price: "36.50" },
  { name: "Oak Desk Lamp", price: "58.00" },
  { name: "Wool Slippers", price: "29.90" },
  { name: "Cotton Bath Towel Set", price: "24.00" },
  { name: "Glass Storage Jars", price: "18.50" },
  { name: "Beeswax Candle Trio", price: "16.00" },
  { name: "Stoneware Mug Pair", price: "22.00" },
  { name: "Linen Napkin Set", price: "19.50" },
  { name: "Cedar Hanger Set", price: "27.00" },
  { name: "Hand Cream Trio", price: "21.00" },
  { name: "Travel Tea Tin", price: "14.50" },
];

const MARKETS = [
  {
    country: "SI",
    language: "sl",
    currency: "EUR",
    slots: 7,
    first: ["Maja", "Luka", "Nina", "Tilen", "Eva", "Jure", "Sara"],
    last: ["Horvat", "Kralj", "Zupan", "Bizjak", "Oblak", "Kos", "Vidmar"],
  },
  {
    country: "HR",
    language: "hr",
    currency: "EUR",
    slots: 7,
    first: ["Ivana", "Marko", "Petra", "Luka", "Ana", "Filip", "Dora"],
    last: ["Horvat", "Kovač", "Babić", "Marić", "Novak", "Božić", "Jurić"],
  },
  {
    country: "SK",
    language: "sk",
    currency: "EUR",
    slots: 7,
    first: ["Zuzana", "Marek", "Lucia", "Peter", "Katarína", "Adam", "Sofia"],
    last: ["Horváth", "Kováč", "Varga", "Tóth", "Baláž", "Molnár", "Polák"],
  },
  {
    country: "HU",
    language: "hu",
    currency: "HUF",
    slots: 7,
    first: ["Réka", "Bence", "Anna", "Gábor", "Zsófi", "Péter", "Nóra"],
    last: ["Nagy", "Kiss", "Tóth", "Szabó", "Varga", "Farkas", "Molnár"],
  },
  {
    country: "CZ",
    language: "cs",
    currency: "CZK",
    slots: 6,
    first: ["Tereza", "Jakub", "Eliška", "Ondřej", "Karolína", "Martin"],
    last: ["Novák", "Svoboda", "Dvořák", "Černý", "Kučera", "Veselý"],
  },
  {
    country: "RO",
    language: "ro",
    currency: "RON",
    slots: 6,
    first: ["Ioana", "Andrei", "Maria", "Vlad", "Elena", "Radu"],
    last: ["Popa", "Ionescu", "Stan", "Dumitru", "Matei", "Rusu"],
  },
];

const REVIEWS = [
  { language: "sl", rating: 5, body: "Odeja je mehka in lepo sede čez kavč. Barva je točno taka kot na sliki." },
  { language: "sl", rating: 4, body: "Lučka daje toplo svetlobo, samo kabel bi lahko bil daljši." },
  { language: "sl", rating: 5, body: "Brisače so gostejše, kot sem pričakovala. Po pranju se niso skrčile." },
  { language: "sl", rating: 3, body: "Svečke lepo dišijo po medu, vendar ena ni gorela enakomerno." },
  { language: "hr", rating: 5, body: "Deka je mekanija nego što sam mislio. Stigla je uredno zapakirana." },
  { language: "hr", rating: 2, body: "Šalica je lijepa, ali rub ima malu nazubljenu crtu. Razmišljam o povratu." },
  { language: "hr", rating: 4, body: "Set ručnika je taman za kupaonicu. Boja se nije oprala." },
  { language: "hr", rating: 3, body: "Je li ovaj čajnik prikladan za indukciju? U opisu to nisam našao." },
  { language: "hu", rating: 5, body: "A takaró puha és pont jó méretű a kanapéra. Színe szép." },
  { language: "hu", rating: 3, body: "A lámpa meleg fényt ad, de a kapcsoló kicsit laza." },
  { language: "hu", rating: 5, body: "A törölközők vastagok és gyorsan száradnak. Ajánlom." },
  { language: "hu", rating: 2, body: "A gyertyák illata kellemes, az egyik viszont hamar elfogyott." },
  { language: "cs", rating: 5, body: "Deka je příjemná a barva sedí k obýváku. Balení bylo poctivé." },
  { language: "cs", rating: 2, body: "Hrnek je hezký, ale přišel s malou prasklinou u ucha." },
  { language: "cs", rating: 4, body: "Ručníky jsou husté a po vyprání drží tvar. Jsem spokojená." },
  { language: "cs", rating: 3, body: "Hodí se konvice i na indukční desku? V popisu to nevidím." },
  { language: "sk", rating: 5, body: "Deka je mäkká a na gauči sedí výborne. Farba je verná." },
  { language: "sk", rating: 4, body: "Lampa svieti príjemne, kábel by mohol byť dlhší." },
  { language: "sk", rating: 5, body: "Uteráky sú hrubšie, než som čakal. Po praní sa nezrazili." },
  { language: "sk", rating: 2, body: "Sviečky voňajú po mede, jedna však horela nerovnomerne." },
  { language: "ro", rating: 5, body: "Pătura este moale și arată exact ca în poză. Am așezat-o pe canapea." },
  { language: "ro", rating: 1, body: "Cana a ajuns cu o fisură mică la toartă. Aș vrea să o înlocuiți." },
  { language: "ro", rating: 4, body: "Prosoapele sunt groase și s-au uscat repede. Le recomand." },
  { language: "ro", rating: 3, body: "Setul de borcane e practic, dar capacul unuia se închide greu." },
  { language: "ro", rating: 4, body: "Lumina lămpii e caldă. Puteți spune dacă becul se poate schimba?" },
];

function uuid(kind, n) {
  const head = {
    product: "a1000001",
    customer: "a2000001",
    cart: "a3000001",
    item: "a4000001",
    review: "a5000001",
  }[kind];
  return `${head}-4000-8000-8000-${n.toString(16).padStart(12, "0")}`;
}

function slug(value) {
  return value
    .replace(/[őŐ]/g, "o")
    .replace(/[űŰ]/g, "u")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".");
}

// Convert an EUR price into the cart currency using the fixed demo rates.
function unitPrice(eurPrice, currency) {
  const eurCents = Math.round(Number(eurPrice) * 100);
  if (currency === "EUR") return eurCents / 100;
  if (currency === "HUF") return Math.round((eurCents * 400) / 100);
  if (currency === "CZK") return Math.round((eurCents * 25) / 100);
  if (currency === "RON") return Math.round(eurCents * 5) / 100;
  throw new Error(`Unsupported currency: ${currency}`);
}

function assertConversions() {
  if (unitPrice("42.00", "EUR") !== 42) throw new Error("EUR conversion check failed");
  if (unitPrice("42.00", "HUF") !== 16800) throw new Error("HUF conversion check failed");
  if (unitPrice("42.00", "CZK") !== 1050) throw new Error("CZK conversion check failed");
  if (unitPrice("42.00", "RON") !== 210) throw new Error("RON conversion check failed");
  if (unitPrice("29.90", "RON") !== 149.5) throw new Error("RON rounding check failed");
}

function buildSeed() {
  assertConversions();

  const products = PRODUCTS.map((product, index) => ({
    id: uuid("product", index + 1),
    name: product.name,
    price: product.price,
  }));

  const customers = [];
  let customerNumber = 0;
  for (const market of MARKETS) {
    for (let slot = 0; slot < market.slots; slot += 1) {
      customerNumber += 1;
      const first = market.first[slot];
      const last = market.last[slot];
      customers.push({
        id: uuid("customer", customerNumber),
        name: `${first} ${last}`,
        email: `${slug(first)}.${slug(last)}.${market.country.toLowerCase()}.${customerNumber}@example.com`,
        country_code: market.country,
        language: market.language,
        currency: market.currency,
      });
    }
  }

  const abandonedAnchor = Date.UTC(2026, 11, 17, 8, 0, 0);
  const carts = customers.map((customer, index) => {
    const n = index + 1;
    const abandoned = new Date(abandonedAnchor);
    abandoned.setUTCDate(abandoned.getUTCDate() - ((n % 14) + 1));
    abandoned.setUTCHours(8 + (n % 10), (n * 7) % 60, 0, 0);
    return {
      id: uuid("cart", n),
      customer_id: customer.id,
      status: "abandoned",
      currency: customer.currency,
      abandoned_at: abandoned.toISOString(),
    };
  });

  const cartItems = [];
  let itemNumber = 0;
  for (const [index, cart] of carts.entries()) {
    const itemCount = (index % 3) + 1;
    for (let offset = 0; offset < itemCount; offset += 1) {
      itemNumber += 1;
      const product = products[(index + offset) % products.length];
      cartItems.push({
        id: uuid("item", itemNumber),
        cart_id: cart.id,
        product_id: product.id,
        quantity: (offset % 2) + 1,
        unit_price: unitPrice(product.price, cart.currency),
      });
    }
  }

  const reviews = REVIEWS.map((review, index) => ({
    id: uuid("review", index + 1),
    product_id: products[index % products.length].id,
    customer_id: customers[index % customers.length].id,
    language: review.language,
    rating: review.rating,
    body: review.body,
    category: null,
  }));

  const emails = new Set(customers.map((customer) => customer.email));
  const countries = new Set(customers.map((customer) => customer.country_code));
  const languages = new Set(reviews.map((review) => review.language));
  if (products.length !== 12) throw new Error("Expected 12 products");
  if (customers.length !== 40 || carts.length !== 40) throw new Error("Expected 40 carts");
  if (reviews.length !== 25) throw new Error("Expected 25 reviews");
  if (emails.size !== customers.length) throw new Error("Customer emails must be unique");
  if (countries.size !== 6) throw new Error("Expected all 6 countries");
  if (languages.size < 4) throw new Error("Expected reviews in several languages");
  if (carts.some((cart, index) => cart.currency !== customers[index].currency)) {
    throw new Error("Cart currency must match the customer");
  }
  if (customers.some((customer) => !customer.email.endsWith("@example.com"))) {
    throw new Error("Seed emails must use example.com");
  }

  return { products, customers, carts, cartItems, reviews, rates: RATES };
}

function safeError(error) {
  const code = error?.code ?? "unknown";
  const message = String(error?.message ?? "request failed")
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, "[redacted]")
    .replace(/sb_publishable_[A-Za-z0-9_-]+/g, "[redacted]")
    .replace(/https?:\/\/\S+/g, "[url]");
  return `${code}: ${message}`;
}

async function execute(label, query) {
  const { error } = await query;
  if (error) throw new Error(`${label}: ${safeError(error)}`);
}

async function deleteByIds(supabase, table, column, ids) {
  if (ids.length === 0) return;
  await execute(
    `delete ${table}`,
    supabase.from(table).delete().in(column, ids),
  );
}

async function countRows(supabase, table) {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });
  if (error) throw new Error(`count ${table}: ${safeError(error)}`);
  return count;
}

async function main() {
  const seed = buildSeed();
  if (process.argv.includes("--dry-run")) {
    const sampleProduct = seed.products[0];
    console.log(
      JSON.stringify({
        products: seed.products.length,
        customers: seed.customers.length,
        carts: seed.carts.length,
        cart_items: seed.cartItems.length,
        reviews: seed.reviews.length,
        exchange_rates: seed.rates.length,
        countries: [...new Set(seed.customers.map((customer) => customer.country_code))],
        samples: ["EUR", "HUF", "CZK", "RON"].map((currency) => ({
          currency,
          unit_price: unitPrice(sampleProduct.price, currency),
        })),
      }),
    );
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  // Secret keys (sb_secret_...) map to service_role and bypass RLS.
  // Session persistence stays off so no user session can replace the key.
  const supabase = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { data: existingCustomers, error: existingError } = await supabase
    .from("customers")
    .select("id")
    .like("email", "%@example.com");
  if (existingError) throw new Error(`load customers: ${safeError(existingError)}`);

  const existingIds = (existingCustomers ?? []).map((row) => row.id);
  let existingCartIds = [];
  if (existingIds.length > 0) {
    const { data: existingCarts, error: cartsError } = await supabase
      .from("carts")
      .select("id")
      .in("customer_id", existingIds);
    if (cartsError) throw new Error(`load carts: ${safeError(cartsError)}`);
    existingCartIds = (existingCarts ?? []).map((row) => row.id);
  }

  const cartIds = [...new Set([...existingCartIds, ...seed.carts.map((cart) => cart.id)])];
  const customerIds = [...new Set([...existingIds, ...seed.customers.map((customer) => customer.id)])];

  await deleteByIds(supabase, "email_drafts", "cart_id", cartIds);
  await deleteByIds(supabase, "cart_items", "cart_id", cartIds);
  await deleteByIds(supabase, "reviews", "id", seed.reviews.map((review) => review.id));
  await deleteByIds(supabase, "reviews", "customer_id", customerIds);
  await deleteByIds(supabase, "carts", "id", cartIds);
  await deleteByIds(supabase, "customers", "id", customerIds);

  await execute(
    "upsert products",
    supabase.from("products").upsert(seed.products, { onConflict: "id" }),
  );
  await execute(
    "upsert exchange rates",
    supabase.from("exchange_rates").upsert(seed.rates, { onConflict: "currency" }),
  );
  await execute("insert customers", supabase.from("customers").insert(seed.customers));
  await execute("insert carts", supabase.from("carts").insert(seed.carts));
  await execute("insert cart items", supabase.from("cart_items").insert(seed.cartItems));
  await execute("insert reviews", supabase.from("reviews").insert(seed.reviews));

  const counts = {
    products: await countRows(supabase, "products"),
    customers: await countRows(supabase, "customers"),
    carts: await countRows(supabase, "carts"),
    cart_items: await countRows(supabase, "cart_items"),
    reviews: await countRows(supabase, "reviews"),
    exchange_rates: await countRows(supabase, "exchange_rates"),
  };
  console.log(JSON.stringify(counts));
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "seed failed";
  console.error(message.replace(/sb_secret_[A-Za-z0-9_-]+/g, "[redacted]").replace(/https?:\/\/\S+/g, "[url]"));
  process.exit(1);
});
