// input.js — mouse and keyboard, translated into canvas coordinates. One job:
// turn raw pointer events into game-space positions and action flags, and tell
// the game which UI element (if any) the pointer is over.

export const ACTION_CONFIRM = 1;
export const ACTION_CLOSE = 2;
export const ACTION_MUTE = 4;

function toGame(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/**
 * Attach input to the canvas. `handlers` is { onMove(pos), onClick(pos), onAction(bits) }.
 * Returns { destroy, mouse: { x, y, inside } } — the live pointer position.
 */
export function createInput(canvas, handlers) {
  const mouse = { x: -100, y: -100, inside: false };
  const actions = { bits: 0 };

  function onMove(event) {
    const pos = toGame(canvas, event);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.inside = true;
    handlers.onMove?.(pos);
  }

  function onLeave() {
    mouse.inside = false;
    mouse.x = -100;
    mouse.y = -100;
    handlers.onMove?.({ x: -100, y: -100 });
  }

  function onClick(event) {
    const pos = toGame(canvas, event);
    mouse.x = pos.x;
    mouse.y = pos.y;
    handlers.onClick?.(pos);
  }

  function onKey(event) {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      actions.bits |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'Escape') {
      actions.bits |= ACTION_CLOSE;
    } else if (event.code === 'KeyM') {
      actions.bits |= ACTION_MUTE;
    }
    handlers.onAction?.(actions.bits);
    actions.bits = 0;
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', onLeave);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);

  return {
    mouse,
    takeActions() {
      const bits = actions.bits;
      actions.bits = 0;
      return bits;
    },
    destroy() {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
    },
  };
}

/** True when (x, y) lies inside rect { x, y, w, h }. */
export function insideRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
