// dialogue.js — Bram's dialogue tree. Bram REMEMBERS what the player has done:
// what he says (and what he offers) changes with the world's flags, so the same
// conversation is never the same twice. Nodes are plain data; the tree is pure logic.

/**
 * A dialogue node: { speaker, line, choices: [{ text, say, next, when, effect }] }
 * - `when` is a predicate on the world flags; a choice only shows when it passes.
 * - `effect` runs when the choice is picked (it may set a flag).
 * - `next` is the id of the node to open after the choice, or null to close.
 */
export const BRAM_NODES = {
  start: {
    speaker: 'Bram',
    line: 'The lamp has been dark three nights, Wren. The ships do not wait.',
    choices: [
      { text: 'What does the lamp need?', next: 'needs', when: () => true },
      { text: 'Where is the oil?', next: 'oil', when: (f) => !f.hasOil && !f.oilInLamp },
      { text: 'I found the oil can.', next: 'oilFound', when: (f) => f.hasOil && !f.oilInLamp },
      { text: 'I opened the drawer.', next: 'drawer', when: (f) => f.drawerOpen && !f.hasCloth },
      { text: 'The lens is clean.', next: 'lens', when: (f) => f.lensClean && !f.lampLit },
      { text: 'The lamp burns, Bram!', next: 'lit', when: (f) => f.lampLit },
      { text: 'I must go — the lamp waits.', next: null, when: () => true },
    ],
  },
  needs: {
    speaker: 'Bram',
    line: 'Whale oil for its belly, and a lens wiped clean. The logbook says it plain — if you would rather read than ask an old man.',
    choices: [
      { text: 'Where is the oil?', next: 'oil', when: (f) => !f.hasOil && !f.oilInLamp },
      { text: 'Where is the cloth?', next: 'cloth', when: (f) => !f.hasCloth },
      { text: 'I will get it done.', next: null, when: () => true },
    ],
  },
  oil: {
    speaker: 'Bram',
    line: 'In the cliff shed, down the stone steps. The can is heavy — mind your footing on the wet rock. The gull will watch you. It always does.',
    choices: [
      { text: 'And the cloth for the lens?', next: 'cloth', when: (f) => !f.hasCloth },
      { text: 'To the shed, then.', next: null, when: () => true },
    ],
  },
  cloth: {
    speaker: 'Bram',
    line: 'Folded in the locked drawer by the desk. Your brass key opens it — it has opened that drawer forty years, and it has not forgotten how.',
    choices: [
      { text: 'What does the lamp need?', next: 'needs', when: () => true },
      { text: 'I will get it done.', next: null, when: () => true },
    ],
  },
  oilFound: {
    speaker: 'Bram',
    line: 'Ha! You smell of whale oil already. Pour it in slow — then wipe the lens before you strike a match, or you will only make smoke.',
    choices: [
      { text: 'The lens — where is the cloth?', next: 'cloth', when: (f) => !f.hasCloth },
      { text: 'On it, Bram.', next: null, when: () => true },
    ],
  },
  drawer: {
    speaker: 'Bram',
    line: 'You opened it, then. Good — that drawer kept my cloth safe since before you were born. Wipe the lens in circles, like a moon.',
    choices: [
      { text: 'Where is the oil?', next: 'oil', when: (f) => !f.hasOil && !f.oilInLamp },
      { text: 'I will get it done.', next: null, when: () => true },
    ],
  },
  lens: {
    speaker: 'Bram',
    line: 'Clean as a held moon — I can see my own old face in it from here. Strike your match, Wren. Light her up.',
    choices: [
      { text: 'Lighting it now.', next: null, when: () => true },
    ],
  },
  lit: {
    speaker: 'Bram',
    line: 'Look at her burn! Forty years I kept this light, and tonight you kept it. The ships answer — see their lights blink twice. Well done, keeper.',
    choices: [
      { text: 'We did it, Bram.', next: null, when: () => true },
    ],
  },
};

/** Open Bram's dialogue at its root node. */
export function openBramDialogue(flags) {
  return { open: true, nodeId: 'start', flags };
}

/** The node the dialogue is showing right now. */
export function currentNode(dialogue) {
  return BRAM_NODES[dialogue.nodeId] ?? BRAM_NODES.start;
}

/** The choices visible right now (filtered by what the player has done). */
export function visibleChoices(dialogue) {
  const node = currentNode(dialogue);
  return node.choices.filter((c) => !c.when || c.when(dialogue.flags));
}

/**
 * Pick a visible choice by index. Returns the next dialogue state:
 * { open, nodeId } — open false when the conversation ends.
 */
export function pickChoice(dialogue, index) {
  const choices = visibleChoices(dialogue);
  const choice = choices[index];
  if (!choice) return dialogue;
  if (choice.effect) choice.effect(dialogue.flags);
  if (choice.next === null) return { open: false, nodeId: dialogue.nodeId, flags: dialogue.flags };
  return { open: true, nodeId: choice.next, flags: dialogue.flags };
}
