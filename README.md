# Kansanedustajat

## Käynnistäminen GitHubista lataamisen jälkeen

Tarvitset Python 3:n ja Flaskin. Avaa projektin juurikansio PyCharmissa ja valitse Python-tulkki kohdasta **Settings → Project → Python Interpreter**. Avaa sitten PyCharmin Terminal ja asenna Flask:

```bash
python -m pip install -r Kansanedustajat/vaatimukset.txt
```

Jos `python` ei toimi, kokeile Macilla `python3` tai Windowsilla `py` sanan `python` tilalla.

Käynnistä ohjelma suorittamalla PyCharmissa projektin juuresta `main.py` tai kirjoittamalla terminaaliin:

```bash
python main.py
```

Avaa selaimessa **http://127.0.0.1:5000/**. Osoite toimii sillä koneella, jolla ohjelma on käynnistetty. Flaskin pitää olla käynnissä koko käytön ajan; pelkkä HTML-tiedoston avaaminen ei riitä.

Jos portti 5000 on jo käytössä, sulje sitä käyttävä ohjelma ennen käynnistystä. Jos edustajatietoja ei saada verkosta, sovellus käyttää mukana tulevaa vara-aineistoa. Aineisto on vanha esimerkkiaineisto, ei ajantasainen luettelo.

Kun projektiin tehdään muutoksia, ne näkyvät muille vasta GitHubiin lähettämisen jälkeen. Sen jälkeen muut voivat hakea uusimman version komennolla `git pull`.
