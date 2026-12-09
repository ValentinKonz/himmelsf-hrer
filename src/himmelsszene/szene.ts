// Die Szene selbst: Aufbau, Beleuchtung und Zeichnen mit Three.js. Sie kennt weder React noch
// den Ablauf; die Komponente sagt ihr für jedes Bild, welcher Himmelsstand und welche Kamera gilt.

import {
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Quaternion,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Texture,
} from "three";
import {
  geozentrischeLaenge,
  MONDBAHN_RADIUS,
  mondbahnpunkt,
  szenenabstand,
  szenenort,
  TIERKREIS_AUSSEN,
  TIERKREIS_INNEN,
} from "./geometrie.ts";
import { MOND_FARBE, MOND_RADIUS, PLANETENBILDER, SONNE_RADIUS } from "./koerper.ts";
import { kraterflaeche, RING_AUSSEN, RING_INNEN, ringstreifen, sonnenschein, tierkreisband } from "./oberflaechen.ts";
import { PLANETEN, type Himmelsstand, type KoerperId, type PlanetId, type Standgeber } from "./typen.ts";

const TAG = 86_400_000;
const GRAD = Math.PI / 180;
const BLICKWINKEL = 32;
const KAMERAHOEHE = 30 * GRAD;
// Äußerster Abstand, der in der Übersicht ins Bild passen muss: Saturn im sonnenfernsten Punkt.
const BILDRADIUS = szenenabstand(10.1) + 2;
const KNOTEN_RADIUS = 0.035;
const ZURUECKTRETEN = 0.74;
const BAHN_DECKKRAFT = 0.17;
const MARKE_RADIUS = 0.05;

// Die neun Grahas, die auf dem Tierkreisring stehen, mit der Farbe ihrer Marke.
const MARKEN = {
  sonne: 0xffd9a0,
  mond: 0xd8d6d0,
  mars: 0xd98a5c,
  merkur: 0xb9b3aa,
  jupiter: 0xd9bf96,
  venus: 0xe8c79a,
  saturn: 0xe3d3a0,
  rahu: 0xe9e2cf,
  ketu: 0xe9e2cf,
} as const satisfies Partial<Record<KoerperId, number>>;

type Marke = keyof typeof MARKEN;

const istMarke = (id: KoerperId): id is Marke => id in MARKEN;

export interface Bildort {
  /** Mittelpunkt in CSS-Pixeln ab der linken oberen Ecke der Zeichenfläche. */
  x: number;
  y: number;
  /** Sichtbarer Radius des Körpers in CSS-Pixeln, bei Saturn mit den Ringen. */
  radius: number;
  /** Falsch, wenn der Körper hinter der Kamera liegt. */
  sichtbar: boolean;
}

interface Gestein {
  material: MeshStandardMaterial;
  /** Farbe ohne Zurücktreten: der Platzhalterton, nach dem Laden der Textur Weiß. */
  grund: Color;
  /** Wie viel davon gerade zu sehen ist: 1 voll, darunter tritt der Körper zurück. */
  anteil: number;
}

const SONNE_ECKEN = /* glsl */ `
  varying vec3 vOrt;
  varying vec3 vNormale;
  varying vec3 vBlick;
  void main() {
    vOrt = position;
    vec4 imBlick = modelViewMatrix * vec4(position, 1.0);
    vNormale = normalize(normalMatrix * normal);
    vBlick = normalize(-imBlick.xyz);
    gl_Position = projectionMatrix * imBlick;
  }
`;

// Körnung der Sonnenoberfläche aus Rauschen und die Randverdunkelung, die jede Aufnahme der Sonne zeigt.
const SONNE_FLAECHE = /* glsl */ `
  uniform float zeit;
  uniform float helligkeit;
  varying vec3 vOrt;
  varying vec3 vNormale;
  varying vec3 vBlick;

  float streuung(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float rauschen(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(streuung(i), streuung(i + vec3(1, 0, 0)), f.x), mix(streuung(i + vec3(0, 1, 0)), streuung(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(streuung(i + vec3(0, 0, 1)), streuung(i + vec3(1, 0, 1)), f.x), mix(streuung(i + vec3(0, 1, 1)), streuung(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  void main() {
    vec3 p = normalize(vOrt);
    float koernung = rauschen(p * 22.0 + zeit * 0.05) * 0.55 + rauschen(p * 48.0 - zeit * 0.08) * 0.45;
    float flecken = rauschen(p * 3.5 + zeit * 0.01);
    float mitte = clamp(dot(normalize(vNormale), normalize(vBlick)), 0.0, 1.0);
    vec3 farbe = mix(vec3(0.95, 0.42, 0.1), vec3(1.0, 0.84, 0.56), pow(mitte, 0.6));
    farbe *= 0.72 + 0.34 * koernung + 0.14 * flecken;
    gl_FragColor = vec4(farbe * helligkeit, 1.0);
    #include <colorspace_fragment>
  }
`;

const DUNST_ECKEN = /* glsl */ `
  varying vec3 vNormale;
  varying vec3 vBlick;
  varying vec3 vWeltnormale;
  varying vec3 vWeltort;
  void main() {
    vec4 inDerWelt = modelMatrix * vec4(position, 1.0);
    vec4 imBlick = viewMatrix * inDerWelt;
    vWeltort = inDerWelt.xyz;
    vWeltnormale = normalize(mat3(modelMatrix) * normal);
    vNormale = normalize(normalMatrix * normal);
    vBlick = normalize(-imBlick.xyz);
    gl_Position = projectionMatrix * imBlick;
  }
`;

// Der dünne blaue Saum der Lufthülle, nur auf der Seite, die die Sonne bescheint.
const DUNST_FLAECHE = /* glsl */ `
  uniform float staerke;
  varying vec3 vNormale;
  varying vec3 vBlick;
  varying vec3 vWeltnormale;
  varying vec3 vWeltort;
  void main() {
    float saum = pow(clamp(1.0 - abs(dot(normalize(vNormale), normalize(vBlick))), 0.0, 1.0), 2.6);
    float tag = clamp(dot(normalize(vWeltnormale), normalize(-vWeltort)) * 1.4 + 0.25, 0.0, 1.0);
    gl_FragColor = vec4(vec3(0.36, 0.58, 1.0) * saum * tag * staerke, 1.0);
    #include <colorspace_fragment>
  }
`;

function sternfeld(): Group {
  // Fester Startwert, damit der Himmel bei jedem Besuch gleich aussieht.
  let zustand = 20240;
  const wuerfel = () => {
    zustand = (Math.imul(zustand, 1664525) + 1013904223) >>> 0;
    return zustand / 4294967296;
  };
  const normal = () => Math.sqrt(-2 * Math.log(1 - wuerfel())) * Math.cos(2 * Math.PI * wuerfel());

  const gruppe = new Group();
  const schicht = (orte: number[], farben: number[], groesse: number) => {
    const geometrie = new BufferGeometry();
    geometrie.setAttribute("position", new BufferAttribute(new Float32Array(orte), 3));
    geometrie.setAttribute("color", new BufferAttribute(new Float32Array(farben), 3));
    const material = new PointsMaterial({
      size: groesse,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    gruppe.add(new Points(geometrie, material));
  };

  const radius = 600;
  const klein: [number[], number[]] = [[], []];
  const gross: [number[], number[]] = [[], []];
  for (let i = 0; i < 5200; i += 1) {
    const y = wuerfel() * 2 - 1;
    const laenge = wuerfel() * 2 * Math.PI;
    const kreis = Math.sqrt(1 - y * y);
    // Wenige helle, viele schwache Sterne, wie am wirklichen Himmel.
    const helligkeit = 0.16 + Math.pow(wuerfel(), 7) * 0.84;
    const waerme = wuerfel();
    const ziel = helligkeit > 0.55 ? gross : klein;
    ziel[0].push(radius * kreis * Math.cos(laenge), radius * y, radius * kreis * Math.sin(laenge));
    ziel[1].push(helligkeit * (0.82 + 0.18 * waerme), helligkeit * 0.9, helligkeit * (1 - 0.2 * waerme));
  }

  // Das Band der Milchstraße liegt dort, wo es am Himmel liegt: Die galaktische Ebene ist gegen
  // die Ekliptik um rund 60 Grad geneigt, ihr Zentrum steht bei 266,8 Grad Länge im Schützen.
  const zentrum = new Vector3(...szenenort(266.84, -5.54, 1));
  const pol = new Vector3(...szenenort(180.02, 29.81, 1));
  const quer = new Vector3().crossVectors(pol, zentrum);
  for (let i = 0; i < 26000; i += 1) {
    const l = (wuerfel() * 2 - 1) * Math.PI;
    const zumZentrum = Math.pow(Math.cos(l / 2), 2);
    if (wuerfel() > 0.3 + 0.7 * zumZentrum) continue;
    const b = normal() * (5 + 7 * zumZentrum) * GRAD;
    const ort = new Vector3()
      .addScaledVector(zentrum, Math.cos(b) * Math.cos(l))
      .addScaledVector(quer, Math.cos(b) * Math.sin(l))
      .addScaledVector(pol, Math.sin(b))
      .multiplyScalar(radius);
    const helligkeit = 0.05 + wuerfel() * 0.1;
    klein[0].push(ort.x, ort.y, ort.z);
    klein[1].push(helligkeit, helligkeit * 0.95, helligkeit * 0.88);
  }
  schicht(klein[0], klein[1], 1.1);
  schicht(gross[0], gross[1], 2);
  return gruppe;
}

export class Szene {
  private readonly renderer: WebGLRenderer;
  private readonly welt = new Scene();
  private readonly kamera = new PerspectiveCamera(BLICKWINKEL, 1, 0.1, 2000);
  private readonly sterne = sternfeld();
  private readonly sonne: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly schein: Sprite;
  private readonly planeten = {} as Record<PlanetId, { ort: Group; kugel: Mesh }>;
  private readonly gestein = new Map<KoerperId, Gestein>();
  private readonly ring: MeshBasicMaterial;
  private readonly dunst: ShaderMaterial;
  private readonly mond: Mesh;
  private readonly mondbahn: LineLoop;
  private readonly knoten: Record<"rahu" | "ketu", Mesh<SphereGeometry, MeshBasicMaterial>>;
  private readonly bahnen = new Group();
  private readonly bahnmaterial = new LineBasicMaterial({ color: 0xe9e2cf, transparent: true, opacity: BAHN_DECKKRAFT });
  private readonly kugelform = new SphereGeometry(1, 64, 32);
  private readonly tierkreis = new Group();
  private readonly band: Mesh<RingGeometry, MeshBasicMaterial>;
  private readonly marken = {} as Record<Marke, Mesh<SphereGeometry, MeshBasicMaterial>>;
  private readonly strahlen: LineSegments<BufferGeometry, LineBasicMaterial>;
  private readonly texturen: Texture[] = [];
  private readonly texturPfad: string;
  private readonly meldeFehler: (meldung: string) => void;
  private readonly beiAenderung: () => void;
  private breite = 1;
  private hoehe = 1;
  private entsorgt = false;

  /**
   * Wirft, wenn der Browser kein WebGL bereitstellt.
   * `meldeFehler` bekommt Texturen, die sich nicht laden ließen; `beiAenderung` ruft die Szene,
   * wenn eine nachgeladene Textur ein neues Bild nötig macht.
   */
  constructor(canvas: HTMLCanvasElement, texturPfad: string, meldeFehler: (meldung: string) => void, beiAenderung: () => void) {
    this.texturPfad = texturPfad;
    this.meldeFehler = meldeFehler;
    this.beiAenderung = beiAenderung;
    this.renderer = new WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x04060a);

    this.welt.add(this.sterne, this.bahnen);
    this.welt.add(new PointLight(0xfff3e2, 3.1, 0, 0), new AmbientLight(0x8fa3c4, 0.24));

    this.sonne = new Mesh(
      this.kugelform,
      new ShaderMaterial({
        vertexShader: SONNE_ECKEN,
        fragmentShader: SONNE_FLAECHE,
        uniforms: { zeit: { value: 0 }, helligkeit: { value: 1 } },
      }),
    );
    this.sonne.scale.setScalar(SONNE_RADIUS);
    const scheinbild = sonnenschein();
    this.texturen.push(scheinbild);
    this.schein = new Sprite(
      new SpriteMaterial({ map: scheinbild, blending: AdditiveBlending, depthWrite: false, transparent: true }),
    );
    this.schein.scale.setScalar(SONNE_RADIUS * 7);
    this.welt.add(this.sonne, this.schein);

    const streifen = ringstreifen();
    this.texturen.push(streifen);
    this.ring = new MeshBasicMaterial({ map: streifen, transparent: true, side: DoubleSide, depthWrite: false });

    for (const id of PLANETEN) {
      const bild = PLANETENBILDER[id];
      const ort = new Group();
      const achse = new Group();
      achse.quaternion.copy(
        new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...szenenort(bild.pol[0], bild.pol[1], 1))),
      );
      const kugel = new Mesh(this.kugelform, this.gesteinsmaterial(id, bild.farbe));
      kugel.scale.setScalar(bild.radius);
      achse.add(kugel);
      ort.add(achse);
      this.welt.add(ort);
      this.planeten[id] = { ort, kugel };
      if (id === "saturn") achse.add(this.ringe(bild.radius));
    }
    this.dunst = new ShaderMaterial({
      vertexShader: DUNST_ECKEN,
      fragmentShader: DUNST_FLAECHE,
      uniforms: { staerke: { value: 1 } },
      blending: AdditiveBlending,
      side: BackSide,
      transparent: true,
      depthWrite: false,
    });
    const huelle = new Mesh(this.kugelform, this.dunst);
    huelle.scale.setScalar(PLANETENBILDER.erde.radius * 1.06);
    this.planeten.erde.ort.add(huelle);

    this.mond = new Mesh(this.kugelform, this.gesteinsmaterial("mond", MOND_FARBE));
    this.mond.scale.setScalar(MOND_RADIUS);
    const mondbahnform = new BufferGeometry();
    mondbahnform.setAttribute("position", new BufferAttribute(new Float32Array(96 * 3), 3));
    this.mondbahn = new LineLoop(mondbahnform, this.bahnmaterial);
    const knotenpunkt = () => {
      const punkt = new Mesh(this.kugelform, new MeshBasicMaterial({ color: 0xe9e2cf, transparent: true, opacity: 0 }));
      punkt.scale.setScalar(KNOTEN_RADIUS);
      return punkt;
    };
    this.knoten = { rahu: knotenpunkt(), ketu: knotenpunkt() };
    this.planeten.erde.ort.add(this.mond, this.mondbahn, this.knoten.rahu, this.knoten.ketu);

    const bandbild = tierkreisband();
    this.texturen.push(bandbild);
    const bandform = new RingGeometry(TIERKREIS_INNEN, TIERKREIS_AUSSEN, 180, 1);
    // Das Bild läuft mit der Länge um den Ring; die Schrift steht mit dem Kopf zur Erde.
    const bandorte = bandform.getAttribute("position");
    const bandbildorte = bandform.getAttribute("uv");
    for (let i = 0; i < bandorte.count; i += 1) {
      const x = bandorte.getX(i);
      const y = bandorte.getY(i);
      // Die Naht des Rings liegt bei 0 und 360 Grad auf derselben Länge; die Ecken dort tragen 1.
      const umlauf = i % 181 === 180 ? 1 : ((Math.atan2(y, x) / (2 * Math.PI)) + 1) % 1;
      bandbildorte.setXY(i, umlauf, Math.hypot(x, y) < (TIERKREIS_INNEN + TIERKREIS_AUSSEN) / 2 ? 1 : 0);
    }
    this.band = new Mesh(bandform, new MeshBasicMaterial({ map: bandbild, transparent: true, side: DoubleSide, depthWrite: false }));
    this.band.rotation.x = -Math.PI / 2;
    const strahlenform = new BufferGeometry();
    strahlenform.setAttribute("position", new BufferAttribute(new Float32Array(Object.keys(MARKEN).length * 6), 3));
    this.strahlen = new LineSegments(strahlenform, new LineBasicMaterial({ color: 0xe9e2cf, transparent: true }));
    this.tierkreis.add(this.band, this.strahlen);
    for (const id of Object.keys(MARKEN) as Marke[]) {
      const marke = new Mesh(this.kugelform, new MeshBasicMaterial({ color: MARKEN[id], transparent: true }));
      marke.scale.setScalar(MARKE_RADIUS);
      this.marken[id] = marke;
      this.tierkreis.add(marke);
    }
    this.planeten.erde.ort.add(this.tierkreis);

    // Merkur und Mond tragen eine erzeugte Oberfläche und brauchen keine Datei.
    this.belege("merkur", kraterflaeche(PLANETENBILDER.merkur.farbe, 11));
    this.belege("mond", kraterflaeche(MOND_FARBE, 29));
  }

  private gesteinsmaterial(id: KoerperId, farbe: number): MeshStandardMaterial {
    const material = new MeshStandardMaterial({ color: farbe, roughness: 1, metalness: 0 });
    this.gestein.set(id, { material, grund: new Color(farbe), anteil: 1 });
    return material;
  }

  private ringe(planetenradius: number): Mesh {
    const form = new RingGeometry(RING_INNEN * planetenradius, RING_AUSSEN * planetenradius, 160, 1);
    // Die Vorgabe legt das Bild flach über den Ring. Der Streifen soll von innen nach außen laufen.
    const orte = form.getAttribute("position");
    const bildorte = form.getAttribute("uv");
    for (let i = 0; i < orte.count; i += 1) {
      const radius = Math.hypot(orte.getX(i), orte.getY(i)) / planetenradius;
      bildorte.setXY(i, (radius - RING_INNEN) / (RING_AUSSEN - RING_INNEN), 0.5);
    }
    const ring = new Mesh(form, this.ring);
    ring.rotation.x = -Math.PI / 2;
    return ring;
  }

  private belege(id: KoerperId, textur: Texture): void {
    const gestein = this.gestein.get(id);
    if (!gestein) throw new Error(`Himmelsszene: Für ${id} gibt es keine Oberfläche.`);
    this.texturen.push(textur);
    gestein.material.map = textur;
    gestein.material.needsUpdate = true;
    gestein.grund.set(0xffffff);
    gestein.material.color.copy(gestein.grund).multiplyScalar(gestein.anteil);
  }

  /** Lädt die Bilddateien der Planeten nach. Bis dahin tragen sie ihren Grundton. */
  ladeTexturen(): void {
    const lader = new TextureLoader();
    for (const id of PLANETEN) {
      const datei = PLANETENBILDER[id].textur;
      if (!datei) continue;
      const adresse = this.texturPfad + datei;
      lader.load(
        adresse,
        (textur) => {
          if (this.entsorgt) {
            textur.dispose();
            return;
          }
          textur.colorSpace = SRGBColorSpace;
          textur.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
          this.belege(id, textur);
          this.beiAenderung();
        },
        undefined,
        () => this.meldeFehler(`Himmelsszene: Die Oberfläche ${adresse} ließ sich nicht laden.`),
      );
    }
  }

  setzeGroesse(breite: number, hoehe: number): void {
    this.breite = breite;
    this.hoehe = hoehe;
    this.renderer.setSize(breite, hoehe, false);
    this.kamera.aspect = breite / hoehe;
    this.kamera.updateProjectionMatrix();
  }

  /** Zeichnet die Bahnlinien: je Planet ein voller Umlauf ab dem Zeitpunkt `ab`. */
  zeichneBahnen(standgeber: Standgeber, ab: number): void {
    const punkte = 256;
    for (const id of PLANETEN) {
      const orte = new Float32Array(punkte * 3);
      for (let i = 0; i < punkte; i += 1) {
        const { laenge, breite, abstand } = standgeber(new Date(ab + (i / punkte) * PLANETENBILDER[id].umlauf * TAG)).planeten[id];
        orte.set(szenenort(laenge, breite, szenenabstand(abstand)), i * 3);
      }
      const form = new BufferGeometry();
      form.setAttribute("position", new BufferAttribute(orte, 3));
      this.bahnen.add(new LineLoop(form, this.bahnmaterial));
    }
  }

  zeige(stand: Himmelsstand): void {
    for (const id of PLANETEN) {
      const { laenge, breite, abstand } = stand.planeten[id];
      this.planeten[id].ort.position.set(...szenenort(laenge, breite, szenenabstand(abstand)));
    }
    this.mond.position.set(...szenenort(stand.mond.laenge, stand.mond.breite, MONDBAHN_RADIUS));
    const bahn = this.mondbahn.geometry.getAttribute("position");
    for (let i = 0; i < bahn.count; i += 1) bahn.setXYZ(i, ...mondbahnpunkt(stand.rahu, (i / bahn.count) * 360));
    bahn.needsUpdate = true;
    this.knoten.rahu.position.set(...mondbahnpunkt(stand.rahu, 0));
    this.knoten.ketu.position.set(...mondbahnpunkt(stand.rahu, 180));

    // Auf dem Ring stehen die Grahas unter ihrer wahren Länge von der Erde aus.
    const erde = stand.planeten.erde;
    const laengen: Record<Marke, number> = {
      sonne: erde.laenge + 180,
      mond: stand.mond.laenge,
      mars: geozentrischeLaenge(stand.planeten.mars, erde),
      merkur: geozentrischeLaenge(stand.planeten.merkur, erde),
      jupiter: geozentrischeLaenge(stand.planeten.jupiter, erde),
      venus: geozentrischeLaenge(stand.planeten.venus, erde),
      saturn: geozentrischeLaenge(stand.planeten.saturn, erde),
      rahu: stand.rahu,
      ketu: stand.rahu + 180,
    };
    const strahlen = this.strahlen.geometry.getAttribute("position");
    (Object.keys(MARKEN) as Marke[]).forEach((id, i) => {
      this.marken[id].position.set(...szenenort(laengen[id], 0, TIERKREIS_INNEN - 0.12));
      strahlen.setXYZ(i * 2, ...szenenort(laengen[id], 0, MONDBAHN_RADIUS + 0.25));
      strahlen.setXYZ(i * 2 + 1, ...szenenort(laengen[id], 0, TIERKREIS_INNEN - 0.2));
    });
    strahlen.needsUpdate = true;
    // Das Band beginnt mit dem Widder; der siderische Widder beginnt bei der Ayanamsha.
    this.band.rotation.z = stand.ayanamsha * GRAD;
  }

  /**
   * `uebersicht` 0 stellt die Kamera über die Erde mit dem Tierkreisring, 1 in die Übersicht;
   * dazwischen fährt sie auf gerader Linie. `fernlaenge` ist die ekliptikale Länge in Grad, aus
   * der die Übersicht auf die Sonne blickt.
   */
  setzeKamera(uebersicht: number, fernlaenge: number): void {
    const erde = this.planeten.erde.ort.position;
    const seitlich = new Vector3(erde.x, 0, erde.z).normalize().applyAxisAngle(new Vector3(0, 1, 0), 128 * GRAD);
    const nah = erde.clone().addScaledVector(seitlich, 7.2).add(new Vector3(0, 4.3, 0));

    const halbwinkel = Math.tan((BLICKWINKEL / 2) * GRAD);
    // Die vordere Hälfte der Bahnen liegt näher an der Kamera und erscheint größer, daher der Zuschlag.
    const abstand = 1.45 * Math.max(BILDRADIUS / (halbwinkel * this.kamera.aspect), (BILDRADIUS * Math.sin(KAMERAHOEHE)) / halbwinkel);
    const fern = new Vector3(...szenenort(fernlaenge, KAMERAHOEHE / GRAD, abstand));

    this.kamera.position.lerpVectors(nah, fern, uebersicht);
    // Der Blick löst sich früher von der Erde, als die Kamera sich entfernt: Die Sonne kommt ins Bild.
    // In der Übersicht liegt das Ziel unter der Sonne, damit unten Platz für Datum und Knöpfe bleibt.
    const zurSonne = Math.min(1, uebersicht * 1.6);
    this.kamera.lookAt(erde.clone().multiplyScalar(1 - zurSonne).add(new Vector3(0, -5 * zurSonne, 0)));
    this.sterne.position.copy(this.kamera.position);

    const amRing = 1 - Math.min(1, uebersicht * 2.5);
    this.tierkreis.visible = amRing > 0;
    this.band.material.opacity = amRing;
    this.strahlen.material.opacity = 0.3 * amRing;
    for (const marke of Object.values(this.marken)) marke.material.opacity = amRing;
  }

  /** Lässt alle Körper außer `id` zurücktreten; `staerke` 0 hebt nichts hervor, 1 voll. */
  hebeHervor(id: KoerperId | null, staerke: number): void {
    const andere = (koerper: KoerperId) => (id === null || id === koerper ? 1 : 1 - ZURUECKTRETEN * staerke);
    for (const [koerper, gestein] of this.gestein) {
      gestein.anteil = andere(koerper);
      gestein.material.color.copy(gestein.grund).multiplyScalar(gestein.anteil);
    }
    this.ring.color.setScalar(andere("saturn"));
    this.dunst.uniforms.staerke.value = andere("erde");
    this.sonne.material.uniforms.helligkeit.value = id === null || id === "sonne" ? 1 : 1 - 0.5 * staerke;
    this.schein.material.opacity = id === null || id === "sonne" ? 1 : 1 - 0.6 * staerke;
    this.bahnmaterial.opacity = BAHN_DECKKRAFT * (id === null ? 1 : 1 - 0.55 * staerke);
    // Die Mondknoten sind Punkte ohne Körper. Sie erscheinen nur, wenn sie hervorgehoben sind.
    this.knoten.rahu.material.opacity = id === "rahu" ? staerke : 0;
    this.knoten.ketu.material.opacity = id === "ketu" ? staerke : 0;
  }

  /** Eigendrehung der Planeten und Bewegung der Sonnenoberfläche; `sekunden` seit Beginn. */
  drehe(sekunden: number): void {
    for (const id of PLANETEN) this.planeten[id].kugel.rotation.y = (sekunden / PLANETENBILDER[id].drehung) * 2 * Math.PI;
    this.sonne.material.uniforms.zeit.value = sekunden;
  }

  zeichne(): void {
    this.renderer.render(this.welt, this.kamera);
  }

  /**
   * Wo ein Körper im zuletzt gezeichneten Bild liegt, für Ring und Namen über der Zeichenfläche.
   * Mit `amTierkreis` gilt seine Marke auf dem Tierkreisring; die Erde hat keine.
   */
  bildort(id: KoerperId, amTierkreis: boolean): Bildort {
    const [ding, radius] =
      amTierkreis && istMarke(id)
        ? [this.marken[id], MARKE_RADIUS]
        : id === "sonne"
          ? [this.sonne, SONNE_RADIUS]
          : id === "mond"
            ? [this.mond, MOND_RADIUS]
            : id === "rahu" || id === "ketu"
              ? [this.knoten[id], KNOTEN_RADIUS]
              : [this.planeten[id].ort, PLANETENBILDER[id].radius * (id === "saturn" ? RING_AUSSEN : 1)];
    const ort = ding.getWorldPosition(new Vector3());
    const entfernung = ort.distanceTo(this.kamera.position);
    const imBild = ort.project(this.kamera);
    return {
      x: ((imBild.x + 1) / 2) * this.breite,
      y: ((1 - imBild.y) / 2) * this.hoehe,
      radius: ((radius / entfernung) * (this.hoehe / 2)) / Math.tan((BLICKWINKEL / 2) * GRAD),
      sichtbar: imBild.z < 1,
    };
  }

  entsorge(): void {
    this.entsorgt = true;
    this.welt.traverse((ding) => {
      if (ding instanceof Mesh || ding instanceof Points || ding instanceof LineLoop || ding instanceof LineSegments) {
        ding.geometry.dispose();
        ding.material.dispose();
      }
    });
    this.schein.material.dispose();
    for (const textur of this.texturen) textur.dispose();
    this.renderer.dispose();
    // Browser halten nur wenige WebGL-Kontexte zugleich und geben sie sonst erst spät frei.
    this.renderer.forceContextLoss();
  }
}
