# NBA Memory Quiz

Selainpohjainen NBA-muistivisa, jossa vastaaja syottaa ikansa ja valitsee jokaiselle NBA-joukkueelle ensimmaisena mieleen tulevan pelaajan. Sovellus tukee joukkuekohtaista autocompletea historiallisista pelaajista, henkilokohtaista tulosnakymaa ja julkista top 5 -tulosnakymaa joukkue- ja ikasuodatuksella.

## Kaynnistys

1. Asenna riippuvuudet: `npm install`
2. Alusta tietokanta: `npm run db:push`
3. Seedaa joukkueet: `npm run db:seed`
4. Tuo historialliset pelaajat: `npm run db:import`
5. Kaynnista sovellus: `npm run dev`

## Tarkistus

- Testit: `npm test`
- Typecheck: `npx tsc --noEmit`
- Production build: `npm run build`

## Datalahteet

- Historiallinen pelaajadata tuodaan Basketball Referencen pohjalta julkaistusta datasetista:
  [sumitrodatta/bball-reference-datasets](https://github.com/sumitrodatta/bball-reference-datasets)
- Franchise-legendat on maaritelty sovelluksen omassa datatiedostossa ensimmaisen version neutraalia vertailua varten.
