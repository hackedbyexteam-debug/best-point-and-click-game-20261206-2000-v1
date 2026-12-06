// inventory.js — the player's pockets and the rules for using one thing on another.
// Items are plain objects { id, name, kind, color, glyph }; the strip shows them in order.

export const ITEM_KEY = { id: 'key', name: 'Brass Key', kind: 'key', color: '#d9a441', glyph: 'key' };
export const ITEM_MATCHES = { id: 'matches', name: 'Matches', kind: 'matches', color: '#c0392b', glyph: 'match' };
export const ITEM_OIL = { id: 'oil', name: 'Oil Can', kind: 'oil', color: '#7a5a2e', glyph: 'can' };
export const ITEM_CLOTH = { id: 'cloth', name: 'Lens Cloth', kind: 'cloth', color: '#e8e2d2', glyph: 'cloth' };

/** Wren starts with exactly two objects — the brass key and the matches. */
export function startingInventory() {
  return [ITEM_KEY, ITEM_MATCHES];
}

export function hasItem(inventory, id) {
  return inventory.some((item) => item.id === id);
}

export function addItem(inventory, item) {
  if (hasItem(inventory, item.id)) return inventory;
  return [...inventory, item];
}

export function removeItem(inventory, id) {
  return inventory.filter((item) => item.id !== id);
}

/**
 * Use `item` on hotspot `hotspotId`, given the world flags.
 * Returns { ok, message, effects } — effects is a patch of flags to apply plus
 * optional inventory changes { add, remove }. A failed use still answers at once
 * with a reason, so the player is never left guessing.
 */
export function useItemOn(item, hotspotId, flags) {
  const fail = (message) => ({ ok: false, message, effects: {} });
  if (!item) return fail('Nothing selected.');
  switch (hotspotId) {
    case 'drawer':
      if (item.id !== 'key') return fail(item.id === 'matches' ? 'The drawer will not light. It needs a key.' : 'The drawer is locked — the brass key should fit.');
      if (flags.drawerOpen) return fail('The drawer is already open.');
      return { ok: true, message: 'The brass key turns. The drawer sighs open — a lens cloth lies inside.', effects: { drawerOpen: true, hasCloth: true }, add: ITEM_CLOTH };
    case 'lamp':
      if (item.id === 'oil') {
        if (flags.oilInLamp) return fail('The lamp already has its oil.');
        return { ok: true, message: 'You pour the whale oil in. The lamp drinks it gladly.', effects: { oilInLamp: true }, remove: 'oil' };
      }
      if (item.id === 'cloth') {
        if (!flags.oilInLamp) return fail('Wipe it later — first the lamp needs its oil.');
        if (flags.lensClean) return fail('The lens already shines like a held moon.');
        return { ok: true, message: 'You wipe the lens in slow circles until your own face looks back at you.', effects: { lensClean: true } };
      }
      if (item.id === 'matches') {
        if (!flags.oilInLamp) return fail('The lamp is dry as a bone. Oil first.');
        if (!flags.lensClean) return fail('The lens is filmed with salt — the flame would only smoke.');
        if (flags.lampLit) return fail('The lamp already burns.');
        return { ok: true, message: 'The lamp ROARS awake! Its beam sweeps the black sea.', effects: { lampLit: true } };
      }
      return fail('That does nothing to the lamp.');
    case 'logbook':
      return fail('The logbook is for reading, not for using things on.');
    case 'window':
      return fail('The storm glass is for looking through, not for using things on.');
    case 'shed':
      if (item.id === 'key') return fail('The shed is never locked — the sea air would seize the lock. Just open it.');
      return fail('That does nothing to the shed.');
    default:
      return fail('That does nothing here.');
  }
}
