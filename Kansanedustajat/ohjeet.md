# Kansanedustajat

Sovellus lukee edustajatiedot Metropolian JSON-aineistosta. Listaa voi rajata nimellä, puolueella ja vaalipiirillä sekä järjestää sukunimen, puolueen tai iän mukaan. Hakuehdot toimivat myös yhdessä. Iän mukainen järjestys perustuu syntymävuoteen. Sivulla näkyvät myös puolueiden paikkajakauma ja vaalipiirien tilastot koko aineistosta.

## Käynnistäminen

Asenna Flask projektin Python-ympäristöön tarvittaessa:

```bash
pip install -r Kansanedustajat/vaatimukset.txt
```

Käynnistä projektin juurikansiosta:

```bash
python main.py
```

Avaa selaimessa <http://127.0.0.1:5000/>. PyCharmissa voit suorittaa `main.py`-tiedoston tai käyttää Run-painiketta. Aineiston lataamiseen tarvitaan verkkoyhteys.

Jos avaat HTML-tiedoston PyCharmin esikatselulla, sivu siirtyy Flaskin osoitteeseen. Varmista, että ohjelma on ensin käynnissä PyCharmin Run-painikkeella.

Edustajan nimestä tai istuinkartan paikkanumerosta avautuu profiili. Profiilissa näkyvät myös OMAsta saadut kuvat ja puoluesymbolit, jos ne löytyvät. Kuvien puuttuessa näkyy oletuskuva. Ministerit ja paikat perustuvat aineiston tietoihin. Istuinkartan rivijako on viitteellinen.
