# NBA Memory Quiz

Selainpohjainen NBA-muistivisa, jossa vastaaja syottaa ikansa ja valitsee jokaiselle NBA-joukkueelle ensimmaisena mieleen tulevan pelaajan. Sovellus tukee joukkuekohtaista autocompletea historiallisista pelaajista, henkilokohtaista tulosnakymaa ja julkista top 5 -tulosnakymaa joukkue- ja ikasuodatuksella.

## Paikallinen kaynnistys

1. Asenna riippuvuudet: `npm install`
2. Jata `DATABASE_URL` tyhjaksi, jos haluat kayttaa sisaanrakennettua SQLite-fallbackia
3. Alusta tietokanta: `npm run db:push`
4. Seedaa joukkueet: `npm run db:seed`
5. Tuo historialliset pelaajat: `npm run db:import`
6. Kaynnista sovellus: `npm run dev`

Yhdella komennolla:

`npm run setup`

## Vercel + Supabase

1. Luo Supabase-projekti ilmaisella tierilla
2. Avaa Supabasen Postgres connection string ja aseta se `DATABASE_URL`-ymparistomuuttujaan
3. Aja paikallisesti tai CI:ssa:
   - `npm run db:push`
   - `npm run db:seed`
   - `npm run db:import`
4. Lisaa sama `DATABASE_URL` Vercelin Project Settings -> Environment Variables
5. Deployaa repo Verceliin

Kun `DATABASE_URL` on asetettu, sovellus kayttaa Postgresia. Kun se puuttuu, sovellus kayttaa paikallista SQLite-tiedostoa kansiossa `data/`.
Huoltokomennot `db:push`, `db:seed` ja `db:import` lukevat ensin `.env.local`-tiedoston ja vasta sen jalkeen `.env`:n.

## Tarkistus

- Testit: `npm test`
- Typecheck: `npx tsc --noEmit`
- Production build: `npm run build`

## Datalahteet

- Historiallinen pelaajadata tuodaan Basketball Referencen pohjalta julkaistusta datasetista:
  [sumitrodatta/bball-reference-datasets](https://github.com/sumitrodatta/bball-reference-datasets)
- Franchise-legendat on maaritelty sovelluksen omassa datatiedostossa ensimmaisen version neutraalia vertailua varten.
