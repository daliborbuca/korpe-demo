# Noćni rad: koraci 4–7

Branch: `night-steps-4-7`. Ne meržuje se na `main`. Ne pushuje se `origin/main`.

## Korak 4 — plan

Napraviću prompt iz imena kupca i stavki korpe, na jeziku kupca, sa pravilom da model ne sme da izmišlja popuste, kupone, rokove ni cene. Odgovor ide kao structured JSON (SDK `output_config`), pa zod; ako šema ili jezik padnu, nema reda u `email_drafts`, ali `llm_calls` se upisuje sa `cart_email:<id>:invalid`. Cene tokena uzimam sa zvanične Anthropic stranice u jedan modul. Na `/carts/[id]` biće dugme Generate draft (disabled dok traje) i izmena nacrta bez odobrenja. Testovi pokrivaju prompt i trošak, bez pravog API poziva.

Korak 4 urađen. Cene Haiku 5.5: $0.10 / $0.50 po MTok do 100k ulaza, $0.50 / $2.50 preko 100k. Izvor: https://platform.claude.com/docs/en/about-claude/pricing. Structured output preko `client.messages.parse` + `jsonSchemaOutputFormat`. Testovi i build prošli. Nema live Anthropic poziva.

---
