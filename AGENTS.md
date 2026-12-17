# korpe-demo: uputstvo za agenta

## Ko sam i zašto ovo pravim

Ja sam Dalibor, inženjer elektrotehnike i računarstva. Od 2012. vodim DT Creative Solutions, studio za sajtove, WooCommerce i Shopify prodavnice i automatizacije. Radio sam automatizacije procesa (Excel VBA, n8n). Gradim uz Cursor i Claude Code. Napravio sam Budžetko (Google Play), Plemenito i FluentSpeak. Svi moji projekti su opisani u `docs/o-meni.md`.

Ovaj projekat je demo za razgovor za posao u firmi 2DIGIT d.o.o. Razgovor je 12.1.2027. 2DIGIT je slovenačka e-commerce firma koja prodaje sopstvene proizvode online u 19 zemalja. Pozicija je "vibe coder": interni alati, API integracije i alati sa jezičkim modelima za mejlove, komentare i napuštene korpe. Detalji pripreme su u `docs/2digit-priprema.md`, a plan izrade je u `docs/PLAN.md`.

Rok: demo mora da bude gotov i na Vercelu do 3.1.2027.

## Šta aplikacija radi

Interni alat za tim podrške i marketinga:

1. Lista napuštenih korpi sa filterom po zemlji i statusu
2. Za izabranu korpu Claude napiše kratak lični mejl na jeziku kupca (sl, hr, hu, cs, sk, ro, bg, pl...)
3. Čovek pregleda, izmeni ako treba i odobri. Ništa se ne šalje kupcu automatski. Odobren mejl dobija status "approved", pravo slanje nije deo demoa
4. Recenzije: Claude ih razvrsta (praise, complaint, question) i predloži odgovor na jeziku recenzije, čovek odobri
5. Pregled: broj obrađenih korpi, odobrenih mejlova, vrednost korpi za koje je mejl odobren i trošak poziva modela
6. Opciono na kraju: uvoz korpi iz WooCommerce REST API-ja test prodavnice

## Tehnologije

- Next.js (App Router) + TypeScript + Tailwind, u podfolderu `web/`
- Supabase: Postgres, Auth (magic link), RLS na svim tabelama
- Anthropic TypeScript SDK (`@anthropic-ai/sdk`), poziva se samo sa servera (route handler ili server action)
- Model se čita iz env promenljive `ANTHROPIC_MODEL`, ne piše se direktno u kod
- zod za proveru unosa i odgovora modela
- Vitest za testove
- Deploy na Vercel, root directory `web`

## Pravila

- Meni odgovaraj na srpskom, kratko i jasno. Kod, komentari, nazivi i commit poruke su na engleskom.
- Pre svake veće izmene napiši plan u 3 do 5 rečenica i sačekaj da potvrdim.
- Nikad ne spajaj granu u main i ne guraj direktno na main bez mog izričitog odobrenja u četu ('može' ili 'spoji'). Kad završiš posao na grani, pushuj granu, pošalji izveštaj i čekaj. Izuzetak su samo sitnice za koje ti izričito kažem 'commit i push na main'.
- Radi u malim koracima. Posle svakog koraka aplikacija mora da se pokrene bez greške.
- Nikad ne stavljaj ključeve u kod ni u Git. Sve tajne idu u `web/.env.local`, a u `web/.env.example` samo nazivi promenljivih.
- `ANTHROPIC_API_KEY` i `SUPABASE_SERVICE_ROLE_KEY` se koriste samo na serveru, nikad u kodu koji ide u browser.
- Svi podaci kupaca su izmišljeni (seed skripta). Ne koristi prava imena ni prave adrese.
- Odgovor modela uvek proveri sa zod šemom pre upisa u bazu. Ako ne prođe, prikaži grešku, ne upisuj.
- Zapiši broj ulaznih i izlaznih tokena za svaki poziv, da bi se računao trošak.
- Za logiku koja nije UI (pravljenje prompta, računanje troška, parsiranje odgovora) napiši Vitest testove.
- Ako nešto ne znaš ili nisi siguran kako radi neka biblioteka, reci, nemoj da nagađaš. Proveri u zvaničnoj dokumentaciji.
- Kad završiš korak iz `docs/PLAN.md`, označi ga sa [x].
