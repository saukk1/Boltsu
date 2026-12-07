const nimihaku = document.getElementById("nimi");
const hakulomake = document.getElementById("hakulomake");
const puoluevalikko = document.getElementById("puolue");
const vaalipiirivalikko = document.getElementById("vaalipiiri");
const jarjestysvalikko = document.getElementById("jarjestys");
const lista = document.getElementById("edustajat");
const tilanne = document.getElementById("tilanne");
let edustajat = [];
let tiedotLadattu = false;
let profiilinAvaaja = null;

function naytaEdustajat() {
    if (!tiedotLadattu) return;

    const haku = nimihaku.value.trim().toLocaleLowerCase("fi");
    const puolue = puoluevalikko.value;
    const vaalipiiri = vaalipiirivalikko.value;
    const tulokset = edustajat.filter(edustaja => {
        const nimi = (edustaja.first + " " + edustaja.last).toLocaleLowerCase("fi");
        return nimi.includes(haku) &&
            (puolue === "" || edustaja.party === puolue) &&
            (vaalipiiri === "" || edustaja.constituency === vaalipiiri);
    });

    tulokset.sort((a, b) => {
        const nimi = a.last.localeCompare(b.last, "fi") || a.first.localeCompare(b.first, "fi");
        if (jarjestysvalikko.value === "puolue") {
            return a.party.localeCompare(b.party, "fi") || nimi;
        }
        if (jarjestysvalikko.value === "ika") {
            // Pienempi syntymävuosi tarkoittaa vanhempaa henkilöä.
            return (a.bornYear || Infinity) - (b.bornYear || Infinity) || nimi;
        }
        return nimi;
    });

    lista.replaceChildren();
    tulokset.forEach(edustaja => {
        const rivi = document.createElement("li");
        const painike = document.createElement("button");
        painike.type = "button";
        painike.className = "nimilinkki";
        painike.textContent = edustaja.first + " " + edustaja.last;
        painike.addEventListener("click", () => naytaProfiili(edustaja));
        rivi.appendChild(painike);
        rivi.append(" – " +
            edustaja.party.toUpperCase() + ", " + edustaja.constituency +
            (edustaja.bornYear ? ", s. " + edustaja.bornYear : "") +
            (edustaja.minister === true ? " – Ministeri (aineiston mukaan)" : ""));
        lista.appendChild(rivi);
    });

    tilanne.textContent = tulokset.length === 0
        ? "Hakuehdoilla ei löytynyt edustajia."
        : "Edustajia: " + tulokset.length;
}

function naytaProfiili(edustaja) {
    profiilinAvaaja = document.activeElement;
    const nimi = edustaja.first + " " + edustaja.last;
    const profiili = document.getElementById("profiili");
    const otsikko = document.getElementById("profiili-otsikko");
    const kuva = document.getElementById("profiilikuva");
    const symboli = document.getElementById("puoluesymboli");
    const twitter = document.getElementById("profiili-twitter");
    const twitterLinkki = document.getElementById("twitter-linkki");

    otsikko.textContent = nimi;
    kuva.alt = "Kuva: " + nimi;
    kuva.onerror = () => {
        kuva.onerror = null;
        kuva.src = "/kuvat/oletus.svg";
        kuva.alt = "Kuvaa ei saatavilla";
    };
    kuva.src = "/kuvat/edustajat/" + edustaja.personNumber + ".jpg";
    document.getElementById("profiili-puolue").textContent = "Puolue: " + (edustaja.party || "Ei tiedossa").toUpperCase();
    symboli.hidden = !edustaja.party;
    symboli.alt = edustaja.party ? edustaja.party.toUpperCase() + "-puolueen symboli" : "";
    symboli.onerror = () => { symboli.hidden = true; };
    symboli.src = "/kuvat/puolueet/" + (edustaja.party || "") + ".jpg";
    document.getElementById("profiili-vaalipiiri").textContent = "Vaalipiiri: " + (edustaja.constituency || "Ei tiedossa");
    document.getElementById("profiili-syntyma").textContent = "Syntymävuosi: " + (edustaja.bornYear || "Ei tiedossa");
    let paikka = "Ei tiedossa";
    if (edustaja.seatNumber === 0) paikka = "Puhemies";
    else if (Number.isInteger(edustaja.seatNumber) && edustaja.seatNumber > 0) paikka = edustaja.seatNumber;
    document.getElementById("profiili-paikka").textContent = "Paikka: " + paikka;

    // Linkki näytetään vain, jos aineistossa on turvallinen Twitter- tai X-osoite.
    twitter.hidden = true;
    try {
        const osoite = new URL(edustaja.twitter);
        if (osoite.protocol === "https:" && ["twitter.com", "www.twitter.com", "x.com", "www.x.com"].includes(osoite.hostname)) {
            twitterLinkki.href = osoite.href;
            twitter.hidden = false;
        }
    } catch (virhe) {
        // Puuttuva tai virheellinen osoite jätetään piiloon.
    }

    profiili.hidden = false;
    profiili.scrollIntoView();
    otsikko.focus();
}

document.getElementById("sulje-profiili").addEventListener("click", () => {
    document.getElementById("profiili").hidden = true;
    if (profiilinAvaaja && profiilinAvaaja.isConnected) profiilinAvaaja.focus();
});

const puoluevarit = {
    sd: "#f4b4b4", ps: "#f9d99b", kok: "#b5d5f1", kesk: "#b9dfbd",
    vihr: "#bce3d3", vas: "#e4b7ce", r: "#f4e3a8", kd: "#d2c5e8", liik: "#c5d8ec"
};

function naytaMinisterit() {
    const kohde = document.getElementById("ministerilista");
    kohde.replaceChildren();
    const ministerit = edustajat.filter(edustaja => edustaja.minister === true);
    const puolueet = [...new Set(ministerit.map(edustaja => edustaja.party || "tuntematon"))].sort();
    if (ministerit.length === 0) {
        kohde.textContent = "Aineistossa ei ole ministeriksi merkittyjä edustajia.";
    }
    puolueet.forEach(puolue => {
        const otsikko = document.createElement("h3");
        const lista = document.createElement("ul");
        otsikko.textContent = puolue.toUpperCase();
        kohde.appendChild(otsikko);
        ministerit.filter(edustaja => (edustaja.party || "tuntematon") === puolue).forEach(edustaja => {
            const rivi = document.createElement("li");
            const painike = document.createElement("button");
            painike.type = "button";
            painike.className = "nimilinkki";
            painike.textContent = edustaja.first + " " + edustaja.last;
            painike.addEventListener("click", () => naytaProfiili(edustaja));
            rivi.appendChild(painike);
            lista.appendChild(rivi);
        });
        kohde.appendChild(lista);
    });
}

function naytaIstuinkartta() {
    const kartta = document.getElementById("paikat");
    const selite = document.getElementById("puoluemerkinnat");
    const muut = document.getElementById("muut-paikat");
    kartta.replaceChildren();
    selite.replaceChildren();
    muut.replaceChildren();
    const puolueet = [...new Set(edustajat.map(edustaja => edustaja.party || "tuntematon"))].sort();
    puolueet.forEach(puolue => {
        const rivi = document.createElement("li");
        const vari = document.createElement("span");
        vari.className = "varimerkki";
        vari.style.backgroundColor = puoluevarit[puolue] || "#ddd";
        vari.setAttribute("aria-hidden", "true");
        rivi.append(vari, " " + puolue.toUpperCase());
        selite.appendChild(rivi);
    });
    const paikat = edustajat.filter(edustaja => Number.isInteger(edustaja.seatNumber) && edustaja.seatNumber > 0 && edustaja.seatNumber <= 199)
        .sort((a, b) => a.seatNumber - b.seatNumber);
    // Paikkanumerot eturiviltä takariville; nolla tarkoittaa puhemiestä.
    const rivienLoput = [16, 38, 64, 96, 126, 155, 181, 199];
    const salirivit = document.createElement("div");
    salirivit.className = "salirivit";
    kartta.appendChild(salirivit);
    const rivit = rivienLoput.map(() => {
        const rivi = document.createElement("div");
        rivi.className = "paikkarivi";
        return rivi;
    });
    // Takarivi ensin: puhemiehen paikka näkyy rivien alapuolella.
    rivit.slice().reverse().forEach(rivi => salirivit.appendChild(rivi));
    paikat.forEach(edustaja => {
        const painike = document.createElement("button");
        const kuvaus = "Paikka " + edustaja.seatNumber + ": " + edustaja.first + " " + edustaja.last + ", " + (edustaja.party || "tuntematon").toUpperCase();
        painike.type = "button";
        painike.textContent = edustaja.seatNumber;
        painike.title = kuvaus;
        painike.setAttribute("aria-label", kuvaus);
        painike.style.backgroundColor = puoluevarit[edustaja.party] || "#ddd";
        painike.addEventListener("click", () => naytaProfiili(edustaja));
        const rivi = rivienLoput.findIndex(loppu => edustaja.seatNumber <= loppu);
        rivit[rivi].appendChild(painike);
    });
    edustajat.filter(edustaja => !Number.isInteger(edustaja.seatNumber) || edustaja.seatNumber < 1 || edustaja.seatNumber > 199)
        .forEach(edustaja => {
            const rivi = document.createElement("li");
            const painike = document.createElement("button");
            painike.type = "button";
            painike.className = "nimilinkki";
            painike.textContent = edustaja.first + " " + edustaja.last;
            painike.addEventListener("click", () => naytaProfiili(edustaja));
            rivi.append(painike, edustaja.seatNumber === 0 ? " – Puhemies" : " – Paikka ei tiedossa");
            muut.appendChild(rivi);
        });
}

function taytaValikko(valikko, arvot, isotKirjaimet = false) {
    const vaihtoehdot = [...new Set(arvot.filter(arvo => arvo))];
    vaihtoehdot.sort((a, b) => a.localeCompare(b, "fi"));
    vaihtoehdot.forEach(arvo => {
        const vaihtoehto = document.createElement("option");
        vaihtoehto.value = arvo;
        vaihtoehto.textContent = isotKirjaimet ? arvo.toUpperCase() : arvo;
        valikko.appendChild(vaihtoehto);
    });
}

function laskePuolueet(henkilot) {
    const maarat = {};
    henkilot.forEach(edustaja => {
        const puolue = edustaja.party || "tuntematon";
        maarat[puolue] = (maarat[puolue] || 0) + 1;
    });
    return maarat;
}

function naytaPaikkajakauma() {
    const kaavio = document.getElementById("puoluekaavio");
    const maarat = laskePuolueet(edustajat);
    const puolueet = Object.keys(maarat).sort((a, b) => maarat[b] - maarat[a] || a.localeCompare(b, "fi"));
    const suurin = Math.max(...Object.values(maarat), 1);

    puolueet.forEach(puolue => {
        const rivi = document.createElement("li");
        const nimi = document.createElement("span");
        const palkki = document.createElement("span");
        const maara = document.createElement("span");
        nimi.textContent = puolue.toUpperCase();
        palkki.className = "palkki";
        palkki.style.width = (maarat[puolue] / suurin * 100) + "%";
        palkki.setAttribute("aria-hidden", "true");
        maara.textContent = maarat[puolue] + " edustajaa";
        rivi.append(nimi, palkki, maara);
        kaavio.appendChild(rivi);
    });
}

function naytaVaalipiiritilastot() {
    const taulukko = document.getElementById("vaalipiiritaulukko");
    const vaalipiirit = [...new Set(edustajat.map(edustaja => edustaja.constituency || "Tuntematon"))];
    vaalipiirit.sort((a, b) => a.localeCompare(b, "fi"));

    vaalipiirit.forEach(vaalipiiri => {
        const alueenEdustajat = edustajat.filter(edustaja => (edustaja.constituency || "Tuntematon") === vaalipiiri);
        const maarat = laskePuolueet(alueenEdustajat);
        const jakauma = Object.keys(maarat).sort((a, b) => a.localeCompare(b, "fi"))
            .map(puolue => puolue.toUpperCase() + " " + maarat[puolue]).join(", ");
        const rivi = document.createElement("tr");
        [vaalipiiri, alueenEdustajat.length, jakauma].forEach(arvo => {
            const solu = document.createElement("td");
            solu.textContent = arvo;
            rivi.appendChild(solu);
        });
        taulukko.appendChild(rivi);
    });
}

// Vain syntymävuosi on tiedossa, joten ikä on yhden vuoden tarkkuudella.
function laskeIka(edustaja) {
    const vuosi = new Date().getFullYear();
    const syntymavuosi = Number(edustaja.bornYear);
    if (!syntymavuosi || syntymavuosi > vuosi || syntymavuosi < 1900) return null;
    return vuosi - syntymavuosi;
}

function naytaIkajakauma() {
    const ryhmat = ["Alle 30", "30–39", "40–49", "50–59", "60–69", "70 tai yli"];
    const maarat = [0, 0, 0, 0, 0, 0];
    let puuttuvat = 0;

    edustajat.forEach(edustaja => {
        const ika = laskeIka(edustaja);
        if (ika === null) puuttuvat++;
        else if (ika < 30) maarat[0]++;
        else if (ika < 40) maarat[1]++;
        else if (ika < 50) maarat[2]++;
        else if (ika < 60) maarat[3]++;
        else if (ika < 70) maarat[4]++;
        else maarat[5]++;
    });

    const kaavio = document.getElementById("ikakaavio");
    const suurin = Math.max(...maarat, 1);
    ryhmat.forEach((ryhma, indeksi) => {
        const rivi = document.createElement("li");
        const nimi = document.createElement("span");
        const palkki = document.createElement("span");
        const maara = document.createElement("span");
        nimi.textContent = ryhma;
        palkki.className = "palkki";
        palkki.style.width = (maarat[indeksi] / suurin * 100) + "%";
        palkki.setAttribute("aria-hidden", "true");
        maara.textContent = maarat[indeksi] + " edustajaa";
        rivi.append(nimi, palkki, maara);
        kaavio.appendChild(rivi);
    });
    document.getElementById("puuttuvat-iat").textContent =
        puuttuvat ? "Syntymävuosi puuttuu: " + puuttuvat : "";
}

function naytaKeskiIat() {
    const puolueet = {};
    edustajat.forEach(edustaja => {
        const ika = laskeIka(edustaja);
        if (ika === null) return;
        const puolue = edustaja.party || "tuntematon";
        if (!puolueet[puolue]) puolueet[puolue] = { summa: 0, maara: 0 };
        puolueet[puolue].summa += ika;
        puolueet[puolue].maara++;
    });

    const taulukko = document.getElementById("keskiikataulukko");
    Object.keys(puolueet).sort((a, b) => a.localeCompare(b, "fi")).forEach(puolue => {
        const tiedot = puolueet[puolue];
        const keskiIka = (tiedot.summa / tiedot.maara).toFixed(1).replace(".", ",");
        const rivi = document.createElement("tr");
        [puolue.toUpperCase(), keskiIka + " vuotta", tiedot.maara].forEach(arvo => {
            const solu = document.createElement("td");
            solu.textContent = arvo;
            rivi.appendChild(solu);
        });
        taulukko.appendChild(rivi);
    });
}

nimihaku.addEventListener("input", naytaEdustajat);
puoluevalikko.addEventListener("change", naytaEdustajat);
vaalipiirivalikko.addEventListener("change", naytaEdustajat);
jarjestysvalikko.addEventListener("change", naytaEdustajat);
hakulomake.addEventListener("submit", tapahtuma => {
    tapahtuma.preventDefault();
    naytaEdustajat();
});

// PyCharmin esikatselu ei käynnistä Flaskia, joten avataan Flaskin sivu.
if (window.location.protocol === "file:" || window.location.port === "63342") {
    window.location.replace("http://127.0.0.1:5000/");
} else {
    fetch("/edustajat")
        .then(vastaus => {
            if (!vastaus.ok) throw new Error("Tietojen lataus epäonnistui");
            return vastaus.json();
        })
        .then(data => {
            if (!Array.isArray(data)) throw new Error("Virheellinen aineisto");
            edustajat = data.filter(edustaja => edustaja && typeof edustaja === "object").map(edustaja => ({
                ...edustaja,
                first: edustaja.first || "Tuntematon",
                last: edustaja.last || "",
                party: edustaja.party || "tuntematon",
                constituency: edustaja.constituency || "Ei tiedossa"
            }));
            tiedotLadattu = true;
            taytaValikko(puoluevalikko, edustajat.map(edustaja => edustaja.party), true);
            taytaValikko(vaalipiirivalikko, edustajat.map(edustaja => edustaja.constituency));
            naytaEdustajat();
            naytaPaikkajakauma();
            naytaVaalipiiritilastot();
            naytaIkajakauma();
            naytaKeskiIat();
            naytaMinisterit();
            naytaIstuinkartta();
        })
        .catch(() => {
            tilanne.textContent = "Edustajatietojen lataaminen epäonnistui. Yritä ladata sivu uudelleen.";
        });
}
