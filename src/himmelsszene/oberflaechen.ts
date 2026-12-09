// Im Browser erzeugte Bilder für alles, wofür keine Bilddatei ausgeliefert wird: Merkur und Mond,
// die Ringe des Saturn und der Lichtschein der Sonne.

import { CanvasTexture, ClampToEdgeWrapping, RepeatWrapping, SRGBColorSpace } from "three";

// Fester Startwert: Die Oberfläche sieht bei jedem Aufruf gleich aus.
function zufall(start: number): () => number {
  let zustand = start >>> 0;
  return () => {
    zustand = (zustand + 0x6d2b79f5) >>> 0;
    let t = zustand;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function leinwand(breite: number, hoehe: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  const kontext = canvas.getContext("2d");
  if (!kontext) throw new Error("Himmelsszene: Der Browser stellt keine 2D-Zeichenfläche bereit.");
  return [canvas, kontext];
}

/** Graue, von Einschlägen gezeichnete Gesteinsoberfläche, wie sie Merkur und Mond tragen. */
export function kraterflaeche(grundton: number, start: number): CanvasTexture {
  const breite = 1024;
  const hoehe = 512;
  const [canvas, k] = leinwand(breite, hoehe);
  const wuerfel = zufall(start);
  const r = (grundton >> 16) & 255;
  const g = (grundton >> 8) & 255;
  const b = grundton & 255;
  k.fillStyle = `rgb(${r},${g},${b})`;
  k.fillRect(0, 0, breite, hoehe);

  // Zeichnet einen Kreisfleck dreimal, damit er an der Naht der Karte nicht abreißt, und zum
  // Pol hin breiter, damit er auf der Kugel rund bleibt.
  const fleck = (x: number, y: number, radius: number, zeichne: (rx: number) => void) => {
    const dehnung = 1 / Math.max(0.25, Math.sin((y / hoehe) * Math.PI));
    for (const versatz of [-breite, 0, breite]) {
      k.save();
      k.translate(x + versatz, y);
      zeichne(radius * dehnung);
      k.restore();
    }
  };

  for (let i = 0; i < 260; i += 1) {
    const x = wuerfel() * breite;
    const y = wuerfel() * hoehe;
    const radius = 18 + wuerfel() * 90;
    const hell = wuerfel() > 0.55;
    const staerke = 0.04 + wuerfel() * 0.08;
    fleck(x, y, radius, (rx) => {
      const verlauf = k.createRadialGradient(0, 0, 0, 0, 0, radius);
      verlauf.addColorStop(0, hell ? `rgba(255,250,240,${staerke})` : `rgba(20,18,16,${staerke * 1.6})`);
      verlauf.addColorStop(1, "rgba(0,0,0,0)");
      k.scale(rx / radius, 1);
      k.fillStyle = verlauf;
      k.beginPath();
      k.arc(0, 0, radius, 0, Math.PI * 2);
      k.fill();
    });
  }

  for (let i = 0; i < 1500; i += 1) {
    const x = wuerfel() * breite;
    const y = wuerfel() * hoehe;
    const radius = 1 + Math.pow(wuerfel(), 6) * 13;
    fleck(x, y, radius, (rx) => {
      k.scale(rx / radius, 1);
      k.fillStyle = "rgba(18,16,14,0.13)";
      k.beginPath();
      k.arc(0, 0, radius, 0, Math.PI * 2);
      k.fill();
      k.strokeStyle = "rgba(255,250,240,0.10)";
      k.lineWidth = Math.max(0.6, radius * 0.16);
      k.beginPath();
      k.arc(0, 0, radius, 0, Math.PI * 2);
      k.stroke();
    });
  }

  const textur = new CanvasTexture(canvas);
  textur.colorSpace = SRGBColorSpace;
  textur.wrapS = RepeatWrapping;
  textur.anisotropy = 4;
  return textur;
}

// Innen- und Außenrand der sichtbaren Ringe in Saturnradien (C-Ring bis A-Ring).
export const RING_INNEN = 1.24;
export const RING_AUSSEN = 2.27;

// Helligkeit und Dichte der Hauptringe von innen nach außen, an den Grenzen aus den
// Cassini-Messungen: C-Ring, B-Ring, Cassinische Teilung, A-Ring mit Encke-Teilung.
const RINGZONEN: [bis: number, deckung: number, helligkeit: number][] = [
  [1.53, 0.16, 0.55],
  [1.95, 0.92, 1.0],
  [2.025, 0.08, 0.5],
  [2.212, 0.7, 0.86],
  [2.218, 0.05, 0.5],
  [2.27, 0.66, 0.84],
];

export function ringstreifen(): CanvasTexture {
  const breite = 1024;
  const [canvas, k] = leinwand(breite, 1);
  const bild = k.createImageData(breite, 1);
  const wuerfel = zufall(7);
  let feinstruktur = 0;
  for (let x = 0; x < breite; x += 1) {
    const radius = RING_INNEN + ((RING_AUSSEN - RING_INNEN) * x) / (breite - 1);
    const [, deckung, helligkeit] = RINGZONEN.find(([bis]) => radius <= bis) ?? RINGZONEN[RINGZONEN.length - 1];
    // Die Ringe bestehen aus unzähligen schmalen Bändern; langsames Rauschen deutet sie an.
    feinstruktur = feinstruktur * 0.82 + (wuerfel() - 0.5) * 0.18;
    const rand = Math.min(1, (x + 1) / 10, (breite - x) / 10);
    const ton = Math.min(1, Math.max(0, helligkeit + feinstruktur * 0.9));
    bild.data[x * 4] = 232 * ton;
    bild.data[x * 4 + 1] = 214 * ton;
    bild.data[x * 4 + 2] = 178 * ton;
    bild.data[x * 4 + 3] = 255 * Math.min(1, Math.max(0, deckung + feinstruktur * 1.2 * deckung)) * rand;
  }
  k.putImageData(bild, 0, 0);
  const textur = new CanvasTexture(canvas);
  textur.colorSpace = SRGBColorSpace;
  textur.wrapS = ClampToEdgeWrapping;
  return textur;
}

export function sonnenschein(): CanvasTexture {
  const groesse = 256;
  const [canvas, k] = leinwand(groesse, groesse);
  const verlauf = k.createRadialGradient(groesse / 2, groesse / 2, 0, groesse / 2, groesse / 2, groesse / 2);
  verlauf.addColorStop(0, "rgba(255,236,200,0.9)");
  verlauf.addColorStop(0.18, "rgba(255,214,150,0.42)");
  verlauf.addColorStop(0.4, "rgba(255,190,120,0.10)");
  verlauf.addColorStop(1, "rgba(255,180,110,0)");
  k.fillStyle = verlauf;
  k.fillRect(0, 0, groesse, groesse);
  const textur = new CanvasTexture(canvas);
  textur.colorSpace = SRGBColorSpace;
  return textur;
}

export const RASHIS = ["Widder", "Stier", "Zwillinge", "Krebs", "Löwe", "Jungfrau", "Waage", "Skorpion", "Schütze", "Steinbock", "Wassermann", "Fische"];

/** Abgerolltes Band des Tierkreises: zwölf Zeichen zu je 30 Grad, Striche alle zehn Grad. */
export function tierkreisband(): CanvasTexture {
  const breite = 4096;
  const hoehe = 128;
  const [canvas, k] = leinwand(breite, hoehe);
  const feld = breite / 12;
  k.fillStyle = "rgba(10,14,22,0.55)";
  k.fillRect(0, 0, breite, hoehe);
  k.strokeStyle = "rgba(233,226,207,0.8)";
  k.lineWidth = 3;
  k.strokeRect(0, 1.5, breite, hoehe - 3);
  k.font = "500 46px Georgia, 'Times New Roman', serif";
  k.textAlign = "center";
  k.textBaseline = "middle";
  for (let zeichen = 0; zeichen < 12; zeichen += 1) {
    // Die Zeichengrenze liegt auf der Naht des Bandes, deshalb an beiden Enden ein halber Strich.
    k.fillStyle = "rgba(233,226,207,0.8)";
    k.fillRect(zeichen * feld - 1.5, 0, 3, hoehe);
    for (const drittel of [1, 2]) k.fillRect(zeichen * feld + (drittel * feld) / 3 - 1, hoehe - 22, 2, 22);
    k.fillStyle = "rgba(245,241,232,0.92)";
    k.fillText(RASHIS[zeichen].toUpperCase(), (zeichen + 0.5) * feld, hoehe / 2 - 6);
  }
  k.fillStyle = "rgba(233,226,207,0.8)";
  k.fillRect(breite - 1.5, 0, 1.5, hoehe);
  const textur = new CanvasTexture(canvas);
  textur.colorSpace = SRGBColorSpace;
  textur.wrapS = RepeatWrapping;
  textur.anisotropy = 8;
  return textur;
}
