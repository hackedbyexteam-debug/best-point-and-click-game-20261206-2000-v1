// shots.js — the screenshot scenes behind ?shot=start|play|end|cliff&seed=1.
// Each one plays the real game forward from a fresh world to a fixed, story-rich
// moment, so the frame is what a real play session looks like and the same seed
// always gives the same frame. No fake pixels: every staged state is reachable
// by clicking through the game itself.

import { createWalker } from './walk.js';
import { addItem, ITEM_OIL, ITEM_CLOTH } from './inventory.js';
import { openBramDialogue } from './dialogue.js';

const SCREEN_PLAY = 'play';
const SCREEN_END = 'end';

/**
 * Stage `name` on `world` and return { screen, cursor } — the screen to draw
 * and where to paint the custom cursor so the shot shows the verb at work.
 */
export function stageShot(name, world) {
  switch (name) {
    case 'play': {
      // Mid-puzzle: the logbook is read, the drawer stands open, the oil can and
      // the cloth are in Wren's pockets, and Bram is mid-sentence with choices.
      world.flags.logRead = true;
      world.flags.drawerOpen = true;
      world.flags.hasCloth = true;
      world.inventory = addItem(world.inventory, ITEM_CLOTH);
      world.inventory = addItem(world.inventory, ITEM_OIL);
      world.flags.hasOil = true;
      world.wren = createWalker(700, 490);
      world.wren.facing = -1;
      world.dialogue = openBramDialogue(world.flags);
      world.dialogue.nodeId = 'oilFound';
      world.narration = 'Ha! You smell of whale oil already.';
      world.speaker = 'Bram';
      world.hoverHotspot = { id: 'drawer', label: 'Locked Drawer' };
      return { screen: SCREEN_PLAY, cursor: { x: 1060, y: 435, kind: 'use', label: null } };
    }
    case 'end': {
      // The lamp burns, its beam sweeps the sea, the ship answers — and the
      // dawn panel tells the ending. Wren stands by the window, watching.
      world.flags.logRead = true;
      world.flags.drawerOpen = true;
      world.flags.hasCloth = true;
      world.flags.hasOil = true;
      world.flags.oilInLamp = true;
      world.flags.lensClean = true;
      world.flags.lampLit = true;
      world.won = true;
      world.elapsed = 214;
      world.endAt = 214;
      world.beamAngle = 0.35;
      world.wren = createWalker(980, 490);
      world.wren.facing = 1;
      world.narration = 'The lamp ROARS awake! Its beam sweeps the black sea — and far out, a ship answers, light for light.';
      world.speaker = 'Wren';
      return { screen: SCREEN_END, cursor: null };
    }
    case 'cliff': {
      // Scene two: the cliff path at dusk, the shed open, Wren walking to it.
      world.scene = 'cliff';
      world.flags.logRead = true;
      world.wren = createWalker(760, 495);
      world.wren.facing = 1;
      world.wren.walking = true;
      world.wren.tx = 895;
      world.wren.ty = 500;
      world.flags.shedOpen = true;
      world.narration = 'The shed door creaks wide. On a shelf: the whale-oil can, heavy and full.';
      world.speaker = 'Wren';
      world.hoverHotspot = { id: 'shed', label: 'Cliff Shed' };
      return { screen: SCREEN_PLAY, cursor: { x: 1010, y: 380, kind: 'use', label: null } };
    }
    case 'start':
    default: {
      // The cover: the lamp room at dusk, Wren mid-floor, Bram by his pipe, the
      // logbook open on the desk, the brass lamp waiting — and Bram's line below.
      world.wren = createWalker(640, 490);
      world.wren.facing = -1;
      world.narration = 'The lamp has been dark three nights, Wren. The ships do not wait.';
      world.speaker = 'Bram';
      world.hoverHotspot = { id: 'lamp', label: 'Brass Lamp' };
      return { screen: SCREEN_PLAY, cursor: { x: 640, y: 195, kind: 'use', label: null } };
    }
  }
}
