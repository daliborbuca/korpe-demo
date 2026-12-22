# Plan izrade: korpe-demo

Svaki korak radi posebno. Na početku koraka napiši agentu: "Radimo korak N iz docs/PLAN.md". Posle svakog koraka pokreni aplikaciju, proveri da radi i napravi commit.

## Korak 0: Priprema (radiš ti, ne agent)

- [x] Instaliran Node.js LTS i Git
- [x] Instaliran Cursor, prijavljen, otvoren ovaj folder (File > Open Folder)
- [x] Novi Supabase projekat, region EU (Frankfurt), sačuvani URL, anon key i service role key
- [x] Anthropic API ključ sa console.anthropic.com, sa limitom potrošnje od 5 do 10 $
- [x] Prazan GitHub repo `korpe-demo`

## Korak 1: Kostur aplikacije

- [x] `npx create-next-app@latest web` sa TypeScript, Tailwind, App Router, ESLint
- [x] `web/.env.example` sa nazivima: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY, ANTHROPIC_MODEL
- [x] Vitest podešen, jedan test prolazi
- [x] Prvi commit i push na GitHub

## Korak 2: Baza

- [x] SQL migracija sa tabelama: products, customers, carts, cart_items, email_drafts, reviews, llm_calls, exchange_rates
- [x] RLS uključen na svim tabelama, pristup samo ulogovanim korisnicima
- [x] Seed skripta: 12 proizvoda, 40 napuštenih korpi iz najmanje 6 zemalja, 25 recenzija na više jezika, sve izmišljeno

## Korak 3: Lista i detalj korpe

- [x] `/carts`: tabela sa kupcem, zemljom, vrednošću, datumom i statusom, filter po zemlji i statusu
- [x] `/carts/[id]`: stavke korpe, podaci kupca, istorija mejlova

## Korak 4: Mejl za napuštenu korpu

- [x] Funkcija koja pravi prompt iz podataka korpe (sa testom)
- [x] Server action poziva Claude, proverava odgovor zod šemom (subject, body, language) i upisuje nacrt
- [x] Token i trošak upisani u llm_calls
- [x] Na stranici korpe: dugme "Generate draft", nacrt se može izmeniti

## Korak 5: Odobravanje

- [x] Statusi nacrta: draft, approved, rejected
- [x] Ko je i kada odobrio se upisuje
- [x] Korpa sa odobrenim mejlom dobija status "contacted"

## Korak 6: Recenzije

- [x] `/reviews`: lista sa jezikom, ocenom i kategorijom
- [x] Claude razvrsta recenziju (praise, complaint, question) i predloži odgovor na jeziku recenzije
- [x] Odobravanje odgovora kao kod mejlova

## Korak 7: Pregled

- [x] `/dashboard`: obrađene korpe, odobreni mejlovi, vrednost kontaktiranih korpi, trošak poziva modela ukupno i po pozivu
- [x] Test za računanje troška

## Korak 8: Login

- [x] Supabase magic link, kao u Plemenitom
- [x] Sve stranice osim `/login` traže prijavu

Napomena: Korak 8 je urađen pre Koraka 3, da lista korpi od starta ide iza prijave.

## Korak 9: Objava

- [x] README na engleskom: problem, šta alat radi, kako se pokreće, bezbednost, šta bi bio sledeći korak
- [x] Dve slike ekrana u README
- [x] Deploy na Vercel, root directory `web`, env promenljive podešene na Vercelu
- [ ] Provera sa telefona

## Korak 10: Završna provera

- [ ] Snimak ekrana celog toka, oko 30 sekundi: korpa, nacrt na hrvatskom, odobravanje
- [ ] Probni prolaz demoa naglas na engleskom za 3 minuta

## Opciono: WooCommerce

- [ ] Test WooCommerce prodavnica na Hostingeru
- [ ] Uvoz porudžbina i korpi preko REST API-ja, ključevi samo na serveru
