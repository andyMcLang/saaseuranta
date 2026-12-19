// sovellus.js
// Käyttöliittymän koodi: hakee säätiedot omasta rajapinnasta ja näyttää ne sivulla.
// Tämä ajetaan SELAIMESSA, ei Nodessa. Siksi console-tulosteet näkyvät selaimen
// konsolissa (F12 → Console) eivätkä terminaalissa.
//
// Sivulla on neljä mahdollista tilannetta:
//   haku kesken            → "Ladataan säätietoja..." (teksti on valmiina index.html:ssä)
//   kaikki onnistui        → lista kaupungeista
//   yksi kaupunki puuttuu  → sen rivillä virheteksti, muut normaalisti (if/else silmukassa)
//   palvelimen virhe       → virheviesti listan sijaan (catch-lohko)

// document = koko sivu oliona (DOM). querySelector etsii sivulta elementin.
// # tarkoittaa "etsi id:n perusteella": "#tila" löytää elementin <p id="tila">.
// HTML:ssä id kirjoitetaan ilman #-merkkiä, täällä sen kanssa.
const lista = document.querySelector("#kaupungit");
const tila = document.querySelector("#tila");

async function haeSaaTiedot() {
  try {
    // Osoite alkaa pelkällä /-merkillä: selain täydentää alun (http://localhost:3000)
    // itse, koska sivu tuli samalta palvelimelta.
    const vastaus = await fetch("/api/weather");
    // data on onnistuessa { haettu, kaupungit } ja virhetilanteessa { virhe: "..." }.
    const data = await vastaus.json();

    // fetch EI heitä virhettä, kun palvelin vastaa 503 tai 500, joten se tarkistetaan itse.
    // ! = "ei": jos vastaus EI ole ok. Tarkistus on json()-rivin jälkeen, koska
    // virheviesti luetaan datasta. throw keskeyttää ja hyppää catch-lohkoon.
    if (!vastaus.ok) {
      throw new Error(data.virhe);
    }

    // data on olio, ja taulukko on sen kentässä kaupungit.
    for (const kaupunki of data.kaupungit) {
      // createElement luo uuden rivin, mutta vain muistiin. Se näkyy sivulla vasta,
      // kun appendChild lisää sen listaan (silmukan lopussa).
      const li = document.createElement("li");

      // Epäonnistuneella kaupungilla on vain kentät { nimi, virheviesti }.
      // Onnistuneella kenttää virheviesti ei ole, jolloin se on undefined ("ei") ja
      // ajetaan else-haara. Ilman tätä sivulla lukisi "Oulu: undefined undefined".
      if (kaupunki.virheviesti) {
        // Tarkka virheviesti (esim. "Palvelin palautti virheen: 400") on kehittäjälle,
        // joten käyttäjälle näytetään ymmärrettävä teksti.
        li.textContent = `${kaupunki.nimi}: säätietojen haku epäonnistui`;
      } else {
        li.textContent = `${kaupunki.nimi}: ${kaupunki.lampotila} ${kaupunki.yksikko}`;
      }
      lista.appendChild(li);
    }

    // Lista on valmis: tyhjä teksti poistaa lataustekstin näkyvistä.
    tila.textContent = "";
  } catch (virhe) {
    // Sama viesti kahteen paikkaan: konsoliin kehittäjälle ja sivulle käyttäjälle.
    // Viestin kulku: data.virhe → new Error(...) → virhe.message.
    // Tänne tullaan myös, jos palvelimeen ei saada yhteyttä: silloin viesti on selaimen oma.
    console.error("Virhe säähavaintojen haussa:", virhe.message);
    tila.textContent = virhe.message;
  }
}

// Funktion määrittely ei vielä aja sitä. Tämä rivi käynnistää haun, kun sivu avataan.
haeSaaTiedot();
