// Speichert einen Eintrag in der Datenbank (Supabase).
// Die Zugangsdaten stehen in config.js.
async function speichereInDatenbank(tabelle, eintrag) {
  const antwort = await fetch(
    SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/" + tabelle,
    {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(eintrag)
    }
  );

  if (!antwort.ok) {
    throw new Error("Fehler " + antwort.status + ": " + (await antwort.text()));
  }
}

// Schickt ein Formular ab und zeigt eine Rückmeldung an.
// Gibt true zurück, wenn das Speichern geklappt hat.
async function sendeFormular(formular, meldung, tabelle, eintrag, dankeText) {
  if (!SUPABASE_URL.startsWith("https://")) {
    meldung.textContent = "Die Datenbank ist noch nicht verbunden (siehe config.js).";
    return false;
  }

  const knopf = formular.querySelector("button[type=submit]");
  knopf.disabled = true; // verhindert doppeltes Absenden
  meldung.textContent = "Wird gesendet …";

  try {
    await speichereInDatenbank(tabelle, eintrag);
    meldung.textContent = dankeText;
    return true;
  } catch (fehler) {
    console.error(fehler); // Details stehen in der Browser-Konsole
    meldung.textContent =
      "Das hat leider nicht geklappt. Ihre Eingaben sind noch da, bitte versuchen Sie es noch einmal.";
    return false;
  } finally {
    knopf.disabled = false;
  }
}

const terminForm = document.getElementById("termin-form");

if (terminForm) {
  const anfrageFuer = document.getElementById("anfrage-fuer");

  const personFeld = document.getElementById("person-name-feld");
  const personName = document.getElementById("name-unterstuetzte-person");

  const gemeinschaftFeld = document.getElementById("gemeinschaft-name-feld");
  const gemeinschaftName = document.getElementById("name-gemeinschaft");

  function aktualisiereNamensfelder() {
    const fuerAnderePerson = anfrageFuer.value === "andere-person";
    const fuerGemeinschaft = anfrageFuer.value === "gemeinschaft";

    personFeld.hidden = !fuerAnderePerson;
    personName.required = fuerAnderePerson;
    if (!fuerAnderePerson) personName.value = "";

    gemeinschaftFeld.hidden = !fuerGemeinschaft;
    gemeinschaftName.required = fuerGemeinschaft;
    if (!fuerGemeinschaft) gemeinschaftName.value = "";
  }

  anfrageFuer.addEventListener("change", aktualisiereNamensfelder);
  aktualisiereNamensfelder();

  terminForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = terminForm.elements["name"].value.trim();
    const anfrageFuerText =
      anfrageFuer.options[anfrageFuer.selectedIndex].text;
    const thema = terminForm.elements["thema"].value;
    const ort = terminForm.elements["ort"].value;
    const format = terminForm.elements["format"].value;
    const datum = terminForm.elements["datum"].value;
    const uhrzeit = terminForm.elements["uhrzeit"].value;

    let zusaetzlicherName = "";

    if (anfrageFuer.value === "andere-person") {
      zusaetzlicherName = ` Name der unterstützten Person: ${personName.value.trim()}.`;
    } else if (anfrageFuer.value === "gemeinschaft") {
      zusaetzlicherName = ` Name der Einrichtung oder Gemeinschaft: ${gemeinschaftName.value.trim()}.`;
    }

    const eintrag = {
      name: name,
      email: terminForm.elements["email"].value.trim(),
      anfrage_fuer: anfrageFuer.value,
      name_person: personName.value.trim() || null,
      name_gemeinschaft: gemeinschaftName.value.trim() || null,
      thema: thema,
      ort: ort,
      format: format,
      datum: datum,
      uhrzeit: uhrzeit
    };

    const datumText = datum.split("-").reverse().join(".");
    const dankeText =
      `Vielen Dank, ${name}. Ihre Anfrage für ${format} zum Thema „${thema}“ (${ort}) am ${datumText} um ${uhrzeit} Uhr wurde gespeichert. ${anfrageFuerText}.${zusaetzlicherName}`;

    const erfolgreich = await sendeFormular(
      terminForm,
      document.getElementById("bestaetigung"),
      "terminanfragen",
      eintrag,
      dankeText
    );

    if (!erfolgreich) return;

    terminForm.reset();
    aktualisiereNamensfelder();
  });
}

const kontaktForm = document.getElementById("kontakt-form");

if (kontaktForm) {
  kontaktForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const erfolgreich = await sendeFormular(
      kontaktForm,
      document.getElementById("kontakt-bestaetigung"),
      "kontaktnachrichten",
      {
        name: kontaktForm.elements["name"].value.trim(),
        email: kontaktForm.elements["email"].value.trim(),
        nachricht: kontaktForm.elements["nachricht"].value.trim()
      },
      "Vielen Dank! Ihre Nachricht wurde gespeichert."
    );

    if (!erfolgreich) return;

    kontaktForm.reset();
  });
}

const datumsFeld = document.getElementById("datum");

if (datumsFeld) {
  const heute = new Date();
  const lokalesDatum = new Date(
    heute.getTime() - heute.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  datumsFeld.min = lokalesDatum;
}

// Klappt auf der Angebotsseite das Thema auf, das in der Adresse steht
// (z. B. angebote.html#geraete von der Startseite aus)
function oeffneThemaAusAdresse() {
  const thema = document.getElementById(location.hash.slice(1));
  if (thema && thema.tagName === "DETAILS") thema.open = true;
}

window.addEventListener("hashchange", oeffneThemaAusAdresse);
oeffneThemaAusAdresse();
