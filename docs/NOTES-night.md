# Noćni rad: koraci 4–7

Branch: `night-steps-4-7`. Ne meržuje se na `main`. Ne pushuje se `origin/main`.

## Korak 4 — plan

Napraviću prompt iz imena kupca i stavki korpe, na jeziku kupca, sa pravilom da model ne sme da izmišlja popuste, kupone, rokove ni cene. Odgovor ide kao structured JSON (SDK `output_config`), pa zod; ako šema ili jezik padnu, nema reda u `email_drafts`, ali `llm_calls` se upisuje sa `cart_email:<id>:invalid`. Cene tokena uzimam sa zvanične Anthropic stranice u jedan modul. Na `/carts/[id]` biće dugme Generate draft (disabled dok traje) i izmena nacrta bez odobrenja. Testovi pokrivaju prompt i trošak, bez pravog API poziva.

Korak 4 urađen. Cene Haiku 5.5: $0.10 / $0.50 po MTok do 100k ulaza, $0.50 / $2.50 preko 100k. Izvor: https://platform.claude.com/docs/en/about-claude/pricing. Structured output preko `client.messages.parse` + `jsonSchemaOutputFormat`. Testovi i build prošli. Nema live Anthropic poziva.

## Korak 5 — plan

Na nacrta sa statusom `draft` dodaću Approve i Reject, bez poziva modela. Odobrenje upisuje `approved_by` (id ulogovanog korisnika) i `approved_at`, menja status nacrta u `approved`, a korpu u `contacted`. Odbijanje samo stavlja `rejected` i ne dira korpu. P internally, čista funkcija za prelaz statusa ide u test, a UI ne šalje mejl kupcu.

Korak 5 urađen. Testovi i build prošli. Nema Anthropic poziva.

## Korak 6 — plan

Napraviću `/reviews` listu (jezik, ocena, kategorija) i detalj gde Claude razvrsta recenziju i predloži odgovor na jeziku recenzije, sa zod i `llm_calls.purpose` `review_reply:<id>` ili `:invalid`. Klasifikacija ide u postojeću kolonu `reviews.category`. Tabela nema kolone za tekst odgovora ni za odobrenje, pa SQL za to ide ovde, a UI drži predloženi odgovor posle generisanja i Approve/Reject menja samo kategoriju (reject je briše). Testovi za prompt i parse, bez live API poziva.

Predloženi SQL (nije primenjen, nema migracije):

```sql
alter table public.reviews
  add column reply_body text,
  add column reply_status text check (reply_status is null or reply_status in ('draft', 'approved', 'rejected')),
  add column reply_approved_at timestamptz,
  add column reply_approved_by uuid;
```

Korak 6 urađen. Testovi i build prošli. Nema live Anthropic poziva. Odgovor se vidi posle Generate; u bazi ostaje samo `category`.

## Korak 7 — plan

Napraviću `/dashboard` sa brojem kontaktiranih korpi, brojem odobrenih mejlova, EUR vrednošću tih korpi preko `exchange_rates`, i troškom modela ukupno plus lista po pozivu. Agregacija je čista funkcija sa testom. Nema Anthropic poziva. Header dobija link Dashboard.

Korak 7 urađen. Testovi i build prošli.

---

## Kraj noći

**Urađeno:** Koraci 4, 5, 6 i 7 na grani `night-steps-4-7`. `origin/main` nije diran. Live Anthropic pozivi: 0 od budžeta 10 (testovi mockuju / ne zovu API).

**Nije urađeno:** merž u main; SQL za `reviews.reply_*` nije primenjen; nema live smoke nacrta na hrvatskom (nema sesije u ovom runu).

**Šta Dalibor treba da proveri**
1. Login magic linkom, pa `/carts` — bez sesije `/carts/[id]` ide na login.
2. Otvori HR korpu, Generate draft, proveri da je mejl na hrvatskom, izmeni, Save draft.
3. Approve — korpa postaje `contacted`, mejl `approved`. Ništa se ne šalje kupcu.
4. `/reviews` — jedna recenzija, Generate reply, vidi klasifikaciju i tekst (tekst se ne čuva u bazi dok se ne primeni SQL iz Koraka 6).
5. `/dashboard` — contacted broj, odobreni mejlovi, EUR zbir, trošak modela (posle generate poziva).

Cene Haiku 5.5: $0.10 / $0.50 po MTok do 100k ulaza, $0.50 / $2.50 preko 100k. Izvor: https://platform.claude.com/docs/en/about-claude/pricing


---
