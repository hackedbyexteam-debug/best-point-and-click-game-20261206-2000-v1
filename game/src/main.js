// main.js — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// The game moves between three screens: title, play, and the ending.
//
// ?seed=N fixes the random details. ?shot=start|play|end|cliff (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { STEP, VIEW, TEXT } from './config.js';
import { createWorld, resetWorld, stepWorld, clickFloor, clickHotspot, hotspotAt, say } from './world.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_END } from './render.js';
import { stageShot } from './shots.js';
import { createInput, insideRect, ACTION_CONFIRM, ACTION_CLOSE, ACTION_MUTE } from './input.js';
import { cursorFor, drawCursor } from './cursor.js';
import { layout, inventorySlots, choiceRects, drawTopBar, drawDialogueBox, drawInventory, drawTitle, drawEnd } from './hud.js';
import { pickChoice } from './dialogue.js';
import { ensureAudio, startWaves, playClick, playStep, playCreak, playLampChime, playPage, playClink, playSquawk, playShipBell, toggleMute } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
// A handle for play-testing and debugging from the browser console.
window.__merrow = { world, get screen() { return screen; }, set screen(value) { screen = value; } };

let screen = SCREEN_TITLE;
let time = 0;
let lastStepSound = 0;

/** The status line screen readers announce. */
function announce(message) {
  status.textContent = message;
}

/** Play the right sound for what just happened in the world. */
function soundFor(worldBefore, worldAfter) {
  if (worldAfter.flags.lampLit && !worldBefore.lampLit) { playLampChime(); playShipBell(); return; }
  if (worldAfter.flags.shedOpen && !worldBefore.shedOpen) { playCreak(); return; }
  if (worldAfter.flags.drawerOpen && !worldBefore.drawerOpen) { playClink(); return; }
  if (worldAfter.flags.logRead && !worldBefore.logRead) { playPage(); return; }
  if (worldAfter.inventory.length > worldBefore.inventory.length) { playClink(); return; }
  if (worldAfter.dialogue?.open && !worldBefore.dialogue?.open) { playClick(); return; }
}

/** Handle a click at game-space (x, y) while playing. */
function handleClick(x, y) {
  ensureAudio();
  startWaves();
  if (screen === SCREEN_TITLE) {
    screen = SCREEN_PLAY;
    announce('Playing. Light the lamp before dawn.');
    playClick();
    return;
  }
  if (screen === SCREEN_END) {
    resetWorld(world);
    screen = SCREEN_TITLE;
    announce(TEXT.title);
    playClick();
    return;
  }
  // Dialogue choices first — they sit on top of the scene.
  if (world.dialogue?.open) {
    for (const rect of choiceRects(world.dialogue)) {
      if (insideRect(x, y, rect)) {
        world.dialogue = pickChoice(world.dialogue, rect.index);
        if (!world.dialogue.open) {
          say(world, 'Bram nods and turns back to the sea.');
          world.dialogue = null;
        }
        playClick();
        return;
      }
    }
    return; // clicks elsewhere while talking do nothing — Bram has the floor.
  }
  // The inventory strip: pick an item up, or put it back down.
  for (const slot of inventorySlots(world)) {
    if (insideRect(x, y, slot)) {
      world.selected = world.selected === slot.index ? null : slot.index;
      playClick();
      return;
    }
  }
  // A hotspot: use the selected item on it, or walk to it and act.
  const hotspot = hotspotAt(world, x, y);
  if (hotspot) {
    const before = { flags: { ...world.flags }, inventory: [...world.inventory] };
    const item = world.selected !== null ? world.inventory[world.selected] : null;
    clickHotspot(world, hotspot, item);
    soundFor({ flags: before.flags, inventory: before.inventory, dialogue: world.dialogue }, world);
    if (!item) playStep();
    return;
  }
  // Anywhere else on the floor: walk there.
  const { dialogue: box, inventory: strip } = layout();
  if (y < box.y) {
    clickFloor(world, x, y);
    playStep();
  }
}

/** Update the hover state (hotspot, slot, choice) from the pointer position. */
function handleMove(x, y) {
  world.mouseX = x;
  world.mouseY = y;
  world.mouseInside = x >= 0 && y >= 0;
  world.hoverHotspot = null;
  world.hoverSlot = null;
  world.hoverChoice = null;
  if (screen !== SCREEN_PLAY) return;
  if (world.dialogue?.open) {
    for (const rect of choiceRects(world.dialogue)) {
      if (insideRect(x, y, rect)) { world.hoverChoice = rect.index; return; }
    }
    return;
  }
  for (const slot of inventorySlots(world)) {
    if (insideRect(x, y, slot)) { world.hoverSlot = slot.index; return; }
  }
  const { dialogue: box } = layout();
  if (y < box.y) world.hoverHotspot = hotspotAt(world, x, y);
}

function runShot(name) {
  const staged = stageShot(name, world);
  screen = staged.screen;
  let painted = 0;
  function paint() {
    renderer.draw(world, screen, time, staged.cursor);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, {
    onMove: (pos) => handleMove(pos.x, pos.y),
    onClick: (pos) => handleClick(pos.x, pos.y),
    onAction: (bits) => {
      if (bits & ACTION_MUTE) toggleMute();
      if (bits & ACTION_CONFIRM && screen === SCREEN_TITLE) {
        screen = SCREEN_PLAY;
        announce('Playing. Light the lamp before dawn.');
      } else if (bits & ACTION_CLOSE && world.dialogue?.open) {
        world.dialogue = null;
      }
    },
  });
  let accumulator = 0;
  let last = performance.now();

  function step() {
    const before = { flags: { ...world.flags }, inventory: [...world.inventory] };
    stepWorld(world, STEP);
    soundFor(before, world);
    if (world.wren.walking && time - lastStepSound > 0.45) {
      lastStepSound = time;
      playStep();
    }
    if (world.won || world.lost) screen = SCREEN_END;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    time += dt;
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) { accumulator = 0; break; }
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, time, null);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce(`${TEXT.title}. Press Space or click to start.`);
  requestAnimationFrame(frame);
  void input;
}

if (shot) runShot(shot);
else runGame();
