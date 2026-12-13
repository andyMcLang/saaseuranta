// server.js
// KÄYNNISTÄÄ palvelimen. Reitit ovat app.js:ssä; tämä tiedosto vain avaa oven.
// Käynnistä projektin juuressa tai missä tahansa projektin kansiossa: npm start
// Pysäytä terminaalissa: Ctrl+C
//
// Palvelin EI lopu itsestään, vaan jää odottamaan pyyntöjä: terminaali pysyy varattuna.
// Se ei myöskään huomaa koodimuutoksia: pysäytä (Ctrl+C) ja käynnistä uudelleen.

// Oma tiedosto tuodaan polulla:
//   ./   = samassa kansiossa kuin tämä tiedosto (ilman sitä Node etsisi node_modulesista)
//   .js  = pääte on pakollinen omissa tiedostoissa, muuten tulee virhe "Cannot find module"
// Aaltosulkeita ei ole, koska app.js vie sovelluksen oletusvientinä (export default).
import app from "./app.js";

// app.listen(portti, funktio) käynnistää palvelimen kuuntelemaan pyyntöjä.
//   3000 = portti. Samalla koneella voi olla monta palvelinta, ja portti erottaa ne
//          (kuin asunnon numero saman talon osoitteessa).
//   localhost = tämä oma tietokone.
//   Funktio ajetaan kerran, kun palvelin on valmis vastaanottamaan pyyntöjä.
// Jos portti on jo varattu (palvelin käynnissä toisessa terminaalissa), tulee virhe EADDRINUSE.
app.listen(3000, () => {
  console.log("Palvelin käynnistyi osoitteessa http://localhost:3000");
});
