# 2DIGIT: priprema za razgovor

16.12.2026. · @Dalibor

## Razgovor i firma

Razgovor je u utorak 12.1.2027. u 10:30, uživo, kod Tilena Gašperšiča, vlasnika i direktora. Traje oko 45 minuta. Mesto je Zgornji Brnik 130u, 4210 Brnik, pored aerodroma. Termin se zakazuje i menja preko [calyclo.com/tilen/razgovor-vibe-coder](https://calyclo.com/tilen/razgovor-vibe-coder). Od Obrova je oko 110 km, sat i po vožnje, pa kreni najkasnije u 8:30.

2DIGIT je e-commerce firma iz Trzina. Prodaju sopstvene proizvode online u 19 zemalja, najviše srednje, istočne i južne Evrope. Skladište i operativa su na Brniku, a marketing u Trzinu. Za praćenje profita i reklama po domenima koriste alat [Florex](https://florex.io), koji je verovatno njihov interni ili partnerski softver.

Iz oglasa ([kopija na HubMub](https://www.hubmub.com/jobs/952427/programer-s-pomocjo-umetne-inteligence-ai-vibe-coder)): posao je održavanje internih sistema (kadrovska, podrška, analitika), API integracije i integracije sa jezičkim modelima za odeljenja, i razvoj alata za mejlove, komentare i napuštene korpe. **Obavezno:** radno poznavanje alata veštačke inteligencije, iskustvo sa Cursor editorom i osnovno razumevanje kako softver radi i kako se štiti. **Poželjno:** Next.js, Supabase ili Laravel, iskustvo u e-commerceu i sa uvođenjem ovih alata u firmu. Programersko iskustvo je prednost, ali nije uslov. Dakle traže čoveka koji zna alate i procese i ume da ih poveže, a ne klasičnog programera.

Šta traže kao osobu: samostalnost, proaktivnost, da ne kriješ greške ni pred vodstvom, i da tražiš kako da firma više zaradi.

Uslovi iz oglasa: 2.000 do 4.000 € bruto plus nagrade za uspešnost, neodređeno sa 6 meseci probnog rada, hibridno, Mengeš ili Ljubljana, oprema po izboru. Prihode i broj zaposlenih nisam potvrdio.

## Plan pripreme do 12.1.

Imaš skoro četiri nedelje. Najviše vredi mali demo koji povezuje prodavnicu sa jezičkim modelom, jer je to tačno posao iz oglasa: mejlovi, komentari i napuštene korpe. Ostalo je vežba engleskog i probni razgovori. Računaj oko sat dnevno, više kad imaš slobodan dan.

**16. do 22.12.**

- [ ] Zakaži utorak 12.1. u 10:30 i stavi termin u kalendar sa podsetnikom dan ranije
- [ ] Instaliraj Cursor i radi u njemu od sada, jer je iskustvo sa Cursorom obavezno u oglasu. Laravel samo osnove: prvih 10 lekcija besplatnog kursa *30 Days to Learn Laravel* na Laracasts
- [ ] Prođi hank.si i najindom.si kao kupac, sve do plaćanja, i zapiši šta je sporo, zbunjujuće ili ručno
- [ ] Čim znaš raspored, zamoli vođu smene da 11.1. ne budeš na noćnoj i da ti 12.1. bude slobodan
- [ ] Svaki dan izgovori pitch naglas, na engleskom, sa štopericom

**23. do 29.12.**

- [ ] Napravi demo alat u Cursoru (opis je u tehničkom delu)
- [ ] Napravi nalog za Claude API i probaj jedan poziv iz koda, da znaš koliko košta i kako se ponaša
- [ ] Prvi probni razgovor sa Claudeom (prompt je pri kraju dokumenta)

**30.12. do 5.1.**

- [ ] Demo na GitHub, sa README fajlom i dve slike ekrana, a ako stigneš i online
- [ ] Zapiši tri konkretne ideje za 2DIGIT, svaku u jednoj rečenici sa koristi za firmu
- [ ] Dva probna razgovora, jedan samo tehnički

**6. do 11.1.**

- [ ] Još dva probna razgovora, poslednji najkasnije 10.1.
- [ ] Proveri da Plemenito i demo rade sa telefona i laptopa
- [ ] Prođi spisak za dan pre razgovora (kraj dokumenta)

## Prednosti i slabosti

Tvoja prednost nije broj godina klasičnog programiranja, nego spoj razumevanja poslovnih procesa i brzine pravljenja alata. Slabosti su poznate i za svaku imaš spreman odgovor, pa ih ne izbegavaj kad ih pomenu.

**Prednosti koje provlačiš kroz odgovore**

- Razumeš procese iznutra: nabavka, fakture, flota, SAP, dobavljači, kupci
- E-commerce od 2012: WooCommerce i Shopify prodavnice za klijente u pet zemalja
- Već si radio tačno ovo: automatizacije koje štede sate (OMV makro, n8n tokovi)
- Gotovi proizvodi koji rade: Budžetko na Google Play, Plemenito za par dana
- Inženjer elektrotehnike i računarstva, pa razumeš i tehničku stranu, ne samo alat

**Slabosti i kako da odgovoriš**

| Slabost | Šta da uradiš ili kažeš |
| --- | --- |
| Laravel nisi koristio u produkciji | Laravel je samo jedna od tri poželjne opcije, a Next.js i Supabase već znaš. Reci da su ti to glavni alati i da Laravel znaš osnovno. |
| Nisi radio kao programer u timu firme | „For 14 years I've built for paying clients and shipped my own products. I use Git every day, write tests and review every change before it goes live.“ |
| Mogu da misle da vibe coding znači kopiranje bez razumevanja | Ispričaj grešku 1880.50 iz Plemenita: alat je pogrešio, ti si proverio, ispravio i pokrio testom. |
| Slovenački još nije tečan | „I understand most of it, I'm in a course, and English is my working language. You sell in 19 countries, so a lot of the work is in English anyway.“ |
| Obrov je oko 110 km od Brnika | Odluči pre razgovora koliko dana nedeljno možeš da dolaziš i da li bi se selio bliže Ljubljani. Reci samo ono što stvarno misliš. |
| U Epadi si tek od oktobra | „The port was how I moved to Slovenia. Building tools is what I'm good at and what I want to do every day.“ |
| Engleski pod stresom | Vežba naglas i nekoliko fraza za kupovanje vremena (deo o engleskom). Bolje je kratko zastati nego žuriti. |

## Tehnička priprema

Cilj nije da postaneš klasičan programer za mesec dana, nego da doneseš radni alat koji rešava problem iz njihovog oglasa i da svojim rečima objasniš kako radi.

**Demo alat: napuštene korpe i odgovori kupcima**

Pravi ga u Cursoru, u Next.js i Supabase, koje već znaš i koji su na njihovom spisku poželjnog. Šta radi:

1. Povlači napuštene korpe i porudžbine iz WooCommerce test prodavnice preko REST API-ja. Ako nemaš vremena za test prodavnicu, koristi izmišljene podatke u bazi
2. Za svaku napuštenu korpu Claude API napiše kratak lični mejl na jeziku kupca (slovenački, hrvatski, mađarski...), jer oni prodaju u 19 zemalja
3. Čovek pregleda i odobri mejl pre slanja. Ništa ne ide kupcu automatski
4. Recenzije i komentari: model ih razvrsta na pohvalu, žalbu i pitanje i predloži odgovor
5. Pregled: koliko korpi je obrađeno, koliko mejlova odobreno i koliko su koštali pozivi modela

Uz Cursor i Claude Code to je tri do četiri večeri. API ključ stoji samo u env promenljivoj na serveru, podaci kupaca su izmišljeni, a login je kao na Plemenitom. Kod ide na GitHub sa README fajlom (koji problem rešava, kako se pokreće, šta bi sledeće dodao), a aplikacija na Vercel kao Plemenito, da je otvoriš i sa telefona.

**Šta moraš da objasniš svojim rečima**

- Jezički modeli u praksi: API poziv, prompt sa podacima iz baze, trošak po pozivu, zašto čovek odobrava pre slanja, kako proveravaš da model ne izmišlja
- Lični podaci kupaca: šta sme da ide modelu, GDPR, ugovor o obradi podataka sa dobavljačem modela
- Cursor i Claude Code: kako opisuješ zadatak, kako čitaš izmene pre prihvatanja, kad zaustaviš alat i radiš drugačije
- Git: grane, commit poruke, pull request, vraćanje izmene kad nešto pukne
- Deployment: šta se dešava od pusha do produkcije, migracije baze, zašto se kod ne menja direktno na serveru
- Bezbednost: ključevi u env a ne u kodu, provera unosa na serveru, uloge i prava, RLS u Supabaseu
- Integracije: REST API, webhook naspram periodičnog povlačenja, ograničenje broja poziva, šta kad drugi sistem ne odgovori
- Laravel osnovno: šta su rute, kontroleri, Eloquent i migracije, da prepoznaš kad ih pominju

**Tehnička pitanja koja mogu da padnu**

- *How would you use AI for abandoned carts?* Podaci iz korpe idu u prompt, model napiše mejl na jeziku kupca, čovek odobri, a meriš koliko se korpi vrati.
- *Can we send customer data to an AI provider?* Samo ono što je neophodno, bez nepotrebnih ličnih podataka, uz ugovor o obradi podataka i evropska podešavanja gde postoje.
- *How do you stop the model from making things up?* Daješ mu tačne podatke, suziš zadatak, čovek proverava, testiraš na stvarnim primerima.
- *How would you sync orders from our shops to the warehouse?* Webhook za nove porudžbine, red za obradu, ponovni pokušaj i log grešaka.
- *How do you make sure you don't break production?* Grana, testovi, provera na test okruženju, mali koraci, mogućnost vraćanja.
- *Where do you keep API keys?* U env na serveru, nikad u Gitu, različiti ključevi za test i produkciju.
- *What do you do when the tool writes code you don't understand?* Pitaš ga da objasni, pročitaš, ne puštaš dok ne razumeš i ne testiraš.
- *How would you estimate a new internal tool?* Prvo razgovor sa ljudima koji će ga koristiti, najmanja verzija za nekoliko dana, pa dorada.

## Pitch o sebi (60 sekundi)

Odgovor na „Tell me about yourself“. Na engleskom, jer ti je Tilen pisao na engleskom. Ako on pređe na slovenački, reci da razumeš skoro sve i da odgovaraš na engleskom.

> I'm Dalibor, an electrical and computer engineer. For two years I ran operations for a fleet of over 100 cars at Henkel Serbia, and the part I liked most was fixing slow processes. I wrote Excel VBA macros that saved two to three hours of manual work every day, and n8n workflows for document deadlines.
>
> Since 2012 I've had my own small studio, building websites, WooCommerce and Shopify shops and automations for clients in five countries. Today I build almost everything with Cursor and Claude Code: my budgeting app Budžetko is live on Google Play, and recently I built Plemenito, a full-stack app with Next.js and Supabase, in a few days.
>
> I moved to Slovenia in October and I'm looking for a job where I can do this every day: take a messy internal process and turn it into a working tool, fast. That's exactly what your ad describes.

Poenta koju treba da zapamti: **razumeš posao (operativa, nabavka, logistika) i brzo praviš alate**. Za njih je to važnije od godina klasičnog programiranja.

## Šta da im pokažeš

Ponesi laptop (napunjen) i telefon sa otvorenim tabovima. Demo za 2DIGIT ide prvi, a iz tabele izaberi još najviše dve stvari, svaku za dva minuta.

**Kako da predstaviš demo (oko 3 minuta)**

1. Problem u jednoj rečenici: *Every abandoned cart is a customer you already paid to bring in, so I built a small tool that tries to win them back.*
2. Uživo: otvoriš jednu korpu, alat napiše mejl na hrvatskom ili mađarskom, ti ga odobriš. Zatim jedna recenzija sa predlogom odgovora.
3. Kako je napravljen, u dve rečenice: Cursor i Claude Code, Next.js i Supabase, ključ samo na serveru, čovek odobrava pre slanja.
4. Šta dalje kod njih: *With your real data, the next step would be measuring how many carts come back and connecting it to your email tool.*
5. Zastani i pitaj: *Is this close to how you handle abandoned carts today?*

Ako internet zakoka, imaš na telefonu snimak ekrana celog toka, oko 30 sekundi.

| Šta | Zašto im je zanimljivo | Šta tačno da pokažeš |
| --- | --- | --- |
| [Plemenito](https://plemenito.vercel.app) | Interni alat iz nule do produkcije za par dana, sa bazom, loginom i automatskim poslovima | Grafikon cena, portfelj, login magic linkom, a na GitHubu kratko kod i testove |
| OMV makro iz Henkela | Isti tip problema kao njihovi interni procesi: ručni podaci, provera, uvoz u sistem | Objasni tok: OMV fajl, uparivanje kartica i vozila, greške, fajl za SAP. Ako imaš snimak ekrana, pokaži |
| [Budžetko](https://budzetko.rs) | Pravi proizvod koji je prošao Google Play pregled i ima korisnike | Aplikaciju na telefonu i kratku priču kako si posle dva odbijanja organizovao testere |

Ako pitaju kako radiš sa alatima, opiši stvarni tok rada na Plemenitom: napišeš zahtev, alat predloži kod, ti proveriš, pokreneš testove, ispraviš i pustiš na Vercel. Pomeni i da je drugi alat (Grok Build) našao grešku u parsiranju iznosa koju si onda ispravio i pokrio testom. To pokazuje da proveravaš, a ne samo kopiraš.

Pre razgovora proveri da Plemenito radi i da grafikon ima liniju, i da na GitHubu repo plemenito ima uredan README.

## Verovatna pitanja i odgovori

Odgovori su kratki namerno. Reci ih svojim rečima, ne napamet.

**Which tools do you use and how?**\
Cursor and Claude Code for building, ChatGPT for quick research, n8n for workflows. I describe the feature, let the tool write it, then I read the diff, run it, test it and fix what's wrong. I never ship code I haven't run.

**Do you know Laravel?**\
My recent work is Next.js and Supabase, which are also on your list. Laravel I know at a basic level, and I know PHP from years of WordPress and WooCommerce work. With Cursor and Claude Code I'd be productive in it within the first weeks.

**Have you worked with Cursor?**\
Yes, I built the abandoned cart demo in Cursor. I use it for work inside the editor and Claude Code for bigger changes across the project, and I review every diff before I accept it.

**Git, deployment, security?**\
GitHub every day, deploy through Vercel on every push. On Plemenito I used row level security in Supabase, kept secrets in environment variables, never in code, and checked inputs on the server.

**Tell us about a mistake you made.** In Plemenito an amount like 1880.50 was read as 188050. Another tool found it in review. I didn't hide it: I fixed the parsing, wrote tests for every number format, and now it's covered. I prefer to say early when something is wrong.

**Give an example of improving a process.** OMV fuel card reconciliation at Henkel: two to three hours of copy-paste every day became a macro that runs in minutes and flags errors before the SAP upload.

**How would you make the company more money?**\
First I'd sit with each department for a day and list where people copy data by hand or wait for someone. Then I'd automate the most expensive ones first: support replies, order and stock syncing, reports. Every hour saved in the warehouse or support is money.

**What would you do in your first 30 days?**\
In the first two weeks I'd sit with support, the warehouse and marketing and list where time is lost. Then I'd pick one problem with a clear number, like abandoned carts or support replies, and ship a first version before the month is over.

**Why us, why leave the port?**\
The port is a job I took to move to Slovenia. My skills are in building and improving systems, and you need exactly that, with fast results instead of long projects.

**Why should we pick you over a younger developer?**\
I understand business processes from the inside: procurement, invoices, logistics, customers. I build fast, and I know which tool actually saves time for the people using it.

**Možeš li već sada da radiš? Slovenački?**\
Vidi poslednji deo o uslovima. Za jezik: „I understand almost everything, I'm in an intensive course, and I'll do the A2 exam soon.“

## Pitanja za njih

Izaberi dva ili tri, ne sva.

1. Which internal systems would I work on first, and what's the most painful process right now?
2. What does your stack look like today: Laravel, something else, where does it run?
3. Who would I work with day to day? Is there another developer, or do I work directly with you and the departments?
4. How do you measure success after the six-month trial?
5. How many days are in the office and where: Brnik or Trzin? (Odgovor ti je bitan zbog putovanja.)
6. What happens with the code I write: is there review, or do I own it end to end?

## Uslovi, plata i početak

**Plata.** Ako pitaju za očekivanja, reci **3.000 € bruto**, uz otvorenost za razgovor. To je sredina raspona iz oglasa (2.000 do 4.000 € bruto) i ostavlja prostor za dogovor. Ako kažu da je niže, donja granica neka ti bude oko 2.500 € bruto. Pitaj i za nagrade za uspešnost.

**Početak.** Probni rad u Epadi traje do 18.01.2027, a posle toga je otkazni rok 60 dana. Odluka posle razgovora 12.1. teško stiže pre 18.1., pa realno računaj na početak u martu. Probaj sa Epadom da dogovoriš kraći rok sporazumnim raskidom (po internom aktu u prvoj godini to nosi naknadu od 100 €). Otkaz daješ tek kad stigne nova kartica. Reci: „My notice period is two months, so I could start in March, and I'll try to agree on an earlier exit with my current employer.“

**Dozvola.** Ako pitaju za papire: „I live and work in Slovenia now. My new permit based on Slovenian descent, with free access to the labour market, is being issued, so you won't need any paperwork for me.“ Ne obećavaj tačan datum dok ne dobiješ odluku.

**Ugovor.** Oglas nudi neodređeno sa 6 meseci probnog rada i hibridni rad. Potvrdi da je redna zaposlitev, ne s.p.

## Engleski

Ne treba ti savršen engleski, nego tečan govor bez dugih pauza. To se dobija samo pričanjem naglas, ne čitanjem.

- Svaki dan 15 minuta naglas: pitch, pa dva pitanja iz ovog dokumenta, sa štopericom
- Jednom nedeljno snimi pitch telefonom i preslušaj. Gledaj da li gutaš kraj rečenice i da li prelaziš 60 sekundi
- Probni razgovori sa Claudeom u glasovnom režimu, sa promptom ispod. On ti posle svakog odgovora ispravlja greške
- Tehničke reči izgovaraj naglas dok ne idu lako: deployment, migration, environment variables, webhook, queue, integration, internal tool

**Fraze koje kupuju vreme**

- *That's a good question, let me think for a second.*
- *Could you say that again? I want to make sure I understand.*
- *Do you mean X or Y?*
- *Let me give you a concrete example.*
- *What I mean is…*
- *I don't know that yet, but here's how I'd find out.*

## Prompt za probni razgovor

Otvori novi razgovor sa Claudeom, uključi glasovni režim, nalepi ovo i odgovaraj glasom. Jedan razgovor traje oko 30 minuta. Za samo tehnički krug dopiši na kraju: *Ask only technical questions this time.*

```
You are Tilen Gašperšič, owner and director of 2DIGIT, an e-commerce company from Slovenia that sells its own products online in 19 countries. The warehouse is in Brnik and marketing is in Trzin. You are interviewing me in person for a "vibe coder" role: maintaining internal systems (HR, support, analytics), API and AI integrations for departments, and building AI tools for emails, reviews and abandoned carts. Required: practical knowledge of AI tools, experience with the Cursor IDE, a basic understanding of how software works and its security. Nice to have: Next.js, Supabase or Laravel, e-commerce background, experience bringing AI into a company. You value independence, initiative, honesty about mistakes and ideas that make the company money.

About me: Dalibor, engineer of electrical engineering and computer science. Two years of fleet, procurement and invoice operations at Henkel Serbia, where I automated OMV fuel card reconciliation with Excel VBA (saving 2 to 3 hours a day) and built n8n workflows. Since 2012 I run a small web studio (WordPress, WooCommerce, Shopify). I build with Claude Code and Cursor: Budžetko (budgeting app on Google Play) and Plemenito (Next.js, Supabase, Vercel). Laravel is new for me. I moved to Slovenia in October and work at the Port of Koper. My English is good but not native, my Slovenian is still basic.

Rules:
1. Run a realistic 30-minute interview in English. Ask one question at a time and wait for my answer.
2. Mix questions: about me, motivation, technical (Laravel, Git, deployment, security, APIs, webhooks), how I work with AI tools, process improvement, business sense, weaknesses, salary and start date.
3. Ask follow-up questions when my answer is vague, like a real owner would. Push back sometimes.
4. After each answer, step out of the role briefly and give feedback in Serbian: what was good, what was missing, English mistakes with the correct version, and a stronger version of my answer in 2 to 3 sentences. Then continue the interview.
5. At the end, give me a score from 1 to 10, the three things to improve before the real interview, and the question I answered worst.
Start with a short greeting and the first question.
```

## Dan pre i dan razgovora

**Ponedeljak 11.1.**

- [ ] Plemenito i demo rade, GitHub repo je javan i README je uredan
- [ ] Laptop i telefon napunjeni, punjač u torbi, tabovi otvoreni: demo, Plemenito, Budžetko, GitHub
- [ ] Dva odštampana CV-a
- [ ] Pročitaj još jednom pitch, svoje tri ideje i dva tri pitanja za njih
- [ ] Odeća spremna, poslovno ali opušteno (firma je e-commerce, ne banka)
- [ ] Spavanje bar sedam sati, bez noćne

**Utorak 12.1.**

- [ ] Polazak najkasnije u 8:30, provera saobraćaja pre polaska
- [ ] Stigni 10 minuta ranije, ne ranije od 15
- [ ] Tokom razgovora: kratki odgovori sa primerom, pa stani i pusti njega da pita dalje
- [ ] Na kraju pitaj koji je sledeći korak i kad možeš da očekuješ odgovor
- [ ] Isti dan pošalji Tilenu kratak mejl zahvalnosti, sa linkom na demo i jednom stvari iz razgovora koja te zainteresovala
