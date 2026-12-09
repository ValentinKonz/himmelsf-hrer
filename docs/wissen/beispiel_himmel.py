"""
Referenzskript: berechnet Planetenstaende im tropischen Tierkreis,
Rueckläufigkeit, Sonnenzeichen-Haeuser und Aspekte fuer einen Zeitpunkt.

Bibliothek: astronomy-engine (MIT-Lizenz), pip install astronomy-engine
Aufruf:     python3 beispiel_himmel.py 2026-12-09T12:00:00Z

Hinweis: Mondknoten hier als mittlerer Knoten (Meeus-Naeherung).
Fuer ein Produkt Ergebnisse stichprobenartig gegen eine zweite Quelle
(z. B. astro.com Ephemeride) pruefen.
"""
import sys
import json
import astronomy

ZEICHEN = ["Widder", "Stier", "Zwillinge", "Krebs", "Löwe", "Jungfrau",
           "Waage", "Skorpion", "Schütze", "Steinbock", "Wassermann", "Fische"]

KOERPER = {
    "Sonne": astronomy.Body.Sun, "Mond": astronomy.Body.Moon,
    "Merkur": astronomy.Body.Mercury, "Venus": astronomy.Body.Venus,
    "Mars": astronomy.Body.Mars, "Jupiter": astronomy.Body.Jupiter,
    "Saturn": astronomy.Body.Saturn, "Uranus": astronomy.Body.Uranus,
    "Neptun": astronomy.Body.Neptune, "Pluto": astronomy.Body.Pluto,
}

ASPEKTE = {"Konjunktion": 0, "Sextil": 60, "Quadrat": 90,
           "Trigon": 120, "Opposition": 180}


def laenge(body, t):
    """Geozentrische scheinbare ekliptikale Laenge (wahres Aequinoktium des Datums)."""
    if body == astronomy.Body.Sun:
        return astronomy.SunPosition(t).elon
    vec = astronomy.GeoVector(body, t, True)
    return astronomy.Ecliptic(vec).elon


def mittlerer_mondknoten(t):
    """Mittlerer aufsteigender Mondknoten nach Meeus (ausreichend fuer Zeichen/Grad)."""
    T = t.tt / 36525.0
    om = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + T ** 3 / 450000.0
    return om % 360.0


def himmel(iso):
    t = astronomy.Time.Parse(iso)
    t_spaeter = t.AddDays(1.0)
    planeten = {}
    for name, body in KOERPER.items():
        l1 = laenge(body, t)
        l2 = laenge(body, t_spaeter)
        tempo = ((l2 - l1 + 540) % 360) - 180  # Grad pro Tag
        planeten[name] = {
            "laenge": round(l1, 3),
            "zeichen": ZEICHEN[int(l1 // 30)],
            "grad_im_zeichen": round(l1 % 30, 2),
            "rueckläufig": tempo < 0 and name not in ("Sonne", "Mond"),
            "tempo_grad_pro_tag": round(tempo, 3),
        }
    k = mittlerer_mondknoten(t)
    planeten["Mondknoten (mittel)"] = {
        "laenge": round(k, 3), "zeichen": ZEICHEN[int(k // 30)],
        "grad_im_zeichen": round(k % 30, 2), "rueckläufig": True,
    }
    return planeten


def sonnenzeichen_haus(planet_zeichen, sternzeichen):
    p = ZEICHEN.index(planet_zeichen)
    s = ZEICHEN.index(sternzeichen)
    return ((p - s + 12) % 12) + 1


def aspekte(planeten, orbis=2.0):
    namen = [n for n in planeten if n in KOERPER]
    ergebnis = []
    for i, a in enumerate(namen):
        for b in namen[i + 1:]:
            d = abs(planeten[a]["laenge"] - planeten[b]["laenge"]) % 360
            d = min(d, 360 - d)
            for name, winkel in ASPEKTE.items():
                if abs(d - winkel) <= orbis:
                    ergebnis.append({"a": a, "b": b, "aspekt": name,
                                     "abweichung": round(abs(d - winkel), 2)})
    return ergebnis


if __name__ == "__main__":
    iso = sys.argv[1] if len(sys.argv) > 1 else "2026-12-09T12:00:00Z"
    p = himmel(iso)
    print(json.dumps({"zeitpunkt": iso, "planeten": p}, ensure_ascii=False, indent=1))
    print("\nAspekte (Orbis 2°):")
    for a in aspekte(p):
        print(f"  {a['a']} {a['aspekt']} {a['b']} ({a['abweichung']}°)")
    print("\nSonnenzeichen-Häuser für Stier:")
    for n, d in p.items():
        print(f"  {n}: {d['zeichen']} -> Haus {sonnenzeichen_haus(d['zeichen'], 'Stier')}")
