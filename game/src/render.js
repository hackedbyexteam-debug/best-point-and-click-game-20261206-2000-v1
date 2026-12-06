// render.js — the painting. Every scene is drawn by hand in canvas: no images,
// no assets, no network. The lamp room at dusk, the cliff and the sea, Wren and
// Bram as readable silhouettes, and the lamp's beam when it burns.

import { PALETTE, VIEW } from './config.js';
import { HOTSPOTS } from './world.js';
import { walkerBob, walkerSwing } from './walk.js';
import { cursorFor, drawCursor } from './cursor.js';
import { drawTopBar, drawDialogueBox, drawInventory, drawTitle, drawEnd } from './hud.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/**
 * The renderer: one draw call paints the scene, the HUD for the screen, and
 * the custom cursor. `stagedCursor` (from shots.js) pins the cursor for a
 * screenshot; otherwise the live pointer position is used.
 */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  return {
    draw(world, screen, time, stagedCursor) {
      drawScene(ctx, world, time);
      if (screen === SCREEN_TITLE) {
        drawTitle(ctx, time);
      } else if (screen === SCREEN_PLAY) {
        drawTopBar(ctx, world);
        drawDialogueBox(ctx, world);
        drawInventory(ctx, world);
      } else if (screen === SCREEN_END) {
        drawTopBar(ctx, world);
        drawInventory(ctx, world);
        drawEnd(ctx, world);
      }
      if (stagedCursor) {
        drawCursor(ctx, stagedCursor.kind, stagedCursor.x, stagedCursor.y, stagedCursor.label);
      } else if (world.mouseInside && screen === SCREEN_PLAY) {
        const kind = cursorFor(world.hoverHotspot);
        const label = world.hoverHotspot ? world.hoverHotspot.label : null;
        drawCursor(ctx, kind, world.mouseX, world.mouseY, label);
      }
    },
  };
}

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function radial(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** The whole scene for the world's current room, plus characters and hotspot glow. */
export function drawScene(ctx, world, time) {
  ctx.save();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.scene === 'interior') drawInterior(ctx, world, time);
  else drawCliff(ctx, world, time);
  drawHotspotGlow(ctx, world, time);
  drawCharacters(ctx, world, time);
  if (world.flags.lampLit && world.scene === 'interior') drawBeam(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 230, 160, ${world.flash * 0.35})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- interior ---

function drawInterior(ctx, world, time) {
  const lit = world.flags.lampLit;
  // Stone walls, warm at the lamp, cold at the edges.
  ctx.fillStyle = gradient(ctx, 0, 46, 0, 516, [
    [0, PALETTE.wallStone], [0.7, PALETTE.wallStoneDark], [1, '#141d2c'],
  ]);
  ctx.fillRect(0, 46, VIEW.width, 470);
  // Stone courses, faint — a wall, not graph paper.
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1;
  for (let y = 90; y < 400; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row += 1) {
    const y = 90 + row * 44;
    const offset = row % 2 === 0 ? 45 : 0;
    for (let x = offset; x < VIEW.width; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 44);
      ctx.stroke();
    }
  }
  // A framed chart of the rocks, and a shelf of oil jars — the room's memory.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(420, 96, 104, 78);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(428, 104, 88, 62);
  ctx.strokeStyle = '#5d4a2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(436, 156);
  ctx.quadraticCurveTo(460, 120, 486, 140);
  ctx.quadraticCurveTo(500, 150, 508, 132);
  ctx.stroke();
  ctx.fillStyle = '#2c2417';
  ctx.font = 'italic 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE ROCKS', 472, 128);
  ctx.fillStyle = '#e05a4e';
  ctx.beginPath();
  ctx.arc(492, 146, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(848, 150, 120, 10);
  ctx.fillStyle = '#6b7a4a';
  ctx.fillRect(862, 122, 16, 28);
  ctx.fillStyle = '#7a5a2e';
  ctx.fillRect(890, 118, 16, 32);
  ctx.fillStyle = '#4a6b7a';
  ctx.fillRect(918, 124, 16, 26);
  // Wooden floor with planks.
  ctx.fillStyle = gradient(ctx, 0, 400, 0, 516, [[0, PALETTE.floorWood], [1, PALETTE.floorWoodDark]]);
  ctx.fillRect(0, 400, VIEW.width, 116);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let y = 412; y < 516; y += 17) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = 60; x < VIEW.width; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x + 24, 516);
    ctx.stroke();
  }
  // A worn rug under the lamp.
  ctx.fillStyle = '#5d2f2a';
  ctx.beginPath();
  ctx.ellipse(640, 478, 190, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 478, 168, 20, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawStormWindow(ctx, world, time);
  drawDeskAndLogbook(ctx, world);
  drawDrawerCabinet(ctx, world);
  drawStairs(ctx);
  drawLamp(ctx, world, time);

  // Warm lamplight washing the room once the lamp burns.
  if (lit) {
    ctx.fillStyle = radial(ctx, 640, 200, 30, 420, [
      [0, 'rgba(255, 214, 130, 0.28)'], [1, 'rgba(255, 214, 130, 0)'],
    ]);
    ctx.fillRect(0, 46, VIEW.width, 470);
  }
}

function drawStormWindow(ctx, world, time) {
  const x = 1050, y = 96, w = 140, h = 165;
  const lit = world.flags.lampLit;
  // Frame.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  // The storm sea outside.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = gradient(ctx, 0, y, 0, y + h, [
    [0, lit ? '#e8a35c' : '#2c3f5e'], [0.55, lit ? '#c97e4a' : '#1d2f45'], [1, PALETTE.seaDeep],
  ]);
  ctx.fillRect(x, y, w, h);
  // Waves.
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = y + 96 + i * 18;
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 8) {
      const yy = wy + Math.sin((px + time * 40 + i * 30) * 0.06) * 3;
      if (px === x) ctx.moveTo(px, yy);
      else ctx.lineTo(px, yy);
    }
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const rx = x + ((i * 37 + Math.floor(time * 60) * 2) % 140);
    const ry = y + ((i * 53) % 165);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 14);
    ctx.stroke();
  }
  // The ship's answering light once the lamp burns.
  if (lit) {
    const blink = Math.sin(time * 3) > 0;
    if (blink) {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(x + 96, y + 58, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 233, 168, 0.4)';
      ctx.beginPath();
      ctx.arc(x + 96, y + 58, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#0e1622';
    ctx.fillRect(x + 84, y + 66, 26, 8);
  }
  ctx.restore();
  // Mullions.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function drawDeskAndLogbook(ctx, world) {
  // Desk.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(120, 428, 170, 14);
  ctx.fillRect(132, 442, 12, 58);
  ctx.fillRect(266, 442, 12, 58);
  // The open logbook, its pages catching the light.
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(205, 424);
  ctx.rotate(-0.06);
  ctx.beginPath();
  ctx.moveTo(-38, -10);
  ctx.quadraticCurveTo(0, -16, 38, -10);
  ctx.lineTo(38, 8);
  ctx.quadraticCurveTo(0, 2, -38, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(0, 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(44, 36, 23, 0.7)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-32, -5 + i * 5);
    ctx.lineTo(-6, -5 + i * 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -5 + i * 5);
    ctx.lineTo(32, -5 + i * 5);
    ctx.stroke();
  }
  ctx.restore();
  // A candle beside it.
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(268, 402, 8, 24);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.ellipse(272, 396, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDrawerCabinet(ctx, world) {
  const open = world.flags.drawerOpen;
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(1000, 380, 130, 122);
  ctx.strokeStyle = '#2c1f12';
  ctx.lineWidth = 2;
  ctx.strokeRect(1000, 380, 130, 122);
  // Drawers.
  for (let i = 0; i < 3; i += 1) {
    const dy = 388 + i * 38;
    ctx.fillStyle = '#5a3d26';
    ctx.fillRect(1008, dy, 114, 30);
    ctx.strokeStyle = '#2c1f12';
    ctx.strokeRect(1008, dy, 114, 30);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1065, dy + 15, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The top drawer, open, with the cloth inside.
  if (open) {
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(1008, 356, 114, 30);
    ctx.strokeStyle = '#2c1f12';
    ctx.strokeRect(1008, 356, 114, 30);
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(1022, 362);
    ctx.quadraticCurveTo(1040, 352, 1060, 360);
    ctx.quadraticCurveTo(1078, 368, 1108, 360);
    ctx.lineTo(1108, 384);
    ctx.lineTo(1022, 384);
    ctx.closePath();
    ctx.fill();
  } else {
    // A keyhole, waiting for the brass key.
    ctx.fillStyle = '#1b2a4a';
    ctx.beginPath();
    ctx.arc(1065, 400, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1063, 402, 4, 6);
  }
}

function drawStairs(ctx) {
  // Stone steps winding down at the room's left edge.
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.moveTo(20, 516);
  ctx.lineTo(150, 516);
  ctx.lineTo(150, 470);
  ctx.lineTo(20, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3a28';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(24 + i * 30, 474 + i * 10, 28, 10);
  }
  // An iron rail.
  ctx.strokeStyle = '#1e2b3e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, 440);
  ctx.lineTo(140, 470);
  ctx.stroke();
}

function drawLamp(ctx, world, time) {
  const lit = world.flags.lampLit;
  const cx = 640, cy = 195;
  // Chains from the ceiling.
  ctx.strokeStyle = '#2c1f12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 46);
  ctx.lineTo(cx - 34, cy - 58);
  ctx.moveTo(cx + 52, 46);
  ctx.lineTo(cx + 34, cy - 58);
  ctx.stroke();
  // Glow behind the glass when lit.
  if (lit) {
    ctx.fillStyle = radial(ctx, cx, cy, 10, 260, [
      [0, 'rgba(255, 214, 130, 0.75)'], [1, 'rgba(255, 214, 130, 0)'],
    ]);
    ctx.beginPath();
    ctx.arc(cx, cy, 260, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.flags.oilInLamp) {
    ctx.fillStyle = radial(ctx, cx, cy, 10, 120, [
      [0, 'rgba(255, 214, 130, 0.18)'], [1, 'rgba(255, 214, 130, 0)'],
    ]);
    ctx.beginPath();
    ctx.arc(cx, cy, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass dome and base.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 62, cy - 52);
  ctx.quadraticCurveTo(cx, cy - 96, cx + 62, cy - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 62, 66, 12, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(cx - 66, cy + 52, 132, 10);
  // Glass panels: dark and cold, or burning gold.
  const glass = lit ? '#ffdf8a' : world.flags.oilInLamp ? '#7a6a45' : '#3d4a5c';
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 52, cy - 48);
  ctx.lineTo(cx + 52, cy - 48);
  ctx.lineTo(cx + 44, cy + 52);
  ctx.lineTo(cx - 44, cy + 52);
  ctx.closePath();
  ctx.fill();
  // Brass ribs over the glass.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 26, cy - 52);
    ctx.lineTo(cx + i * 20, cy + 54);
    ctx.stroke();
  }
  // The flame, alive when lit.
  if (lit) {
    const flick = Math.sin(time * 9) * 3;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8 + flick * 0.3, 12, 26 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, 7, 14 + flick * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small finial on top.
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(cx, cy - 88, 6, 0, Math.PI * 2);
  ctx.fill();
}

// ------------------------------------------------------------------- cliff ---

function drawCliff(ctx, world, time) {
  const lit = world.flags.lampLit;
  // Dawn breaks in the sky once the lamp burns.
  const skyTop = lit ? '#e8a35c' : PALETTE.duskSkyTop;
  const skyMid = lit ? '#c97e4a' : PALETTE.duskSkyMid;
  ctx.fillStyle = gradient(ctx, 0, 46, 0, 380, [[0, skyTop], [0.6, skyMid], [1, PALETTE.duskSkyLow]]);
  ctx.fillRect(0, 46, VIEW.width, 334);
  // Stars, fading as dawn comes.
  if (!lit) {
    ctx.fillStyle = 'rgba(244, 234, 210, 0.9)';
    for (let i = 0; i < 60; i += 1) {
      const sx = (i * 197) % 1280;
      const sy = 50 + ((i * 89) % 160);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.5 + i));
      ctx.globalAlpha = tw;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // The moon, low and pale.
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.arc(180, 120, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 234, 210, 0.25)';
  ctx.beginPath();
  ctx.arc(180, 120, 38, 0, Math.PI * 2);
  ctx.fill();
  // Clouds, high and thin, clear of the gull's post.
  ctx.fillStyle = 'rgba(20, 29, 44, 0.45)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 6) % 1400) - 60;
    ctx.beginPath();
    ctx.ellipse(cx, 66 + i * 14, 80, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The sea.
  ctx.fillStyle = gradient(ctx, 0, 300, 0, 430, [[0, PALETTE.seaLight], [1, PALETTE.seaDeep]]);
  ctx.fillRect(0, 300, VIEW.width, 130);
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const wy = 316 + i * 20;
    ctx.beginPath();
    for (let px = 0; px <= 1280; px += 10) {
      const yy = wy + Math.sin((px + time * 50 + i * 40) * 0.03) * 3;
      if (px === 0) ctx.moveTo(px, yy);
      else ctx.lineTo(px, yy);
    }
    ctx.stroke();
  }
  // The merchant ship far out, clear of the shed, answering with its lights when lit.
  ctx.fillStyle = '#0e1622';
  ctx.fillRect(800, 330, 90, 14);
  ctx.fillRect(832, 306, 10, 26);
  ctx.fillRect(852, 316, 6, 16);
  if (lit && Math.sin(time * 3) > 0) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(837, 300, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.4)';
    ctx.beginPath();
    ctx.arc(837, 300, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // The lighthouse tower at the left edge.
  ctx.fillStyle = '#8a7a68';
  ctx.beginPath();
  ctx.moveTo(20, 516);
  ctx.lineTo(58, 120);
  ctx.lineTo(118, 120);
  ctx.lineTo(156, 516);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5d4e';
  for (let y = 160; y < 500; y += 46) {
    ctx.fillRect(52, y, 66, 8);
  }
  // The lamp room at the tower's top, glowing when lit.
  ctx.fillStyle = lit ? '#ffdf8a' : '#3d4a5c';
  ctx.fillRect(56, 84, 64, 36);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(50, 84);
  ctx.lineTo(88, 58);
  ctx.lineTo(126, 84);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 214, 130, 0.5)';
    ctx.beginPath();
    ctx.arc(88, 102, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rocky cliff and path.
  ctx.fillStyle = gradient(ctx, 0, 400, 0, 516, [[0, '#4a4038'], [1, '#2c2620']]);
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(320, 400, 640, 428);
  ctx.quadraticCurveTo(960, 452, 1280, 420);
  ctx.lineTo(1280, 516);
  ctx.lineTo(0, 516);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d5245';
  ctx.beginPath();
  ctx.ellipse(200, 500, 90, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1150, 505, 80, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  drawShed(ctx, world);
  drawRope(ctx, world);
  drawGull(ctx, world, time);
  // The lamp beam sweeping the sea once it burns.
  if (lit) drawBeamOverSea(ctx, world);
}

function drawShed(ctx, world) {
  const open = world.flags.shedOpen;
  // Tarred walls and a shingled roof.
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(920, 330, 180, 130);
  ctx.fillStyle = '#2c2115';
  ctx.beginPath();
  ctx.moveTo(905, 330);
  ctx.lineTo(1010, 282);
  ctx.lineTo(1115, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(920 + i * 18, 292 + i * 8);
    ctx.lineTo(920 + i * 18, 330);
    ctx.stroke();
  }
  if (open) {
    // Open door: dark inside, the oil can on its shelf.
    ctx.fillStyle = '#120d08';
    ctx.fillRect(960, 360, 100, 100);
    ctx.fillStyle = '#5a3d26';
    ctx.fillRect(968, 396, 84, 8);
    if (!world.flags.hasOil) drawOilCan(ctx, 1010, 384, 1);
    ctx.fillStyle = '#4a3423';
    ctx.fillRect(1060, 360, 26, 100);
    ctx.strokeStyle = '#1b2a4a';
    ctx.strokeRect(1060, 360, 26, 100);
  } else {
    ctx.fillStyle = '#4a3423';
    ctx.fillRect(960, 360, 100, 100);
    ctx.strokeStyle = '#1b2a4a';
    ctx.lineWidth = 2;
    ctx.strokeRect(960, 360, 100, 100);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1046, 410, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7a5a2e';
  ctx.beginPath();
  ctx.roundRect(-14, -10, 28, 22, 3);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(18, -18);
  ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  ctx.font = '700 8px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 5);
  ctx.restore();
}

function drawRope(ctx, world) {
  // A coil of mooring rope by a post, with the rowboat below the cliff.
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(330, 486 + i * 3, 34 - i * 4, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(296, 430, 10, 60);
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(301, 430);
  ctx.quadraticCurveTo(330, 470, 352, 500);
  ctx.stroke();
  ctx.fillStyle = '#5d3a22';
  ctx.beginPath();
  ctx.ellipse(420, 505, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGull(ctx, world, time) {
  const x = 620, y = 150;
  // A post the gull stands on.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x - 4, y + 18, 8, 46);
  // The gull itself: white body, grey wings, orange beak.
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(time * 2) * 2;
  ctx.translate(0, bob);
  ctx.fillStyle = '#f4f2ea';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 11, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(13, -10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8b4a8';
  ctx.beginPath();
  ctx.ellipse(-6, -6, 14, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07b2e';
  ctx.beginPath();
  ctx.moveTo(19, -11);
  ctx.lineTo(28, -8);
  ctx.lineTo(19, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1b2a4a';
  ctx.beginPath();
  ctx.arc(15, -12, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------- characters ---

/** Wren and Bram, drawn in front of the scene (Bram first, so Wren can pass him). */
export function drawCharacters(ctx, world, time) {
  if (world.scene === 'interior') {
    drawBram(ctx, 330, 470, time);
    drawWren(ctx, world.wren, time);
  } else {
    drawWren(ctx, world.wren, time);
  }
}

function drawWren(ctx, walker, time) {
  const bob = walkerBob(walker);
  const swing = walkerSwing(walker);
  const x = walker.x;
  const y = walker.y - bob;
  const f = walker.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, swinging as she walks.
  ctx.strokeStyle = '#2c2417';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + swing * 7, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - swing * 7, -2);
  ctx.stroke();
  // Teal coat.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -78);
  ctx.quadraticCurveTo(0, -84, 14, -78);
  ctx.lineTo(18, -32);
  ctx.lineTo(-18, -32);
  ctx.closePath();
  ctx.fill();
  // Brass buttons.
  ctx.fillStyle = PALETTE.brassLight;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -68 + i * 11, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Red scarf, fluttering.
  ctx.fillStyle = PALETTE.wrenScarf;
  ctx.fillRect(-10, -80, 20, 7);
  ctx.beginPath();
  ctx.moveTo(-8, -74);
  ctx.quadraticCurveTo(-22 + Math.sin(time * 5) * 3, -66, -26, -58);
  ctx.lineTo(-18, -58);
  ctx.quadraticCurveTo(-12, -66, -6, -74);
  ctx.closePath();
  ctx.fill();
  // Head and dark hair.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -92, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1f16';
  ctx.beginPath();
  ctx.arc(0, -94, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-11, -96, 5, 14);
  // A lantern in her hand when she walks at night.
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -52);
  ctx.lineTo(20, -44);
  ctx.stroke();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(22, -40, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long navy coat.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(-17, -96);
  ctx.quadraticCurveTo(0, -102, 17, -96);
  ctx.lineTo(21, -6);
  ctx.lineTo(-21, -6);
  ctx.closePath();
  ctx.fill();
  // A brass-buttoned front and a belt.
  ctx.fillStyle = PALETTE.brassLight;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -84 + i * 12, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1e2b3e';
  ctx.fillRect(-21, -46, 42, 6);
  // Grey beard.
  ctx.fillStyle = PALETTE.bramBeard;
  ctx.beginPath();
  ctx.moveTo(-9, -104);
  ctx.quadraticCurveTo(0, -78, 9, -104);
  ctx.quadraticCurveTo(4, -88, 0, -86);
  ctx.quadraticCurveTo(-4, -88, -9, -104);
  ctx.closePath();
  ctx.fill();
  // Face, cap and a thoughtful eye.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -108, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3e6b';
  ctx.beginPath();
  ctx.arc(0, -112, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -114, 24, 4);
  ctx.fillStyle = '#1b2a4a';
  ctx.beginPath();
  ctx.arc(4, -108, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // His pipe, with a curl of smoke.
  ctx.strokeStyle = '#5d3a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -98);
  ctx.lineTo(18, -94);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220, 220, 210, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(20, -96);
  ctx.quadraticCurveTo(24 + Math.sin(time * 2) * 3, -108, 20, -118);
  ctx.stroke();
  // A lantern at his feet, warm and low.
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(24, -22, 10, 16);
  ctx.fillStyle = '#ffcf6e';
  ctx.fillRect(26, -19, 6, 10);
  ctx.restore();
}

// -------------------------------------------------------------- hotspots ---

/** Pulsing gold rings and name tags over every hotspot, so the scene reads as playable. */
function drawHotspotGlow(ctx, world, time) {
  const pulse = 0.55 + 0.45 * Math.sin(time * 2.6);
  for (const h of HOTSPOTS[world.scene]) {
    const hovered = world.hoverHotspot?.id === h.id;
    const alpha = hovered ? 0.95 : 0.35 + 0.3 * pulse;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 215, 120, ${alpha})`;
    ctx.lineWidth = hovered ? 3.5 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (hovered ? 1.02 : 0.96), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small gold dot at the hotspot's centre.
    ctx.fillStyle = `rgba(255, 215, 120, ${0.5 + 0.4 * pulse})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
    ctx.fill();
    // The name tag ABOVE the hotspot, so it never collides with the HUD below.
    ctx.font = '600 13px Georgia, serif';
    const w = ctx.measureText(h.label).width + 16;
    const tx = Math.max(8, Math.min(VIEW.width - w - 8, h.x - w / 2));
    const ty = h.y - h.r - 28;
    ctx.fillStyle = 'rgba(16, 24, 38, 0.85)';
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tx, ty, w, 22, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, tx + 8, ty + 12);
    ctx.restore();
  }
}

// -------------------------------------------------------------- the beam ---

/** The lamp's beam sweeping across the lamp room. */
function drawBeam(ctx, world) {
  const cx = 640, cy = 195;
  const angle = world.beamAngle;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, 560, 0);
  g.addColorStop(0, 'rgba(255, 226, 150, 0.5)');
  g.addColorStop(1, 'rgba(255, 226, 150, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(560, -90);
  ctx.lineTo(560, 90);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The beam sweeping the sea on the cliff scene. */
function drawBeamOverSea(ctx, world) {
  const cx = 88, cy = 102;
  const angle = -0.35 + Math.sin(world.beamAngle) * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, 700, 0);
  g.addColorStop(0, 'rgba(255, 226, 150, 0.55)');
  g.addColorStop(1, 'rgba(255, 226, 150, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(700, -70);
  ctx.lineTo(700, 70);
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
