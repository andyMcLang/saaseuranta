// app.js
// Express-SOVELLUS: määrittelee reitit eli mihin osoitteisiin palvelin vastaa ja miten.
// Tämä tiedosto EI käynnistä palvelinta (se tehdään server.js:ssä).
//
// Miksi kaksi tiedostoa?
//   app.js    = kioskin hinnasto ja säännöt (reitit)  ← testit (Supertest) tuovat tämän
//   server.js = kioskin oven avaaminen (listen)       ← sinä ajat tämän: npm start
// Testit tarvitsevat vain sovelluksen. Jos tämä tiedosto kutsuisi listen-metodia,
// testi käynnistäisi oikean palvelimen, joka jäisi pyörimään ja varaisi portin 3000.
//
// Reitit:
//   GET /                    → käyttöliittymä public/index.html (express.static hoitaa)
//   GET /api/weather         → kaikki säätiedot (koko data/weather.json)
//   GET /api/weather/:nimi   → yhden kaupungin säätiedot, tuntematon kaupunki → 404
// /api/-alkuiset polut palauttavat JSON-dataa ohjelmille (esim. public/sovellus.js).
//
// Data luetaan tiedostosta data/weather.json, jonka npm run fetch luo.
// Palvelin EI kysy Open-Meteolta itse.

// import express ILMAN aaltosulkeita: Express antaa yhden pääasian (oletusvienti, default export).
// Paketti tulee node_modules-kansiosta (npm install express), siksi ei node:-etuliitettä.
// { readFile } aaltosulkeissa: node:fs/promises sisältää monta funktiota, tästä valitaan yksi.
import express from "express";
import { readFile } from "node:fs/promises";

// express() luo sovellus-olion. Kaikki reitit lisätään tähän olioon, ja olio sisältää
// valmiiksi myös metodit get ja listen.
const app = express();

// --- Käyttöliittymän tiedostot ---
// express.static palvelee public-kansion tiedostot sellaisinaan, ilman omia reittejä:
//   /             → public/index.html (index.html on etusivun oletusnimi)
//   /sovellus.js  → public/sovellus.js
// app.use = "käytä tätä jokaiselle pyynnölle". Express käy tiedoston läpi ylhäältä alas, ja
// ensimmäinen vastaaja hoitaa pyynnön. Jos public-kansiossa ei ole pyydettyä tiedostoa
// (esim. /api/weather), pyyntö jatkaa alla oleviin reitteihin.
// Tiedostot luetaan levyltä joka pyynnöllä: kun muutat public-kansiota, pelkkä F5 riittää.
// Kun muutat tätä tiedostoa, palvelin pitää käynnistää uudelleen.
app.use(express.static("public"));

// Reitin rakenne: app.get(polku, (req, res) => { ... })
//   get  = vastaa GET-pyyntöön (selain tekee GET-pyynnön, kun osoite kirjoitetaan osoiteriville)
//   polku = osoitteen loppuosa, esim. "/api/weather" → http://localhost:3000/api/weather
//   req  = request eli PYYNTÖ: kaikki tieto siitä, mitä selain kysyi (esim. req.params)
//   res  = response eli VASTAUS: olio, jolla vastaus lähetetään takaisin
// Funktio ajetaan JOKA KERTA, kun joku pyytää tätä polkua.
// Jos pyyntö ei osu public-kansion tiedostoon eikä mihinkään reittiin, Express vastaa itse: 404 "Cannot GET /polku".

// --- Kaikki säätiedot ---
// async, koska readFile on hidas (levyltä luku) ja vaatii awaitin.
//
// Tämä on vaiheen 3 tallennus käänteisenä:
//   tallennus: olio → JSON.stringify → teksti → writeFile → tiedosto
//   luku:      tiedosto → readFile → teksti → JSON.parse → olio → res.json → selain
app.get("/api/weather", async (req, res) => {
  try {
    // Polku "data/weather.json" lasketaan siitä kansiosta, josta palvelin käynnistettiin.
    // npm start siirtyy aina projektin juureen, joten se osuu oikein. Pelkkä
    // "node .\server.js" src-kansiosta etsisi src\data\weather.json ja antaisi 503.
    const jsonTeksti = await readFile("data/weather.json", "utf8");
    // JSON.parse = JSON.stringifyn vastakohta: teksti → olio.
    const saatiedot = JSON.parse(jsonTeksti);
    // res.json muuttaa olion JSON-tekstiksi itse ja kertoo selaimelle, että vastaus on JSONia.
    res.json(saatiedot);
  } catch (virhe) {
    console.error("Virhe säähavaintojen luvussa:", virhe.message);

    // virhe.code kertoo Noden tiedostovirheen tyypin. ENOENT = tiedostoa ei ole
    // (weather.json on .gitignoressa, joten sitä ei ole ennen ensimmäistä npm run fetch -ajoa).
    // === vertaa ("on täsmälleen sama kuin"), = sijoittaa.
    // Rikkinäisessä JSONissa JSON.parse heittää virheen, jolla ei ole code-kenttää,
    // jolloin virhe.code on undefined ja ajetaan else-haara.
    //
    // Tilakoodit:
    //   503 = palvelu ei ole vielä käytettävissä: palvelin toimii, mutta dataa ei ole haettu
    //   500 = palvelimen sisäinen virhe: jotain odottamatonta (esim. rikkinäinen tiedosto)
    // res.status(koodi) asettaa tilakoodin ennen vastauksen lähettämistä.
    //
    // Virheetkin vastataan JSON-oliona { virhe: "..." } eikä pelkkänä tekstinä, jotta
    // käyttöliittymä voi aina tehdä vastaus.json() ja tarkistaa, onko kenttä virhe olemassa.
    // Jokaisessa haarassa lähetetään täsmälleen YKSI vastaus (kaksi antaisi virheen
    // "Cannot set headers after they are sent").
    if (virhe.code === "ENOENT") {
      res.status(503).json({
        virhe: "Säätietoja ei ole vielä haettu. Aja 'npm run fetch' ensin.",
      });
    } else {
      res.status(500).json({ virhe: "Säähavaintojen luku epäonnistui." });
    }
  }
});

// --- Yhden kaupungin säätiedot ---
// :nimi on REITTIPARAMETRI eli paikkamerkki: siihen kohtaan osoitetta voi tulla mitä tahansa,
// ja Express tallentaa sen olioon req.params samalla nimellä.
//   /api/weather/Helsinki → req.params.nimi === "Helsinki"
//   /api/weather/Oulu     → req.params.nimi === "Oulu"
// Yksi reitti riittää kaikille kaupungeille, myös listaan myöhemmin lisättäville.
// Ääkköset toimivat: selain koodaa ne osoitteessa (Hämeenlinna → H%C3%A4meenlinna)
// ja Express purkaa koodauksen automaattisesti.
app.get("/api/weather/:nimi", async (req, res) => {
  // toLowerCase() muuttaa tekstin pienaakkosiksi. "helsinki" ja "Helsinki" eivät ole
  // JavaScriptille sama asia, mutta kun MOLEMMAT puolet muutetaan pieniksi, vertailu
  // ei riipu kirjainkoosta: /api/weather/helsinki ja /api/weather/HELSINKI toimivat.
  const kaupunki = req.params.nimi.toLowerCase();
  try {
    const jsonTeksti = await readFile("data/weather.json", "utf8");
    const saatiedot = JSON.parse(jsonTeksti);

    // saatiedot on OLIO { haettu, kaupungit }, ja taulukko on sen kentässä kaupungit.
    // find on TAULUKON metodi, joten se kutsutaan saatiedot.kaupungit-taulukolle.
    // (saatiedot.find antaisi virheen "saatiedot.find is not a function".)
    //
    // find käy taulukon alkiot läpi ja palauttaa ENSIMMÄISEN, jolle ehto on tosi.
    // Jos mikään ei täsmää, se palauttaa undefined.
    // (saa) => ... on ehto, joka ajetaan jokaiselle kaupungille vuorollaan.
    // Kentän nimi on nimi, koska haeSaa (fetchWeather.js) tallensi sen sillä nimellä.
    const kaupunkiData = saatiedot.kaupungit.find(
      (saa) => saa.nimi.toLowerCase() === kaupunki,
    );

    // Löytyi → olio (tosi), ei löytynyt → undefined (epätosi).
    // Sama periaate kuin fetchWeather.js:n if (tulos.virheviesti).
    if (kaupunkiData) {
      res.json(kaupunkiData);
    } else {
      // 404 = ei löytynyt. Osoite on oikeaa muotoa, mutta tällaista kaupunkia ei ole datassa.
      res.status(404).json({ virhe: "Kaupunkia ei löytynyt säätiedoista." });
    }
  } catch (virhe) {
    // Sama virheenkäsittely kuin /api/weather-reitissä (ks. selitys yllä).
    console.error("Virhe säähavaintojen luvussa:", virhe.message);
    if (virhe.code === "ENOENT") {
      res.status(503).json({
        virhe: "Säätietoja ei ole vielä haettu. Aja 'npm run fetch' ensin.",
      });
    } else {
      res.status(500).json({ virhe: "Säähavaintojen luku epäonnistui." });
    }
  }
});

// export default vie sovellus-olion ulos tiedostosta, jotta server.js (ja myöhemmin
// testit) voivat tuoda sen: import app from "./app.js".
// Olio kulkee kaikkine metodeineen, joten server.js voi kutsua app.listen ilman
// omaa import expressiä.
export default app;
