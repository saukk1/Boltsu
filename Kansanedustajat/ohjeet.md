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

Avaa selaimessa <http://127.0.0.1:5000/>. PyCharmissa voit suorittaa `main.py`-tiedoston tai käyttää Run-painiketta. Jos verkkoyhteys tai tietojen lataus ei toimi, sovellus käyttää mukana tulevaa aineistoa.

Jos avaat HTML-tiedoston PyCharmin esikatselulla, sivu siirtyy Flaskin osoitteeseen. Varmista, että ohjelma on ensin käynnissä PyCharmin Run-painikkeella.

Edustajan nimestä tai istuinkartan paikkanumerosta avautuu profiili. Profiilissa näkyvät myös OMAsta saadut kuvat ja puoluesymbolit, jos ne löytyvät. Kuvien puuttuessa näkyy oletuskuva. Ministerit ja paikat perustuvat aineiston tietoihin. Istuinkartan rivijako on päätelty paikkanumeroista ja vuoden 2021 [istuntosalikaaviosta](https://static.arkku.datadesk.hs.fi/arkku/files/26870007uutisten_viikko.pdf) (sivu 6). Paikkojen geometrinen asettelu on yksinkertaistettu.
