/**
 * All interface text. Spanish is the default; change `lang` to switch.
 * The Spanish is impersonal (infinitives), never vos or usted.
 */

const es = {
  appTitle: 'Tarjeta de golf',
  saved: 'Guardado',
  saveFailed: 'Sin guardar. Reintentar',
  newRound: 'Nueva ronda',
  course: 'Cancha',
  layout: 'Recorrido',
  holes: 'Hoyos',
  length: { '18': '18 hoyos', front: 'Ida', back: 'Vuelta' },
  players: 'Jugadores',
  player: (n: number) => `Jugador ${n}`,
  name: 'Nombre',
  index: 'Índice',
  hcp: 'Hcp',
  tee: 'Salida',
  teeOf: (name: string) => `Salida de ${name}`,
  teeLine: (yards: string, par: number, rating: string | null, slope: number | null) =>
    `${yards} yd · Par ${par}` + (rating != null && slope != null ? ` · ${rating} / ${slope}` : ''),
  addPlayer: 'Agregar jugador',
  removePlayer: 'Quitar',
  hcpHint:
    'Hcp es el hándicap de cancha para hoy. Se calcula con el índice y la salida, y se puede cambiar a mano. Los puntos junto a un nombre en un hoyo son los golpes que ese jugador recibe ahí.',
  nineHint: 'En 9 hoyos se juega con la mitad del hándicap de cancha.',
  noRating: 'Esta salida no tiene rating ni slope. Escribir el hándicap de cancha a mano.',
  unverified: 'Datos de la cancha todavía sin verificar contra la tarjeta del club.',
  start: 'Empezar ronda',
  continueRound: 'Continuar ronda',
  savedRounds: 'Rondas guardadas',
  noRounds: 'Todavía no hay rondas guardadas.',
  open: 'Abrir',
  remove: 'Borrar',
  confirmRemove: 'Tocar de nuevo para borrar',
  home: 'Inicio',
  roundNotFound: 'Esa ronda no está guardada en este teléfono.',
  par: 'Par',
  parOf: (par: number) => `Par ${par}`,
  ownPar: (par: number) => `P${par}`,
  strokeIndex: (si: number) => `SI ${si}`,
  yards: (n: number) => `${n} yd`,
  out: 'Ida',
  in: 'Vta',
  frontNine: 'Ida',
  backNine: 'Vuelta',
  noHoles: 'Sin hoyos',
  thru: (rel: string, n: number) => `${rel} en ${n}`,
  net: (rel: string) => `Neto ${rel}`,
  outIn: (out: string, back: string) => `Ida ${out} · Vta ${back}`,
  hcpShort: (hcp: string) => `Hcp ${hcp}`,
  indexShort: (index: string) => `Índ ${index}`,
  strokesReceived: (n: number) => (n === 1 ? 'recibe 1 golpe' : `recibe ${n} golpes`),
  strokesGiven: (n: number) => (n === 1 ? 'da 1 golpe' : `da ${n} golpes`),
  minus: (hole: number, name: string) => `Menos uno, hoyo ${hole}, ${name}`,
  plus: (hole: number, name: string) => `Más uno, hoyo ${hole}, ${name}`,
  jump: 'Ir a un hoyo',
  goToHole: (n: number) => `Ir al hoyo ${n}`,
  editHint:
    'Se puede corregir durante la ronda. Al cambiar el índice se recalcula el Hcp; el Hcp también se puede escribir a mano.',
  afterRound: 'Después de la ronda',
  copy: 'Copiar resultados',
  copied: 'Copiado',
  copyFallback: 'Seleccionar el texto de abajo y copiarlo',
  summaryLabel: 'Resultados de la ronda',
  sum: {
    noScore: 'sin resultado',
    thru: (n: number) => `en ${n}`,
    out: 'ida',
    in: 'vuelta',
    net: 'neto',
    hcp: 'hcp',
    index: 'índice',
    hole: 'Hoyo',
    par: 'Par',
  },
  decimal: ',',
}

const en: typeof es = {
  appTitle: 'Golf scorecard',
  saved: 'Saved',
  saveFailed: 'Not saved. Retry',
  newRound: 'New round',
  course: 'Course',
  layout: 'Layout',
  holes: 'Holes',
  length: { '18': '18 holes', front: 'Front 9', back: 'Back 9' },
  players: 'Players',
  player: (n) => `Player ${n}`,
  name: 'Name',
  index: 'Index',
  hcp: 'Hcp',
  tee: 'Tee',
  teeOf: (name) => `Tee for ${name}`,
  teeLine: (yards, par, rating, slope) =>
    `${yards} yd · Par ${par}` + (rating != null && slope != null ? ` · ${rating} / ${slope}` : ''),
  addPlayer: 'Add player',
  removePlayer: 'Remove',
  hcpHint:
    'Hcp is the course handicap for today. It is worked out from the index and the tee, and can be changed by hand. Dots beside a name on a hole show the strokes that player receives there.',
  nineHint: 'A nine-hole round is played off half the course handicap.',
  noRating: 'This tee has no rating or slope. Type the course handicap in by hand.',
  unverified: "Course data not yet checked against the club's card.",
  start: 'Start round',
  continueRound: 'Continue round',
  savedRounds: 'Saved rounds',
  noRounds: 'No saved rounds yet.',
  open: 'Open',
  remove: 'Delete',
  confirmRemove: 'Tap again to delete',
  home: 'Home',
  roundNotFound: 'That round is not saved on this phone.',
  par: 'Par',
  parOf: (par) => `Par ${par}`,
  ownPar: (par) => `P${par}`,
  strokeIndex: (si) => `SI ${si}`,
  yards: (n) => `${n} yd`,
  out: 'Out',
  in: 'In',
  frontNine: 'Front nine',
  backNine: 'Back nine',
  noHoles: 'No holes yet',
  thru: (rel, n) => `${rel} thru ${n}`,
  net: (rel) => `Net ${rel}`,
  outIn: (out, back) => `Out ${out} · In ${back}`,
  hcpShort: (hcp) => `Hcp ${hcp}`,
  indexShort: (index) => `Idx ${index}`,
  strokesReceived: (n) => (n === 1 ? 'receives 1 stroke' : `receives ${n} strokes`),
  strokesGiven: (n) => (n === 1 ? 'gives 1 stroke' : `gives ${n} strokes`),
  minus: (hole, name) => `Minus one, hole ${hole}, ${name}`,
  plus: (hole, name) => `Plus one, hole ${hole}, ${name}`,
  jump: 'Jump to hole',
  goToHole: (n) => `Go to hole ${n}`,
  editHint:
    'These can be corrected during the round. Changing the index works the Hcp out again; the Hcp can also be typed by hand.',
  afterRound: 'After the round',
  copy: 'Copy scores',
  copied: 'Copied',
  copyFallback: 'Select the text below and copy it',
  summaryLabel: 'Scores for this round',
  sum: {
    noScore: 'no score',
    thru: (n) => `thru ${n}`,
    out: 'out',
    in: 'in',
    net: 'net',
    hcp: 'hcp',
    index: 'index',
    hole: 'Hole',
    par: 'Par',
  },
  decimal: '.',
}

export type Strings = typeof es
export const strings = { es, en }
export type Lang = keyof typeof strings

export const lang: Lang = 'es'
export const t: Strings = strings[lang]

/** A handicap as it is written: 12,3 in Spanish, and +2 for a plus handicap. */
export function formatHandicap(value: number, s: Strings = t): string {
  const text = String(Math.abs(value)).replace('.', s.decimal)
  return value < 0 ? `+${text}` : text
}

/** A rating such as 73,8. */
export function formatDecimal(value: number, s: Strings = t): string {
  return value.toFixed(1).replace('.', s.decimal)
}

/** 6680 as 6.680 in Spanish and 6,680 in English. */
export function formatThousands(value: number, s: Strings = t): string {
  const separator = s.decimal === ',' ? '.' : ','
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator)
}

/** Day/month/year in local time. */
export function formatDate(timestamp: number): string {
  const d = new Date(timestamp)
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
}
