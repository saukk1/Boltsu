const nimihaku = document.getElementById("nimi");
const hakulomake = document.getElementById("hakulomake");
const puoluevalikko = document.getElementById("puolue");
const lista = document.getElementById("edustajat");
const tilanne = document.getElementById("tilanne");
let edustajat = [];

function naytaEdustajat() {
    const haku = nimihaku.value.trim().toLocaleLowerCase("fi");
    const puolue = puoluevalikko.value;
    const tulokset = edustajat.filter(edustaja => {
        const nimi = (edustaja.first + " " + edustaja.last).toLocaleLowerCase("fi");
        return nimi.includes(haku) && (puolue === "" || edustaja.party === puolue);
    });

    lista.replaceChildren();
    tulokset.forEach(edustaja => {
        const rivi = document.createElement("li");
        rivi.textContent = edustaja.first + " " + edustaja.last + " – " + edustaja.party.toUpperCase();
        lista.appendChild(rivi);
    });

    tilanne.textContent = tulokset.length === 0
        ? "Hakuehdoilla ei löytynyt edustajia."
        : "Edustajia: " + tulokset.length;
}

function taytaPuolueet() {
    const puolueet = [...new Set(edustajat.map(edustaja => edustaja.party))];
    puolueet.sort((a, b) => a.localeCompare(b, "fi"));
    puolueet.forEach(puolue => {
        const vaihtoehto = document.createElement("option");
        vaihtoehto.value = puolue;
        vaihtoehto.textContent = puolue.toUpperCase();
        puoluevalikko.appendChild(vaihtoehto);
    });
}

nimihaku.addEventListener("input", naytaEdustajat);
puoluevalikko.addEventListener("change", naytaEdustajat);
hakulomake.addEventListener("submit", tapahtuma => {
    tapahtuma.preventDefault();
    naytaEdustajat();
});

// PyCharmin HTML-esikatselu ei käynnistä Flaskia. Avataan sen sijaan Flaskin sivu.
if (window.location.protocol === "file:" || window.location.port === "63342") {
    window.location.replace("http://127.0.0.1:5000/");
} else {
    lataaEdustajat();
}

function lataaEdustajat() {
    fetch("/edustajat")
        .then(vastaus => {
            if (!vastaus.ok) throw new Error("Tietojen lataus epäonnistui");
            return vastaus.json();
        })
        .then(data => {
            edustajat = data;
            edustajat.sort((a, b) => a.last.localeCompare(b.last, "fi"));
            taytaPuolueet();
            naytaEdustajat();
        })
        .catch(() => {
            tilanne.textContent = "Edustajatietojen lataaminen epäonnistui. Yritä ladata sivu uudelleen.";
        });
}
