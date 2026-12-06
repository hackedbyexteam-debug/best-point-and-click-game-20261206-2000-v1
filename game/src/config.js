// config.js — tuning, palette, sizes and every line of text in the game.
// One job: hold the numbers and words so the rest of the game never hard-codes them.

export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const WALK_SPEED = 240; // px per second, Wren's walking pace
export const WALK_BOB = 3.2; // px of vertical bob while walking
export const DAWN_MINUTES = 6; // the lamp must burn before this clock runs out

export const PALETTE = {
  duskSkyTop: '#1b2a4a',
  duskSkyMid: '#3d4f73',
  duskSkyLow: '#c97e4a',
  seaDeep: '#16324a',
  seaLight: '#2e6b8a',
  wallStone: '#2a3a52',
  wallStoneDark: '#1e2b3e',
  floorWood: '#5a3d26',
  floorWoodDark: '#46301d',
  brass: '#d9a441',
  brassDark: '#8a6420',
  brassLight: '#ffd97a',
  glassWarm: '#ffe9a8',
  lampGlow: 'rgba(255, 205, 110, 0.55)',
  woodDark: '#3a2a1a',
  paper: '#e8d9b0',
  ink: '#2c2417',
  wrenCoat: '#2e7f7a',
  wrenScarf: '#c0392b',
  bramCoat: '#2c3e6b',
  bramBeard: '#d8d2c4',
  hudBg: 'rgba(16, 24, 38, 0.88)',
  hudBorder: '#d9a441',
  textMain: '#f4ead2',
  textDim: '#b8ab8c',
  choiceBg: 'rgba(46, 64, 96, 0.92)',
  choiceHover: 'rgba(217, 164, 65, 0.92)',
  hotspotGlow: 'rgba(255, 215, 120, 0.9)',
  danger: '#e05a4e',
};

export const TEXT = {
  title: 'THE LAST LAMP OF MERROW LIGHT',
  subtitle: 'A point-and-click tale of one lamp, one night, and the ships below.',
  startHint: 'Click anywhere to begin — then click the lamp, the logbook, or old Bram.',
  objectiveStart: 'Light the lamp before dawn, or the merchant ships will break on the rocks.',
  objectiveOil: 'The logbook says the lamp needs whale oil — and a clean lens.',
  objectiveLens: 'Oil is in the lamp. Now clean the lens with the cloth.',
  objectiveLight: 'Oil in, lens clean. Strike a match and light the lamp!',
  objectiveDone: 'The lamp burns. Dawn breaks over a safe sea.',
  bramOpening: 'The lamp has been dark three nights, Wren. The ships do not wait.',
  winTitle: 'DAWN BREAKS',
  winLine: 'The beam sweeps the sea, the ships answer with their lights — Merrow Light burns again.',
  timeOutTitle: 'THE LIGHTS WENT OUT',
  timeOutLine: 'Dawn came and the lamp stayed dark. The ships turned back — this time. Try again.',
  footer: 'A complete point-and-click game — painted scenes, a remembering NPC, a four-step puzzle. Click to walk, click to use.',
};

export const NARRATION = {
  lampDark: 'The great brass lamp, cold and dark. It needs oil — and a lens wiped clean.',
  lampOiled: 'Oil glugs into the lamp’s belly. Now the lens — it is filmed with salt.',
  lampClean: 'The lens shines like a held moon. One match, and the night turns to day.',
  lampLit: 'The lamp ROARS awake! Its beam sweeps the black sea — and far out, a ship answers, light for light.',
  logbook: 'Bram’s log, in a careful hand: “Lamp needs whale oil and a clean lens. Oil can is in the cliff shed. Cloth is in the locked drawer — the brass key opens it.”',
  logbookAgain: '“Whale oil and a clean lens.” The logbook never lies.',
  drawerLocked: 'Locked tight. The brass key should fit — it always has.',
  drawerOpened: 'The drawer sighs open. Inside: a soft lens cloth, folded neat as a sail.',
  drawerEmpty: 'Only dust and an old wick now. The cloth is already in your pocket.',
  windowStorm: 'Rain lashes the storm glass. Out there, somewhere, the merchant ships are feeling for the rocks.',
  windowLit: 'Through the glass: the beam, the waves — and a ship’s answering light, blinking twice. They see us.',
  shedClosed: 'The cliff shed, tarred against the weather. Something inside sloshes when you knock.',
  shedOpened: 'The shed door creaks wide. On a shelf: the whale-oil can, heavy and full.',
  oilTaken: 'You take the oil can. It sloshes, promising light.',
  rope: 'The mooring rope, salt-stiff and strong. It holds the little rowboat below.',
  gull: 'The gull cocks its head. “Squawk,” it says, which in gull means: the shed, fool, the shed.',
  stairs: 'Stone steps wind down to the cliff path — and up again to the lamp room.',
  noUse: 'That does nothing here.',
  needOilFirst: 'The lamp is dry as a bone. Oil first.',
  needCleanFirst: 'The lens is filmed with salt — the flame would only smoke.',
  keyNoFit: 'The key does not fit there.',
  matchesDamp: 'The matches are dry, thank the tide. Save them for the lamp.',
  bramBusy: 'Bram is watching the sea. Talk to him — he knows this lamp better than anyone.',
  oilOnLamp: 'You pour the whale oil in. The lamp drinks it gladly.',
  clothOnLamp: 'You wipe the lens in slow circles until your own face looks back at you.',
  walkToBram: 'Bram looks up from his pipe as you come near.',
};
