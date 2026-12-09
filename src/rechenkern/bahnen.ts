// Bahnrechnung nach Paul Schlyter, „How to compute planetary positions"
// (stjarnhimlen.se/comp/ppcomp.html), wie in der Wissensbasis (Datei 14) beschlossen.
//
// Die Bahnelemente enthalten die Präzession bereits; die Längen beziehen sich deshalb auf das
// Äquinoktium des Datums. Schlyters Korrektur auf eine feste Epoche wird bewusst nicht angewandt.
// Vernachlässigt sind Nutation, Aberration, Lichtlaufzeit und ΔT, zusammen meist unter 1′.
import { atan2G, cosG, norm360, sinG } from "./winkel.ts";

export interface Vektor {
  x: number;
  y: number;
  z: number;
}

/** Ekliptikale Kugel- und Rechtwinkelkoordinaten, Ekliptik und Äquinoktium des Datums. */
export interface Ort3D extends Vektor {
  laenge: number;
  breite: number;
  abstand: number;
}

interface Bahnelemente {
  N: number; // Länge des aufsteigenden Knotens
  i: number; // Neigung
  w: number; // Argument des Perihels
  a: number; // große Halbachse (AE, beim Mond Erdradien)
  e: number; // Exzentrizität
  M: number; // mittlere Anomalie
}

export type Planet = "Merkur" | "Venus" | "Mars" | "Jupiter" | "Saturn" | "Uranus" | "Neptun";

const ELEMENTE: Record<Planet | "Sonne" | "Mond", (d: number) => Bahnelemente> = {
  Sonne: (d) => ({ N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.047 + 0.9856002585 * d }),
  Mond: (d) => ({ N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d }),
  Merkur: (d) => ({ N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.0e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d }),
  Venus: (d) => ({ N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d }),
  Mars: (d) => ({ N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d }),
  Jupiter: (d) => ({ N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d }),
  Saturn: (d) => ({ N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d }),
  Uranus: (d) => ({ N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d }),
  Neptun: (d) => ({ N: 131.7806 + 3.0173e-5 * d, i: 1.77 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d }),
};

/** Löst die Kepler-Gleichung M = E − e·sin E per Newton-Verfahren; Ergebnis in Grad. */
function exzentrischeAnomalie(M: number, e: number): number {
  const m = (norm360(M) * Math.PI) / 180;
  let E = m + e * Math.sin(m) * (1 + e * Math.cos(m));
  for (let n = 0; n < 50; n++) {
    const schritt = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
    E -= schritt;
    if (Math.abs(schritt) < 1e-12) return (E * 180) / Math.PI;
  }
  throw new Error(`Kepler-Gleichung konvergiert nicht (M=${M}, e=${e})`);
}

function kugel(x: number, y: number, z: number): Ort3D {
  return { x, y, z, laenge: norm360(atan2G(y, x)), breite: atan2G(z, Math.hypot(x, y)), abstand: Math.hypot(x, y, z) };
}

function ausKugel(laenge: number, breite: number, abstand: number): Ort3D {
  return kugel(abstand * cosG(laenge) * cosG(breite), abstand * sinG(laenge) * cosG(breite), abstand * sinG(breite));
}

/** Ort in der Bahn → ekliptikale Koordinaten um den Zentralkörper. */
function bahnort(el: Bahnelemente): Ort3D {
  const E = exzentrischeAnomalie(el.M, el.e);
  const xv = el.a * (cosG(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * sinG(E);
  const v = atan2G(yv, xv);
  const r = Math.hypot(xv, yv);
  const u = v + el.w;
  return kugel(
    r * (cosG(el.N) * cosG(u) - sinG(el.N) * sinG(u) * cosG(el.i)),
    r * (sinG(el.N) * cosG(u) + cosG(el.N) * sinG(u) * cosG(el.i)),
    r * sinG(u) * sinG(el.i),
  );
}

/** Sonne geozentrisch (AE). */
export function sonne(d: number): Ort3D {
  return bahnort(ELEMENTE.Sonne(d));
}

/** Pluto nach Schlyters Kurvenanpassung, gültig etwa 1800 bis 2100. */
function pluto(d: number): Ort3D {
  const S = 50.03 + 0.033459652 * d;
  const P = 238.95 + 0.003968789 * d;
  const laenge = 238.9508 + 0.00400703 * d
    - 19.799 * sinG(P) + 19.848 * cosG(P) + 0.897 * sinG(2 * P) - 4.956 * cosG(2 * P)
    + 0.61 * sinG(3 * P) + 1.211 * cosG(3 * P) - 0.341 * sinG(4 * P) - 0.19 * cosG(4 * P)
    + 0.128 * sinG(5 * P) - 0.034 * cosG(5 * P) - 0.038 * sinG(6 * P) + 0.031 * cosG(6 * P)
    + 0.02 * sinG(S - P) - 0.01 * cosG(S - P);
  const breite = -3.9082
    - 5.453 * sinG(P) - 14.975 * cosG(P) + 3.527 * sinG(2 * P) + 1.673 * cosG(2 * P)
    - 1.051 * sinG(3 * P) + 0.328 * cosG(3 * P) + 0.179 * sinG(4 * P) - 0.292 * cosG(4 * P)
    + 0.019 * sinG(5 * P) + 0.1 * cosG(5 * P) - 0.031 * sinG(6 * P) - 0.026 * cosG(6 * P)
    + 0.011 * cosG(S - P);
  const abstand = 40.72
    + 6.68 * sinG(P) + 6.9 * cosG(P) - 1.18 * sinG(2 * P) - 0.03 * cosG(2 * P)
    + 0.15 * sinG(3 * P) - 0.14 * cosG(3 * P);
  return ausKugel(laenge, breite, abstand);
}

/** Planet heliozentrisch (AE), mit Schlyters Störungstermen für Jupiter, Saturn und Uranus. */
export function heliozentrisch(k: Planet | "Pluto", d: number): Ort3D {
  if (k === "Pluto") return pluto(d);
  const ort = bahnort(ELEMENTE[k](d));
  const Mj = ELEMENTE.Jupiter(d).M;
  const Ms = ELEMENTE.Saturn(d).M;
  const Mu = ELEMENTE.Uranus(d).M;
  let dl = 0;
  let db = 0;
  if (k === "Jupiter") {
    dl = -0.332 * sinG(2 * Mj - 5 * Ms - 67.6) - 0.056 * sinG(2 * Mj - 2 * Ms + 21)
      + 0.042 * sinG(3 * Mj - 5 * Ms + 21) - 0.036 * sinG(Mj - 2 * Ms) + 0.022 * cosG(Mj - Ms)
      + 0.023 * sinG(2 * Mj - 3 * Ms + 52) - 0.016 * sinG(Mj - 5 * Ms - 69);
  } else if (k === "Saturn") {
    dl = 0.812 * sinG(2 * Mj - 5 * Ms - 67.6) - 0.229 * cosG(2 * Mj - 4 * Ms - 2)
      + 0.119 * sinG(Mj - 2 * Ms - 3) + 0.046 * sinG(2 * Mj - 6 * Ms - 69) + 0.014 * sinG(Mj - 3 * Ms + 32);
    db = -0.02 * cosG(2 * Mj - 4 * Ms - 2) + 0.018 * sinG(2 * Mj - 6 * Ms - 49);
  } else if (k === "Uranus") {
    dl = 0.04 * sinG(Ms - 2 * Mu + 6) + 0.035 * sinG(Ms - 3 * Mu + 33) - 0.015 * sinG(Mj - Mu + 20);
  }
  if (dl === 0 && db === 0) return ort;
  return ausKugel(ort.laenge + dl, ort.breite + db, ort.abstand);
}

/** Planet geozentrisch (AE): heliozentrischer Ort plus Sonnenvektor. */
export function geozentrisch(k: Planet | "Pluto", d: number): Ort3D {
  const h = heliozentrisch(k, d);
  const s = sonne(d);
  return kugel(h.x + s.x, h.y + s.y, h.z + s.z);
}

/** Mond geozentrisch mit Schlyters zwölf Längen-, fünf Breiten- und zwei Abstandstermen. Abstand in Erdradien. */
export function mond(d: number): Ort3D {
  const el = ELEMENTE.Mond(d);
  const ort = bahnort(el);
  const sonnenEl = ELEMENTE.Sonne(d);
  const Ms = sonnenEl.M;
  const Mm = el.M;
  const Ls = Ms + sonnenEl.w;
  const Lm = Mm + el.w + el.N;
  const D = Lm - Ls;
  const F = Lm - el.N;
  const dl = -1.274 * sinG(Mm - 2 * D) + 0.658 * sinG(2 * D) - 0.186 * sinG(Ms)
    - 0.059 * sinG(2 * Mm - 2 * D) - 0.057 * sinG(Mm - 2 * D + Ms) + 0.053 * sinG(Mm + 2 * D)
    + 0.046 * sinG(2 * D - Ms) + 0.041 * sinG(Mm - Ms) - 0.035 * sinG(D) - 0.031 * sinG(Mm + Ms)
    - 0.015 * sinG(2 * F - 2 * D) + 0.011 * sinG(Mm - 4 * D);
  const db = -0.173 * sinG(F - 2 * D) - 0.055 * sinG(Mm - F - 2 * D) - 0.046 * sinG(Mm + F - 2 * D)
    + 0.033 * sinG(F + 2 * D) + 0.017 * sinG(2 * Mm + F);
  const dr = -0.58 * cosG(Mm - 2 * D) - 0.46 * cosG(2 * D);
  return ausKugel(ort.laenge + dl, ort.breite + db, ort.abstand + dr);
}

/** Mittlere Schiefe der Ekliptik nach Schlyter. */
export function schiefe(d: number): number {
  return 23.4393 - 3.563e-7 * d;
}
