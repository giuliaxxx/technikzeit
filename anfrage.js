// Schickt das Anfrageformular an die Datenbank (Supabase).
const formular = document.querySelector("form");
const statusMeldung = document.querySelector("#formular-status");
const sendenKnopf = formular.querySelector("button[type=submit]");

formular.addEventListener("submit", async function (ereignis) {
  // Verhindert, dass der Browser die Seite neu lädt
  ereignis.preventDefault();

  if (!SUPABASE_URL.startsWith("https://")) {
    statusMeldung.textContent = "Die Datenbank ist noch nicht verbunden. Bitte config.js ausfüllen.";
    return;
  }

  // Eingaben aus dem Formular lesen. Leere freiwillige Felder werden zu null.
  const daten = new FormData(formular);
  const anfrage = {
    name: daten.get("name").trim(),
    email: daten.get("email").trim(),
    telefon: daten.get("telefon").trim() || null,
    leistung: daten.get("leistung"),
    geraet: daten.get("geraet").trim() || null,
    anzahl: Number(daten.get("anzahl")),
    art: daten.get("art"),
    nachricht: daten.get("nachricht").trim(),
    termin: daten.get("termin") || null,
    tageszeit: daten.getAll("tageszeit"), // mehrere Häkchen möglich, daher eine Liste
    einwilligung: daten.get("einwilligung") === "ja"
  };

  sendenKnopf.disabled = true; // verhindert doppeltes Absenden
  statusMeldung.textContent = "Ihre Anfrage wird gesendet …";

  try {
    const antwort = await fetch(SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/anfragen", {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal" // gespeicherte Daten nicht zurückschicken
      },
      body: JSON.stringify(anfrage)
    });

    if (!antwort.ok) {
      throw new Error("Fehler " + antwort.status + ": " + await antwort.text());
    }

    formular.reset();
    statusMeldung.textContent = "Vielen Dank! Ihre Anfrage wurde gespeichert.";
  } catch (fehler) {
    console.error(fehler); // Details stehen in der Browser-Konsole
    statusMeldung.textContent = "Das hat leider nicht geklappt. Ihre Eingaben sind noch da, bitte versuchen Sie es noch einmal.";
  } finally {
    sendenKnopf.disabled = false;
  }
});
