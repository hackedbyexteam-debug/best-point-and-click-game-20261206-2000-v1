// world.js — the world: two scenes, their hotspots, the puzzle flags, and every
// action the player can take. One job: know what is true, and answer every click
// with an immediate, story-shaped result.

import { NARRATION, TEXT, DAWN_MINUTES } from './config.js';
import { createWalker, walkTo, stepWalker } from './walk.js';
import { startingInventory, addItem, removeItem, useItemOn, ITEM_OIL } from './inventory.js';
import { openBramDialogue } from './dialogue.js';

/** Hotspots are circles on the scene: { id, x, y, r, label, verb, stand }.
 *  `stand` is where Wren walks to before the action fires. */
export const HOTSPOTS = {
  interior: [
    { id: 'lamp', x: 640, y: 195, r: 90, label: 'Brass Lamp', verb: 'use', stand: { x: 640, y: 495 } },
    { id: 'logbook', x: 190, y: 435, r: 50, label: 'Old Logbook', verb: 'look', stand: { x: 255, y: 495 } },
    { id: 'drawer', x: 1060, y: 435, r: 50, label: 'Locked Drawer', verb: 'use', stand: { x: 995, y: 495 } },
    { id: 'window', x: 1120, y: 175, r: 65, label: 'Storm Window', verb: 'look', stand: { x: 1010, y: 470 } },
    { id: 'bram', x: 330, y: 400, r: 58, label: 'Old Bram', verb: 'talk', stand: { x: 425, y: 495 } },
    { id: 'stairs', x: 80, y: 470, r: 44, label: 'Stone Steps Down', verb: 'walk', stand: { x: 95, y: 495 } },
  ],
  cliff: [
    { id: 'shed', x: 1010, y: 380, r: 78, label: 'Cliff Shed', verb: 'use', stand: { x: 895, y: 500 } },
    { id: 'rope', x: 330, y: 480, r: 44, label: 'Mooring Rope', verb: 'look', stand: { x: 385, y: 500 } },
    { id: 'gull', x: 620, y: 165, r: 38, label: 'The Gull', verb: 'talk', stand: { x: 620, y: 500 } },
    { id: 'stairs', x: 80, y: 470, r: 44, label: 'Steps to the Lamp', verb: 'walk', stand: { x: 95, y: 495 } },
  ],
};

export function createWorld() {
  return {
    scene: 'interior',
    wren: createWalker(640, 490),
    flags: {
      logRead: false, drawerOpen: false, hasCloth: false, hasOil: false,
      oilInLamp: false, lensClean: false, lampLit: false, shedOpen: false,
      metBram: false, gullHint: false,
    },
    inventory: startingInventory(),
    selected: null, // index into inventory, or null
    dialogue: null, // { open, nodeId, flags } while talking to Bram
    narration: TEXT.bramOpening,
    speaker: 'Bram',
    queued: null, // { hotspotId, item } waiting for Wren to arrive
    elapsed: 0, // seconds since the game began
    won: false,
    lost: false,
    endAt: null,
    beamAngle: -0.5, // the lamp beam sweeps once it burns
    flash: 0, // screen flash timer when the lamp lights
  };
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
}

/** The objective line the HUD shows right now. */
export function objective(world) {
  const f = world.flags;
  if (f.lampLit) return TEXT.objectiveDone;
  if (f.oilInLamp && f.lensClean) return TEXT.objectiveLight;
  if (f.oilInLamp) return TEXT.objectiveLens;
  if (f.logRead) return TEXT.objectiveOil;
  return TEXT.objectiveStart;
}

/** Seconds left before dawn. */
export function timeLeft(world) {
  return Math.max(0, DAWN_MINUTES * 60 - world.elapsed);
}

export function hotspotAt(world, x, y) {
  for (const h of HOTSPOTS[world.scene]) {
    if (Math.hypot(x - h.x, y - h.y) <= h.r) return h;
  }
  return null;
}

/** Say something in the narration bar (with an optional speaker name). */
export function say(world, message, speaker = '') {
  world.narration = message;
  world.speaker = speaker;
}

/** The player clicked a floor point: walk there now, cancelling any queued action. */
export function clickFloor(world, x, y) {
  if (world.dialogue?.open) return;
  world.queued = null;
  walkTo(world.wren, Math.max(40, Math.min(1240, x)), Math.max(440, Math.min(505, y)));
}

/**
 * The player clicked a hotspot. With an item selected, the use happens at once
 * (no walking — using answers immediately). Otherwise Wren walks to the hotspot
 * and the action fires on arrival.
 */
export function clickHotspot(world, hotspot, item) {
  if (world.dialogue?.open) return;
  if (item) {
    const result = useItemOn(item, hotspot.id, world.flags);
    applyUseResult(world, result);
    world.selected = null;
    return;
  }
  // Already standing at the hotspot's spot: act at once, no walk needed.
  if (Math.hypot(world.wren.x - hotspot.stand.x, world.wren.y - hotspot.stand.y) < 8) {
    activateHotspot(world, hotspot.id);
    return;
  }
  world.queued = { hotspotId: hotspot.id, item: null };
  walkTo(world.wren, hotspot.stand.x, hotspot.stand.y);
}

function applyUseResult(world, result) {
  say(world, result.message);
  const effects = result.effects ?? {};
  Object.assign(world.flags, effects);
  if (result.add) world.inventory = addItem(world.inventory, result.add);
  if (result.remove) world.inventory = removeItem(world.inventory, result.remove);
  if (effects.lampLit) {
    world.won = true;
    world.endAt = world.elapsed;
    world.flash = 1;
  }
}

/** Run the action of a hotspot Wren has just reached. */
export function activateHotspot(world, hotspotId) {
  const f = world.flags;
  switch (hotspotId) {
    case 'lamp': {
      if (f.lampLit) { say(world, NARRATION.lampLit, 'Wren'); return; }
      if (!f.oilInLamp) { say(world, NARRATION.lampDark); return; }
      if (!f.lensClean) { say(world, NARRATION.lampOiled); return; }
      say(world, NARRATION.lampClean);
      return;
    }
    case 'logbook': {
      f.logRead = true;
      if (!world.logbookShown) {
        say(world, NARRATION.logbook, 'Logbook');
        world.logbookShown = true;
      } else {
        say(world, NARRATION.logbookAgain, 'Logbook');
      }
      return;
    }
    case 'drawer': {
      if (f.drawerOpen) { say(world, NARRATION.drawerEmpty); return; }
      say(world, NARRATION.drawerLocked);
      return;
    }
    case 'window': {
      say(world, f.lampLit ? NARRATION.windowLit : NARRATION.windowStorm);
      return;
    }
    case 'bram': {
      f.metBram = true;
      say(world, NARRATION.walkToBram, 'Wren');
      world.dialogue = openBramDialogue(f);
      return;
    }
    case 'stairs': {
      world.scene = world.scene === 'interior' ? 'cliff' : 'interior';
      world.wren.x = world.scene === 'cliff' ? 110 : 1170;
      world.wren.y = 495;
      world.wren.tx = world.wren.x;
      world.wren.ty = world.wren.y;
      world.wren.walking = false;
      say(world, NARRATION.stairs);
      return;
    }
    case 'shed': {
      if (!f.shedOpen) {
        f.shedOpen = true;
        say(world, NARRATION.shedOpened);
        return;
      }
      if (!f.hasOil) {
        f.hasOil = true;
        world.inventory = addItem(world.inventory, ITEM_OIL);
        say(world, NARRATION.oilTaken);
        return;
      }
      say(world, 'The shed holds only cobwebs and the smell of tar now.');
      return;
    }
    case 'rope': {
      say(world, NARRATION.rope);
      return;
    }
    case 'gull': {
      f.gullHint = true;
      say(world, NARRATION.gull, 'Gull');
      return;
    }
    default:
      say(world, NARRATION.noUse);
  }
}

/** Advance the world by dt seconds: walking, the beam, the dawn clock. */
export function stepWorld(world, dt) {
  if (world.won || world.lost) {
    if (world.flags.lampLit) world.beamAngle += dt * 0.45;
    if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.5);
    return;
  }
  world.elapsed += dt;
  if (world.flags.lampLit) world.beamAngle += dt * 0.45;
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.5);
  if (timeLeft(world) <= 0) {
    world.lost = true;
    world.endAt = world.elapsed;
    return;
  }
  const arrived = stepWalker(world.wren, dt);
  if (arrived && world.queued) {
    const queued = world.queued;
    world.queued = null;
    activateHotspot(world, queued.hotspotId);
  }
}
