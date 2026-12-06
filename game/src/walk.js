// walk.js — Wren's walking: a straight walk to a floor point, with a bob and a
// two-frame leg swing, answering the click at once. No pathfinding maze — the
// lamp room and the cliff path are open floors, so a straight line is honest.

import { WALK_SPEED, WALK_BOB } from './config.js';

/** A fresh walker standing at (x, y), facing right. */
export function createWalker(x, y) {
  return { x, y, tx: x, ty: y, walking: false, facing: 1, bobPhase: 0, stepPhase: 0 };
}

/** Aim the walker at a point on the floor; it starts moving this very frame. */
export function walkTo(walker, x, y) {
  const dx = x - walker.x;
  const dy = y - walker.y;
  if (Math.abs(dx) < 2 && Math.abs(dy) < 2) {
    walker.walking = false;
    return;
  }
  walker.tx = x;
  walker.ty = y;
  walker.walking = true;
  if (Math.abs(dx) > 4) walker.facing = dx > 0 ? 1 : -1;
}

/**
 * Advance the walker by dt seconds. Returns true on the exact frame it arrives,
 * so the caller can fire the queued hotspot action the moment Wren gets there.
 */
export function stepWalker(walker, dt) {
  if (!walker.walking) return false;
  const dx = walker.tx - walker.x;
  const dy = walker.ty - walker.y;
  const dist = Math.hypot(dx, dy);
  const move = WALK_SPEED * dt;
  walker.bobPhase += dt * 11;
  walker.stepPhase += dt * 9;
  if (dist <= move) {
    walker.x = walker.tx;
    walker.y = walker.ty;
    walker.walking = false;
    walker.bobPhase = 0;
    return true;
  }
  walker.x += (dx / dist) * move;
  walker.y += (dy / dist) * move;
  return false;
}

/** How far the walker bobs up and down this frame (0 when standing still). */
export function walkerBob(walker) {
  return walker.walking ? Math.abs(Math.sin(walker.bobPhase)) * WALK_BOB : 0;
}

/** The walker's leg swing, -1..1, for the two-frame leg animation. */
export function walkerSwing(walker) {
  return walker.walking ? Math.sin(walker.stepPhase) : 0;
}
