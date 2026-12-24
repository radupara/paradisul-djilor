/** Date demonstrative pentru landing. Nimic de aici nu vine din baza de date. */

/** Schimbă anul aici când începe un sezon nou. */
export const SEASON = 2027;

export type EventType = "nunta" | "botez" | "firma" | "revelion";
export type Venue = "cort" | "conac" | "salon" | "crama" | "gradina";

export interface DemoEvent {
  /** lună (1-12), zi */
  m: number;
  d: number;
  type: EventType;
  who: string;
  venue: Venue;
  town: string;
  /** câte dintre cele 6 secțiuni sunt completate */
  done: number;
  deposit: boolean;
}

export const EVENTS: DemoEvent[] = [
  { m: 2, d: 13, type: "nunta", who: "Raluca, Tudor", venue: "salon", town: "Ploiești", done: 6, deposit: true },
  { m: 4, d: 17, type: "botez", who: "Matei", venue: "salon", town: "Buzău", done: 6, deposit: true },
  { m: 5, d: 8, type: "nunta", who: "Bianca, Andrei", venue: "gradina", town: "Otopeni", done: 6, deposit: true },
  { m: 5, d: 15, type: "nunta", who: "Larisa, Cosmin", venue: "salon", town: "Pitești", done: 6, deposit: true },
  { m: 5, d: 29, type: "nunta", who: "Teodora, Paul", venue: "crama", town: "Urlați", done: 6, deposit: true },
  { m: 6, d: 5, type: "nunta", who: "Denisa, Radu", venue: "cort", town: "Breaza", done: 6, deposit: true },
  { m: 6, d: 12, type: "nunta", who: "Ioana, Mihai", venue: "conac", town: "Snagov", done: 6, deposit: true },
  { m: 6, d: 26, type: "nunta", who: "Alina, Sergiu", venue: "gradina", town: "Sibiu", done: 5, deposit: true },
  { m: 7, d: 3, type: "nunta", who: "Carmen, Dragoș", venue: "cort", town: "Bran", done: 6, deposit: true },
  { m: 7, d: 10, type: "nunta", who: "Oana, Victor", venue: "salon", town: "Brașov", done: 5, deposit: true },
  { m: 7, d: 17, type: "botez", who: "Sofia", venue: "gradina", town: "Câmpina", done: 4, deposit: true },
  { m: 7, d: 31, type: "nunta", who: "Miruna, Alex", venue: "conac", town: "Cernica", done: 5, deposit: true },
  { m: 8, d: 7, type: "nunta", who: "Simona, Bogdan", venue: "cort", town: "Vama Veche", done: 4, deposit: true },
  { m: 8, d: 14, type: "nunta", who: "Anca, Ștefan", venue: "salon", town: "Constanța", done: 4, deposit: true },
  { m: 8, d: 21, type: "nunta", who: "Gabriela, Lucian", venue: "crama", town: "Dealu Mare", done: 3, deposit: true },
  { m: 8, d: 28, type: "nunta", who: "Diana, George", venue: "gradina", town: "Snagov", done: 3, deposit: true },
  { m: 9, d: 4, type: "nunta", who: "Irina, Vlad", venue: "conac", town: "Mogoșoaia", done: 3, deposit: true },
  { m: 9, d: 11, type: "nunta", who: "Roxana, Emil", venue: "salon", town: "Craiova", done: 2, deposit: true },
  { m: 9, d: 25, type: "nunta", who: "Adina, Marius", venue: "cort", town: "Bragadiru", done: 2, deposit: false },
  { m: 10, d: 2, type: "nunta", who: "Elena, Florin", venue: "salon", town: "Târgoviște", done: 1, deposit: true },
  { m: 10, d: 16, type: "nunta", who: "Cristina, Daniel", venue: "crama", town: "Panciu", done: 1, deposit: false },
  { m: 12, d: 11, type: "firma", who: "Atelier Nord", venue: "salon", town: "București", done: 2, deposit: false },
  { m: 12, d: 31, type: "revelion", who: "Restaurant Lacul", venue: "salon", town: "Predeal", done: 1, deposit: true },
];

const DAY = 86400000;
const YEAR_DAYS = (Date.UTC(SEASON + 1, 0, 1) - Date.UTC(SEASON, 0, 1)) / DAY;

export const dayOfYear = (m: number, d: number) =>
  (Date.UTC(SEASON, m - 1, d) - Date.UTC(SEASON, 0, 1)) / DAY;
/** unghi pe placă, în grade, 0 = 1 ianuarie */
export const angleOf = (m: number, d: number) => (dayOfYear(m, d) / YEAR_DAYS) * 360;
export const weekday = (m: number, d: number) => new Date(Date.UTC(SEASON, m - 1, d)).getUTCDay();

export const EVENT_ANGLES = EVENTS.map((e) => angleOf(e.m, e.d));

/* ---------- noaptea ---------- */

export const NIGHT_START = 17 * 60 + 30;
export const NIGHT_END = 29 * 60 + 45; // 05:45, a doua zi

/** "00:15" devine 24:15, ca axa să curgă peste miezul nopții */
export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h < 12 ? h + 24 : h) * 60 + m;
};
export const toClock = (min: number) => {
  const m = Math.floor(min);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** energia ringului pe parcursul nopții: [minut, 0..1] */
const ENERGY: [number, number][] = [
  [1050, 0.16], [1095, 0.22], [1160, 0.26], [1170, 0.82], [1185, 0.7], [1200, 0.3], [1214, 0.22], [1216, 0.42],
  [1224, 0.46], [1230, 0.34], [1280, 0.4], [1290, 0.92], [1330, 0.96], [1345, 0.5], [1375, 0.42], [1380, 0.34],
  [1395, 0.36], [1400, 0.78], [1450, 0.86], [1455, 0.55], [1470, 0.62], [1480, 0.95], [1498, 0.9], [1500, 0.3],
  [1512, 0.36], [1518, 0.9], [1580, 1], [1588, 0.6], [1600, 0.72], [1612, 0.98], [1680, 0.92], [1720, 0.74],
  [1724, 0.4], [1740, 0.46], [1746, 0.1], [1785, 0.04],
];

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** amplitudinea undei la un minut dat, stabilă între cadre */
export function amplitude(step: number, min: number): number {
  let i = 1;
  while (i < ENERGY.length - 1 && ENERGY[i][0] < min) i++;
  const [t0, e0] = ENERGY[i - 1];
  const [t1, e1] = ENERGY[i];
  const base = e0 + (e1 - e0) * Math.min(1, Math.max(0, (min - t0) / (t1 - t0)));
  const beat = step % 4 === 0 ? 1 : 0.72;
  const slow = 0.86 + 0.14 * Math.sin(step * 0.11) * Math.sin(step * 0.037 + 1);
  return Math.max(0.03, base * (0.42 + 0.58 * hash(step)) * beat * slow);
}
