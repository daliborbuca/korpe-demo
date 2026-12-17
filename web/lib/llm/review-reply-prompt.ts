import { isDraftLanguage, type DraftLanguage } from "./languages";

export type ReviewReplyPromptInput = {
  language: string;
  rating: number;
  body: string;
  productName: string | null;
};

const TASK: Record<DraftLanguage, string> = {
  sl: "Razvrstaj recenzijo (praise, complaint ali question) in predlagaj kratek javni odgovor v slovenščini.",
  hr: "Razvrstaj recenziju (praise, complaint ili question) i predloži kratak javni odgovor na hrvatskom.",
  hu: "Sorold be az értékelést (praise, complaint vagy question), és írj rövid nyilvános választ magyarul.",
  cs: "Zařaď recenzi (praise, complaint nebo question) a navrhni krátkou veřejnou odpověď česky.",
  sk: "Zarad recenziu (praise, complaint alebo question) a navrhni krátku verejnú odpoveď po slovensky.",
  ro: "Clasifică recenzia (praise, complaint sau question) și propune un răspuns public scurt în română.",
};

export function buildReviewReplyPrompt(input: ReviewReplyPromptInput): {
  system: string;
  user: string;
} {
  if (!isDraftLanguage(input.language)) {
    throw new Error(`Unsupported review language: ${input.language}`);
  }

  const system = [
    "You triage shop reviews and write a short public reply.",
    `Write the reply only in the review language (code: ${input.language}).`,
    "Set category to praise, complaint, or question.",
    "Set language to that same language code.",
    "Do not invent refunds, discounts, coupon codes, deadlines, or shipping dates.",
    "Do not invent facts that are not in the review.",
    "Keep the reply short and polite.",
  ].join(" ");

  const user = [
    TASK[input.language],
    `language: ${input.language}`,
    `rating: ${input.rating}/5`,
    `product: ${input.productName ?? "(unknown)"}`,
    "review:",
    input.body,
  ].join("\n");

  return { system, user };
}
