# saaseuranta

Node.js-harjoitusprojekti: hakee usean kaupungin sääennusteen [Open-Meteo](https://open-meteo.com/)-rajapinnasta (ei API-avainta), tallentaa sen JSON-tiedostoon ja tarjoaa sen myöhemmin Express-rajapinnan ja yksinkertaisen käyttöliittymän kautta.

## Kansiorakenne

| Kansio | Tarkoitus |
| --- | --- |
| `src/` | Sovelluksen koodi (säänhaku, myöhemmin Express-palvelin) |
| `data/` | Haettu säädata JSON-tiedostoina |
| `public/` | Käyttöliittymän staattiset tiedostot |
| `tests/api/` | Supertest-rajapintatestit |
| `tests/e2e/` | Playwright-käyttöliittymätestit |
| `tests/robot/` | Robot Framework -testit (suunnitteilla) |
| `.github/workflows/` | GitHub Actions -CI |

## Vaatimukset

- Node.js 20 tai uudempi

## Käyttö

```bash
npm run fetch   # hakee säätiedot, tulostaa ne ja tallentaa ne tiedostoon data/weather.json
```

Kaupungit (Helsinki, Tampere, Turku, Oulu, Rovaniemi) haetaan samanaikaisesti `Promise.all`illa. Jos yhden kaupungin haku epäonnistuu, muut tulostuvat silti.

Tiedot tallennetaan tiedostoon `data/weather.json`. Kansio luodaan automaattisesti, eikä tiedostoa tallenneta Gitiin, koska se syntyy uudelleen joka ajolla. Rakenne:

```json
{
  "haettu": "2026-12-07T19:55:34.035Z",
  "kaupungit": [
    {
      "nimi": "Helsinki",
      "lampotila": 3.8,
      "yksikko": "°C",
      "paivitetty": "2026-12-07T21:00",
      "ennuste": { "paivat": ["2026-12-07", "..."], "max": [3.9, "..."], "min": [-0.5, "..."] }
    },
    { "nimi": "Oulu", "virheviesti": "Palvelin palautti virheen: 400" }
  ]
}
```

Epäonnistunut haku tallentuu kenttänä `virheviesti` säätietojen sijaan.

Esimerkkituloste:

```
Haetaan säätietoja: Helsinki, Tampere, Turku, Oulu, Rovaniemi

Helsinki: -0.7 °C
Päivitetty: 25.11.2026 klo 23.00
Kolmen päivän ennuste:
  25.11.2026: -0.8 ... 1.5 °C
  26.11.2026: -3.1 ... 0 °C
  27.11.2026: -4.1 ... -1.2 °C
================================
...
Säätiedot tallennettu tiedostoon data/weather.json
```

### Rajapinta

```bash
npm install     # asentaa riippuvuudet (Express), tarvitaan kerran
npm run fetch   # hakee säätiedot tiedostoon data/weather.json
npm start       # käynnistää palvelimen osoitteeseen http://localhost:3000 (pysäytys: Ctrl+C)
```

Palvelin lukee tiedot tiedostosta `data/weather.json` eikä kysy Open-Meteolta itse. Aja siksi `npm run fetch` ennen ensimmäistä käynnistystä.

| Reitti | Vastaus |
| --- | --- |
| `GET /api/weather` | kaikki säätiedot (`{ haettu, kaupungit }`) |
| `GET /api/weather/:nimi` | yhden kaupungin säätiedot, esim. `/api/weather/Oulu`. Kirjainkoolla ei ole väliä. |

Virhetilanteissa vastaus on muotoa `{ "virhe": "..." }`:

| Tilakoodi | Milloin |
| --- | --- |
| 404 | kaupunkia ei löydy säätiedoista |
| 503 | säätietoja ei ole vielä haettu (`npm run fetch` ajamatta) |
| 500 | säätietojen luku epäonnistui (esim. rikkinäinen tiedosto) |

## Eteneminen

- [x] `src/fetchWeather.js`: Helsingin nykyinen lämpötila
- [x] Useampi kaupunki (haku samanaikaisesti `Promise.all`illa)
- [x] Sääennuste (päivän alin ja ylin lämpötila kolmelle päivälle)
- [x] Tallennus JSON-tiedostoon (`data/weather.json`)
- [x] Express-rajapinta (`/api/weather` ja `/api/weather/:nimi`)
- [x] Käyttöliittymä
- [ ] Playwright-testit (käyttöliittymä)
- [ ] Supertest-testit (rajapinta)
- [ ] Robot Framework -testit (käyttöliittymä ja rajapinta)
- [ ] GitHub Actions -CI

## Testaussuunnitelma ja Laadunvarmistus (QA)

Tämä projekti toimii testiautomaation ja laadunvarmistuksen portfoliona. Sovelluksen arkkitehtuuri on suunniteltu siten, että sitä voidaan testata kattavasti eri tasoilla.

### 1. Tunnistetut riskit (Risk-based testing)
- Ulkoinen riippuvuus: Open-Meteo API saattaa olla alhaalla tai vastata hitaasti.
- Datan eheyden muuttuminen: Rajapinnan palauttama JSON-rakenne voi muuttua.
- Virheensietokyky: Yhden kaupungin säähaun epäonnistuminen ei saa kaataa koko Node.js-prosessia.

### 2. Verifiointipisteet ja Testitasot
Testiautomaatio toteutetaan CI/CD-putkeen (GitHub Actions) seuraavasti:

**API-testaus (Supertest / Jest):**
- Verifioidaan, että `/api/weather` palauttaa HTTP-statuskoodin `200 OK`.
- Verifioidaan, että palautettu JSON-data vastaa odotettua skeemaa (sisältää kentät kaupungin nimelle ja lämpötilalle).
- Verifioidaan negatiivinen skenaario: Miten rajapinta käyttäytyy, jos Open-Meteo on saavuttamattomissa?

**Käyttöliittymätestaus / E2E (Playwright):**
- Verifioidaan DOM:sta, että haetut kaupungit ja lämpötilat renderöityvät käyttäjälle oikein.
- Suoritetaan visuaalinen ja toiminnallinen feature-testaus selaimessa.

**Robot Framework (Browser library ja RequestsLibrary):**
- [ ] Etusivu aukeaa: sivun nimi ja otsikko ovat oikein.
- [ ] Viisi kaupunkia näkyy listassa.
- [ ] Kaupunkirivin muoto on `nimi: lämpötila °C`.
- [ ] Latausteksti katoaa, kun lista on valmis.
- [ ] Virheviesti näkyy, kun säätietoja ei ole haettu.
- [ ] Rajapinta: `/api/weather` palauttaa `200` ja tuntematon kaupunki `404`.

**Tutkiva testaus (Exploratory Testing):**
- Ennen automaation kirjoittamista suoritan sovellukselle aikarajatun tutkivan testauksen (esim. poikkeuksellisten syötteiden tai hitaan verkkoyhteyden simulointi selaintyökaluilla).
