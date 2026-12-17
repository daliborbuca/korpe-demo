import { isDraftLanguage, type DraftLanguage } from "./languages";

export type CartEmailPromptItem = {
  productName: string;
  quantity: number;
  unitPrice: string;
};

export type CartEmailPromptInput = {
  customerName: string;
  language: string;
  items: CartEmailPromptItem[];
  cartTotal: string;
};

export type CartEmailPrompt = {
  system: string;
  user: string;
};

const TASK: Record<DraftLanguage, string> = {
  sl: "Napiši kratko, osebno e-poštno sporočilo v slovenščini za stranko, ki je opustila košarico.",
  hr: "Napiši kratak, osobni e-mail na hrvatskom za kupca koji je napustio košaricu.",
  hu: "Írj rövid, személyes e-mailt magyarul a vásárlónak, aki kosarat hagyott hátra.",
  cs: "Napiš krátký osobní e-mail česky zákazníkovi, který opustil košík.",
  sk: "Napíš krátky osobný e-mail po slovensky zákazníkovi, ktorý opustil košík.",
  ro: "Scrie un e-mail scurt și personal în română pentru clientul care a abandonat coșul.",
};

const NO_INVENT: Record<DraftLanguage, string> = {
  sl: "Ne izmišljaj popustov, kuponov, rokov ali cen, ki niso v podatkih spodaj.",
  hr: "Ne izmišljaj popuste, kupone, rokove ni cijene koje nisu u podacima ispod.",
  hu: "Ne találj ki kedvezményt, kuponkódot, határidőt vagy árat, ami nincs az alábbi adatokban.",
  cs: "Nevymýšlej slevy, kódy, termíny ani ceny, které nejsou v datech níže.",
  sk: "Nevymýšľaj zľavy, kódy, termíny ani ceny, ktoré nie sú v dátach nižšie.",
  ro: "Nu inventa reduceri, coduri, termene sau prețuri care nu sunt în datele de mai jos.",
};

const GREET: Record<DraftLanguage, (firstName: string) => string> = {
  sl: (name) => `Ime stranke: ${name}`,
  hr: (name) => `Ime kupca: ${name}`,
  hu: (name) => `A vásárló neve: ${name}`,
  cs: (name) => `Jméno zákazníka: ${name}`,
  sk: (name) => `Meno zákazníka: ${name}`,
  ro: (name) => `Numele clientului: ${name}`,
};

export function customerFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first || fullName.trim();
}

export function buildCartEmailPrompt(input: CartEmailPromptInput): CartEmailPrompt {
  if (!isDraftLanguage(input.language)) {
    throw new Error(`Unsupported customer language: ${input.language}`);
  }

  const firstName = customerFirstName(input.customerName);
  const itemLines =
    input.items.length === 0
      ? "- (no items)"
      : input.items
          .map(
            (item) =>
              `- ${item.productName} × ${item.quantity} @ ${item.unitPrice}`,
          )
          .join("\n");

  const system = [
    "You write short personal abandoned-cart emails for a home-goods shop.",
    `Write the subject and body only in the customer language (code: ${input.language}).`,
    "Address the customer by first name.",
    "Mention the products they left in the cart.",
    "You MUST NOT invent discounts, coupon codes, deadlines, or prices that are not in the provided data.",
    "You MAY mention prices that appear in the cart data.",
    "Do not claim limited stock, shipping dates, or that an email was already sent.",
    "Keep the email short (about 80 to 140 words).",
    "Write the body as 2 to 3 short paragraphs.",
    'Sign off as "Tim Korpe".',
    `Set language to exactly "${input.language}".`,
  ].join(" ");

  const user = [
    TASK[input.language],
    NO_INVENT[input.language],
    GREET[input.language](firstName),
    `language: ${input.language}`,
    "products:",
    itemLines,
    `total: ${input.cartTotal}`,
  ].join("\n");

  return { system, user };
}
