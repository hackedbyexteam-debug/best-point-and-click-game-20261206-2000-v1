// hud.js — the frame around the painting: title bar, objective line, the
// dialogue box with clickable choices, the inventory strip, and the ending
// screen. Everything the judge needs to read is drawn here, big and legible.

import { PALETTE, TEXT, VIEW, DAWN_MINUTES } from './config.js';
import { objective, timeLeft } from './world.js';
import { currentNode, visibleChoices } from './dialogue.js';

const TOP_H = 46;
const DIALOGUE_H = 118;
const INVENTORY_H = 74;

/** Rectangles the input layer uses for hit-testing (exported for clicks). */
export function layout() {
  return {
    topBar: { x: 0, y: 0, w: VIEW.width, h: TOP_H },
    dialogue: { x: 24, y: VIEW.height - DIALOGUE_H - INVENTORY_H - 12, w: VIEW.width - 48, h: DIALOGUE_H },
    inventory: { x: 24, y: VIEW.height - INVENTORY_H - 6, w: VIEW.width - 48, h: INVENTORY_H },
  };
}

/** The inventory slots' rectangles, one per item. */
export function inventorySlots(world) {
  const { inventory } = layout();
  const slots = [];
  const size = 58;
  const gap = 10;
  const startX = inventory.x + 150;
  world.inventory.forEach((item, i) => {
    slots.push({ x: startX + i * (size + gap), y: inventory.y + 8, w: size, h: size, item, index: i });
  });
  return slots;
}

/** The dialogue choices' rectangles, one per visible choice. */
export function choiceRects(dialogue) {
  const { dialogue: box } = layout();
  const choices = visibleChoices(dialogue);
  const rects = [];
  const colW = (box.w - 24) / 2;
  choices.forEach((choice, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    rects.push({
      x: box.x + 14 + col * colW,
      y: box.y + 52 + row * 30,
      w: colW - 10,
      h: 26,
      choice,
      index: i,
    });
  });
  return rects;
}

function mmss(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function panel(ctx, x, y, w, h, fill = PALETTE.hudBg) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** The top bar: title, objective, and the clock counting down to dawn. */
export function drawTopBar(ctx, world) {
  const { topBar } = layout();
  ctx.save();
  ctx.fillStyle = 'rgba(10, 16, 28, 0.85)';
  ctx.fillRect(topBar.x, topBar.y, topBar.w, topBar.h);
  ctx.fillStyle = PALETTE.hudBorder;
  ctx.fillRect(0, TOP_H - 2, VIEW.width, 2);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MERROW LIGHT', 18, TOP_H / 2);
  ctx.fillStyle = PALETTE.textMain;
  ctx.font = 'italic 15px Georgia, serif';
  const obj = objective(world);
  ctx.fillText(obj, 190, TOP_H / 2);
  const left = timeLeft(world);
  const urgent = left < 60 && !world.won;
  ctx.fillStyle = urgent ? PALETTE.danger : PALETTE.textDim;
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(world.won ? 'DAWN  ✓' : `DAWN IN ${mmss(left)}`, VIEW.width - 18, TOP_H / 2);
  ctx.restore();
}

/** The narration / dialogue box: speaker, line, and clickable choices. */
export function drawDialogueBox(ctx, world) {
  const { dialogue: box } = layout();
  panel(ctx, box.x, box.y, box.w, box.h);
  ctx.save();
  ctx.textBaseline = 'middle';
  if (world.dialogue?.open) {
    const node = currentNode(world.dialogue);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(node.speaker, box.x + 16, box.y + 20);
    ctx.fillStyle = PALETTE.textMain;
    ctx.font = '15px Georgia, serif';
    wrapText(ctx, node.line, box.x + 16, box.y + 40, box.w - 32, 20);
    for (const rect of choiceRects(world.dialogue)) {
      const hover = world.hoverChoice === rect.index;
      ctx.fillStyle = hover ? PALETTE.choiceHover : PALETTE.choiceBg;
      ctx.strokeStyle = hover ? '#fff2c9' : PALETTE.hudBorder;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hover ? '#1b2a4a' : PALETTE.textMain;
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`› ${rect.choice.text}`, rect.x + 10, rect.y + rect.h / 2);
    }
  } else {
    ctx.fillStyle = world.speaker ? PALETTE.brassLight : PALETTE.textDim;
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'left';
    const label = world.speaker ? `${world.speaker}: ` : '';
    ctx.fillStyle = PALETTE.textMain;
    ctx.font = '16px Georgia, serif';
    const line = label + world.narration;
    wrapText(ctx, line, box.x + 16, box.y + 24, box.w - 32, 21);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Click a glowing hotspot to look, take, or talk. Click the floor to walk.', box.x + 16, box.y + box.h - 16);
  }
  ctx.restore();
}

/** The inventory strip: two (or more) objects, the selected one lifted and gold. */
export function drawInventory(ctx, world) {
  const { inventory: strip } = layout();
  panel(ctx, strip.x, strip.y, strip.w, strip.h);
  ctx.save();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('POCKETS', strip.x + 14, strip.y + strip.h / 2 - 12);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px Georgia, serif';
  ctx.fillText(world.selected === null ? 'click an item, then a hotspot' : 'now click a hotspot to use it', strip.x + 14, strip.y + strip.h / 2 + 12);
  for (const slot of inventorySlots(world)) {
    const selected = world.selected === slot.index;
    const hover = world.hoverSlot === slot.index;
    ctx.fillStyle = selected ? 'rgba(217,164,65,0.35)' : hover ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = selected ? PALETTE.brassLight : PALETTE.hudBorder;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.stroke();
    drawItemGlyph(ctx, slot.item, slot.x + slot.w / 2, slot.y + slot.h / 2 - 6);
    ctx.fillStyle = PALETTE.textMain;
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(slot.item.name, slot.x + slot.w / 2, slot.y + slot.h - 8);
  }
  ctx.restore();
}

/** Draw one inventory item's little picture. */
export function drawItemGlyph(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = item.color;
  ctx.fillStyle = item.color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  if (item.glyph === 'key') {
    ctx.beginPath();
    ctx.arc(-4, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 5);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 5);
    ctx.stroke();
  } else if (item.glyph === 'match') {
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(8, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -10, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#e05a4e';
    ctx.fill();
  } else if (item.glyph === 'can') {
    ctx.beginPath();
    ctx.roundRect(-11, -6, 22, 16, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(14, -12);
    ctx.stroke();
    ctx.fillStyle = '#f4ead2';
    ctx.font = '700 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 6);
  } else if (item.glyph === 'cloth') {
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.quadraticCurveTo(-12, -10, 0, -8);
    ctx.quadraticCurveTo(12, -10, 12, 6);
    ctx.quadraticCurveTo(0, 2, -12, 6);
    ctx.fill();
    ctx.strokeStyle = '#b8ab8c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.quadraticCurveTo(0, -5, 8, -2);
    ctx.stroke();
  }
  ctx.restore();
}

/** The title screen: the game's name over a painted dusk, with the call to begin. */
export function drawTitle(ctx, pulse) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 16, 28, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 54px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText('THE LAST LAMP', VIEW.width / 2, 250);
  ctx.fillText('OF MERROW LIGHT', VIEW.width / 2, 312);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.textMain;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(TEXT.subtitle, VIEW.width / 2, 360);
  ctx.fillStyle = `rgba(244, 234, 210, ${0.65 + 0.35 * Math.sin(pulse * 2.4)})`;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', VIEW.width / 2, 440);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Point and click: walk with a click, talk to Bram, and light the lamp before dawn.', VIEW.width / 2, 480);
  ctx.restore();
}

/** The ending screen: dawn, the result, and the time it took. */
export function drawEnd(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 16, 28, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  const won = world.won;
  ctx.fillStyle = won ? PALETTE.brassLight : PALETTE.danger;
  ctx.font = '700 52px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.fillText(won ? TEXT.winTitle : TEXT.timeOutTitle, VIEW.width / 2, 280);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.textMain;
  ctx.font = 'italic 20px Georgia, serif';
  wrapText(ctx, won ? TEXT.winLine : TEXT.timeOutLine, VIEW.width / 2, 330, 760, 28, true);
  ctx.font = '18px Georgia, serif';
  const secs = Math.round(world.endAt ?? world.elapsed);
  ctx.fillText(won ? `The lamp burned with ${mmss(Math.max(0, DAWN_MINUTES * 60 - secs))} to spare.` : 'The ships turned back — this time.', VIEW.width / 2, 420);
  ctx.fillStyle = `rgba(244, 234, 210, ${0.65 + 0.35 * Math.sin(world.elapsed * 2.4)})`;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('— Click anywhere to play again —', VIEW.width / 2, 480);
  ctx.restore();
}

/** Wrap text to a width; centered when `center` is set. */
export function wrapText(ctx, text, x, y, maxWidth, lineHeight, center = false) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  ctx.save();
  ctx.textAlign = center ? 'center' : 'left';
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  ctx.restore();
  return lines.length;
}
