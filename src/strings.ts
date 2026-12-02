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
  cleanUp: 'Limpiar',
  roundCount: (n: number) => (n === 1 ? '1 ronda guardada en este teléfono.' : `${n} rondas guardadas en este teléfono.`),
  removeOlder: (n: number) => (n === 1 ? 'Borrar la ronda anterior' : `Borrar las ${n} rondas anteriores`),
  removeOlderHint: 'Deja solo la ronda más reciente.',
  removeAll: 'Borrar todas las rondas',
  cannotUndo: 'Lo borrado no se puede recuperar.',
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
    putts: 'putts',
    differential: 'diferencial est.',
  },
  game: 'Juego',
  noGame: 'Sin juego',
  gameNames: {
    stableford: 'Stableford',
    skins: 'Skins',
    match: 'Match play',
    nassau: 'Nassau',
    nines: 'Nines',
    fourball: 'Fourball',
    sixes: 'Sixes',
    wolf: 'Wolf',
    foursomes: 'Foursomes',
    greensomes: 'Greensomes',
  },
  gameAbout: {
    stableford:
      'Cada hoyo da puntos según el resultado: par 2, bogey 1, birdie 3, águila 4, doble bogey o más 0. Gana quien suma más puntos.',
    skins:
      'El resultado más bajo del hoyo gana un skin. Si hay empate en el más bajo, el skin se acumula para el hoyo siguiente.',
    match:
      'Dos jugadores, hoyo por hoyo: el resultado más bajo gana el hoyo. Termina cuando la ventaja es mayor que los hoyos que quedan, por ejemplo "3 y 2".',
    nassau:
      'Tres matches en la misma ronda: la ida, la vuelta y los 18 hoyos. Entre dos jugadores, o entre dos parejas a mejor pelota.',
    nines:
      'Tres jugadores se reparten 9 puntos en cada hoyo: 5 al mejor, 3 al segundo y 1 al tercero. Los que empatan se reparten sus puntos.',
    fourball:
      'Dos parejas, cada jugador con su pelota. En cada hoyo cuenta la mejor pelota de la pareja. Se juega match play o al total contra el par.',
    sixes:
      'Cuatro jugadores que cambian de pareja cada seis hoyos. Cada hoyo ganado a mejor pelota da un punto a cada jugador de la pareja.',
    wolf:
      'El wolf rota en cada hoyo, en el orden de los jugadores. Elige un compañero o juega solo contra los otros tres. Se compara la mejor pelota de cada lado.',
    foursomes:
      'Dos parejas con una sola pelota por pareja, a golpes alternados. El hándicap del equipo es la mitad de la suma de los dos.',
    greensomes:
      'Dos parejas: los dos salen, eligen una pelota y siguen a golpes alternados. El hándicap del equipo es 60% del menor más 40% del mayor.',
  },
  scoring: 'Golpes del juego',
  scoringNet: 'Neto',
  scoringGross: 'Gross',
  allowance: '% del hándicap',
  format: 'Formato',
  formats: { match: 'Match play', total: 'Total' },
  teams: 'Equipos',
  versus: 'contra',
  wolfPoints: 'Puntos de Wolf',
  wolfPointNames: { pair: 'Pareja gana', others: 'Rivales ganan', lone: 'Solo gana', loneLoss: 'Solo pierde' },
  gameHint: 'Con un juego neto, los puntos de cada hoyo muestran los golpes de ese juego.',
  puttsToggle: 'Putts por hoyo',
  yes: 'Sí',
  no: 'No',
  putts: 'Putts',
  puttsShort: (n: number) => `${n} putts`,
  puttsMinus: (hole: number, name: string) => `Un putt menos, hoyo ${hole}, ${name}`,
  puttsPlus: (hole: number, name: string) => `Un putt más, hoyo ${hole}, ${name}`,
  points: (n: number) => `${n} pts`,
  skinsWon: (n: number) => (n === 1 ? '1 skin' : `${n} skins`),
  carried: (n: number) => (n === 1 ? '1 skin en juego' : `${n} skins en juego`),
  match: {
    notStarted: 'Sin empezar',
    up: (name: string, n: number, thru: number) => `${name} ${n} arriba en ${thru}`,
    square: (thru: number) => `Iguales en ${thru}`,
    dormie: (name: string, n: number) => `${name} dormie ${n}`,
    wins: (name: string, up: number, toPlay: number) => `${name} gana ${up} y ${toPlay}`,
    winsUp: (name: string, n: number) => `${name} gana ${n} arriba`,
    halved: 'Empate',
  },
  nassau: { front: 'Ida', back: 'Vuelta', overall: 'Total' },
  teamTotal: (name: string, rel: string, thru: number) => `${name} ${rel} en ${thru}`,
  wolfOf: (name: string) => `Wolf: ${name}`,
  wolfLone: 'Solo',
  teamOf: (members: string) => `Equipo: ${members}`,
  teamHint: 'Una pelota por equipo: se anota un solo resultado por equipo.',
  wolfChoice: (hole: number) => `Compañero del wolf, hoyo ${hole}`,
  settle: 'Cuentas',
  settlePoints: 'Puntos',
  settlePairs: 'Diferencia entre cada par',
  settlePair: (winner: string, n: number, loser: string) => `${winner} +${n} sobre ${loser}`,
  settleLevel: (a: string, b: string) => `${a} y ${b} iguales`,
  settleNoGame: 'Esta ronda no tiene juego.',
  settleLive: 'Ronda en curso: las cuentas pueden cambiar.',
  backToRound: 'Volver a la tarjeta',
  differential: 'Diferencial estimado',
  differentialHint: 'Es una estimación. El hándicap oficial lo calcula la federación.',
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
  cleanUp: 'Clean up',
  roundCount: (n) => (n === 1 ? '1 round saved on this phone.' : `${n} rounds saved on this phone.`),
  removeOlder: (n) => (n === 1 ? 'Delete the older round' : `Delete the ${n} older rounds`),
  removeOlderHint: 'Keeps only the most recent round.',
  removeAll: 'Delete all rounds',
  cannotUndo: 'Deleted rounds cannot be recovered.',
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
    putts: 'putts',
    differential: 'est. differential',
  },
  game: 'Game',
  noGame: 'No game',
  gameNames: {
    stableford: 'Stableford',
    skins: 'Skins',
    match: 'Match play',
    nassau: 'Nassau',
    nines: 'Nines',
    fourball: 'Fourball',
    sixes: 'Sixes',
    wolf: 'Wolf',
    foursomes: 'Foursomes',
    greensomes: 'Greensomes',
  },
  gameAbout: {
    stableford:
      'Each hole scores points by result: par 2, bogey 1, birdie 3, eagle 4, double bogey or worse 0. The most points wins.',
    skins:
      'The lowest score on a hole wins a skin. If the lowest score is tied, the skin carries over to the next hole.',
    match:
      'Two players, hole by hole: the lower score wins the hole. It ends when the lead is larger than the holes left, for example "3 & 2".',
    nassau:
      'Three matches in one round: the front nine, the back nine and all 18. Between two players, or two pairs playing better ball.',
    nines:
      'Three players share 9 points on each hole: 5 for the best, 3 for the second and 1 for the third. Players who tie share their points.',
    fourball:
      'Two pairs, each player with their own ball. The better ball of each pair counts on every hole. Played as match play or as a total against par.',
    sixes:
      'Four players who change partners every six holes. Each hole won on better ball scores one point for each player in the pair.',
    wolf:
      'The wolf rotates each hole, in the order the players were entered. The wolf picks a partner or plays alone against the other three. Sides are compared on better ball.',
    foursomes:
      'Two pairs with one ball per pair, playing alternate shots. The team handicap is half the two handicaps combined.',
    greensomes:
      'Two pairs: both tee off, choose one ball and play alternate shots from there. The team handicap is 60% of the lower plus 40% of the higher.',
  },
  scoring: 'Game strokes',
  scoringNet: 'Net',
  scoringGross: 'Gross',
  allowance: 'Handicap %',
  format: 'Format',
  formats: { match: 'Match play', total: 'Total' },
  teams: 'Teams',
  versus: 'v',
  wolfPoints: 'Wolf points',
  wolfPointNames: { pair: 'Pair wins', others: 'Others win', lone: 'Lone wins', loneLoss: 'Lone loses' },
  gameHint: 'With a net game, the dots on each hole show the strokes for that game.',
  puttsToggle: 'Putts per hole',
  yes: 'Yes',
  no: 'No',
  putts: 'Putts',
  puttsShort: (n) => `${n} putts`,
  puttsMinus: (hole, name) => `One putt fewer, hole ${hole}, ${name}`,
  puttsPlus: (hole, name) => `One more putt, hole ${hole}, ${name}`,
  points: (n) => `${n} pts`,
  skinsWon: (n) => (n === 1 ? '1 skin' : `${n} skins`),
  carried: (n) => (n === 1 ? '1 skin carried' : `${n} skins carried`),
  match: {
    notStarted: 'Not started',
    up: (name, n, thru) => `${name} ${n} up thru ${thru}`,
    square: (thru) => `All square thru ${thru}`,
    dormie: (name, n) => `${name} dormie ${n}`,
    wins: (name, up, toPlay) => `${name} wins ${up} & ${toPlay}`,
    winsUp: (name, n) => `${name} wins ${n} up`,
    halved: 'Halved',
  },
  nassau: { front: 'Front', back: 'Back', overall: 'Overall' },
  teamTotal: (name, rel, thru) => `${name} ${rel} thru ${thru}`,
  wolfOf: (name) => `Wolf: ${name}`,
  wolfLone: 'Alone',
  teamOf: (members) => `Team: ${members}`,
  teamHint: 'One ball per team: a single score is entered for each team.',
  wolfChoice: (hole) => `Wolf's partner, hole ${hole}`,
  settle: 'Settle up',
  settlePoints: 'Points',
  settlePairs: 'Difference between each pair',
  settlePair: (winner, n, loser) => `${winner} +${n} over ${loser}`,
  settleLevel: (a, b) => `${a} and ${b} level`,
  settleNoGame: 'This round has no game.',
  settleLive: 'Round in progress: these can still change.',
  backToRound: 'Back to the card',
  differential: 'Estimated differential',
  differentialHint: 'This is an estimate. The federation works out the official handicap.',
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
