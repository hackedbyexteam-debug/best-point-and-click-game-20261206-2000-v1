// cursor.js — the cursor says what answers back. Over a hotspot it becomes the
// verb for that hotspot (eye = look, hand = take/use, speech = talk, boot = walk);
// over the floor it is a boot; over empty space it is a plain pointer. A tooltip
// names the hotspot under it, so the player never has to guess what is clickable.

export const CURSOR_POINTER = 'pointer';
export const CURSOR_LOOK = 'look';
export const CURSOR_USE = 'use';
export const CURSOR_TALK = 'talk';
export const CURSOR_WALK = 'walk';

const VERB_CURSOR = { look: CURSOR_LOOK, use: CURSOR_USE, talk: CURSOR_TALK, walk: CURSOR_WALK };

/** Which cursor for a hotspot (or the floor, when hotspot is null). */
export function cursorFor(hotspot) {
  if (!hotspot) return CURSOR_WALK;
  return VERB_CURSOR[hotspot.verb] ?? CURSOR_POINTER;
}

/** Draw the custom cursor and its tooltip at (x, y) on the canvas. */
export function drawCursor(ctx, kind, x, y, label) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1b2a4a';
  ctx.fillStyle = '#f4ead2';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  switch (kind) {
    case CURSOR_LOOK: {
      // An eye: almond outline with a pupil.
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#1b2a4a';
      ctx.fill();
      break;
    }
    case CURSOR_USE: {
      // An open hand: palm with four fingers.
      ctx.beginPath();
      ctx.roundRect(-8, -4, 16, 15, 5);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.roundRect(-8 + i * 4.5, -13, 3.5, 11, 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case CURSOR_TALK: {
      // A speech bubble with three dots.
      ctx.beginPath();
      ctx.roundRect(-13, -13, 26, 18, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, 5);
      ctx.lineTo(-9, 14);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b2a4a';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.arc(i * 7, -4, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case CURSOR_WALK: {
      // A boot: sole and shaft, pointing the way.
      ctx.beginPath();
      ctx.moveTo(-9, -12);
      ctx.lineTo(3, -12);
      ctx.lineTo(3, 2);
      ctx.lineTo(11, 6);
      ctx.lineTo(11, 11);
      ctx.lineTo(-9, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      // Plain arrow pointer.
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 16);
      ctx.lineTo(4.5, 12);
      ctx.lineTo(7, 18);
      ctx.lineTo(10, 16.5);
      ctx.lineTo(7.5, 10.5);
      ctx.lineTo(13, 10.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
  if (label) drawTooltip(ctx, x, y, label);
}

/** The little name tag under the cursor. */
export function drawTooltip(ctx, x, y, label) {
  ctx.save();
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  const tx = Math.max(8, Math.min(1280 - w - 8, x + 16));
  const ty = y + 22;
  ctx.fillStyle = 'rgba(16, 24, 38, 0.92)';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(tx, ty, w, 26, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, tx + 9, ty + 14);
  ctx.restore();
}
