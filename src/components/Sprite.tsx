import React from 'react';

export const COLORS: Record<string, string> = {
  w: '#ffffff', // white
  c: '#00ffff', // cyan (magic)
  r: '#ff0000', // red
  o: '#ffa500', // orange
  y: '#ffff00', // yellow
  g: '#00ff00', // green
  d: '#4a4a4a', // dark gray
  l: '#aaaaaa', // light gray
  p: '#9b59b6', // purple
  b: '#3498db', // blue
  e: '#2ecc71', // emerald
  k: '#1a1a1a', // almost black
  br: '#8b4513', // brown
  s: '#f1c27d', // skin
  s2: '#8d5524', // dark skin
  m: '#ff00ff', // magenta
  s3: '#ffdbac', // light skin
  s4: '#c68642', // medium skin
  s6: '#3d2c23', // very dark skin
  dr: '#8b0000', // dark red
  db: '#00008b', // dark blue
  dg: '#006400', // dark green
  dy: '#b8860b', // dark yellow/gold
  dp: '#4b0082', // dark purple
  dc: '#008b8b', // dark cyan
  do: '#ff8c00', // dark orange
  bl: '#000000', // black
};

export const SPRITES = {
  // Snipe (Sniper Rifle Plane)
  snipe: [
    ". . . . . . d . . . . . .",
    ". . . . . . d . . . . . .",
    ". . . . . . d . . . . . .",
    ". . . . . . d . . . . . .",
    ". . . . . g d g . . . . .",
    ". . . . . g d g . . . . .",
    ". . . . . g d g . . . . .",
    ". . . . g g d g g . . . .",
    ". . . g d d d d d g . . .",
    ". . g d d k k k d d g . .",
    ". g g . . k k k . . g g .",
    ". . . . . . o . . . . . .",
    ". . . . . . o . . . . . ."
  ],
  // Viper (Pilot)
  viper: [
    ". . . . . br br br br br br . . . . .",
    ". . . br br br br br br br br br br . . .",
    ". . br br br br br br br br br br br br . .",
    ". . br br br s s s s s s br br br . .",
    ". br br br s s s k s s s s br br br .",
    ". br br s s k k s s s bl s s br br .",
    ". br br s k k k s s s s s s br br .",
    ". . br br k s s s s s s s br br . .",
    ". . . br s s s s s s s s br br . .",
    ". . . d d d d d d d d d d br . .",
    ". . d d dg dg dg dg dg dg dg dg d d br .",
    ". d d dg dg dg g g g g dg dg d d br .",
    ". d dg dg dg dg dg dg dg dg dg dg dg d br .",
    ". d dg dg dg dg dg dg dg dg dg dg dg dg d .",
    ". d dg dg dg dg dg dg dg dg dg dg dg dg d ."
  ],
  // Genesis (White Dragon)
  player: [
    ". . . . . . y y . . . . . .",
    ". . . . . w w w w . . . . .",
    ". . . . . . w w . . . . . .",
    ". . . . w w w w w w . . . .",
    ". . w w w w w w w w w w . .",
    "w w w . . . w w . . . w w w",
    "w w . . . . w w . . . . w w",
    "w . . . . . w w . . . . . w",
    ". . . . . . w w . . . . . .",
    ". . . . . . w w . . . . . .",
    ". . . . . w w w w . . . . ."
  ],
  // Interceptor (Red Wyvern)
  interceptor: [
    ". . . . . . r r . . . . . .",
    ". . . . . r d d r . . . . .",
    ". . . . . r r r r . . . . .",
    ". . . . r r r r r r . . . .",
    "r r . r r r r r r r r . r r",
    "r r r r . . r r . . r r r r",
    ". r r . . . r r . . . r r .",
    ". . . . . . r r . . . . . .",
    ". . . . . . r r . . . . . .",
    ". . . . . r r r r . . . . .",
    ". . . . . r . . r . . . . ."
  ],
  // Beta (Armored Flying Beetle)
  beta: [
    ". . . . . . d d . . . . . .",
    ". . . . . e d d e . . . . .",
    ". . . . e e e e e e . . . .",
    ". . . e e e e e e e e . . .",
    ". . e e e d d d d e e e . .",
    ". . e e d d d d d d e e . .",
    ". . e e d d d d d d e e . .",
    ". . . e e d d d d e e . . .",
    ". . . . e e e e e e . . . .",
    ". . . . . e e e e . . . . .",
    ". . . . . . e e . . . . . ."
  ],
  // Bat
  scout: [
    ". . . . . . . . .",
    "p . . . p . . . p",
    "p p . p p p . p p",
    ". p p p r p p p .",
    ". . p p p p p . .",
    ". . . p . p . . ."
  ],
  // Gargoyle
  fighter: [
    ". . . d d d . . .",
    ". d d d r d d d .",
    "d d d d d d d d d",
    "d d d d d d d d d",
    ". d d d d d d d .",
    ". . d . . . d . ."
  ],
  // Golem
  heavy: [
    ". . e e e e e . .",
    ". e e e r e e e .",
    "e e e e e e e e e",
    "e e e e e e e e e",
    ". e e e e e e e .",
    ". e e . . . e e ."
  ],
  // Drone
  drone: [
    ". . c c . .",
    ". c w w c .",
    "c w w w w c",
    ". c w w c .",
    ". . c c . ."
  ],
  // Cruiser
  cruiser: [
    ". . d d d d d . .",
    ". d o o o o o d .",
    "d o o l l l o o d",
    "d d l l l l l d d",
    ". d d d d d d d .",
    ". . d . . . d . ."
  ],
  // Stealth
  stealth: [
    ". . . p . . .",
    ". . p k p . .",
    ". p k k k p .",
    "p k k k k k p",
    ". p p . p p ."
  ],
  // Phoenix (Fire Bird) - y: yellow, o: orange, r: red
  phoenix: [
    ". . . . . . y y . . . . . .",
    ". . . . . o o o o . . . . .",
    ". . . . r r o o r r . . . .",
    ". . o r r r r r r r r o . .",
    ". o o r r r r r r r r o o .",
    "y o r r . . r r . . r r o y",
    "y o r . . . r r . . . r o y",
    ". y . . . . r r . . . . y .",
    ". . . . . . r r . . . . . .",
    ". . . . . o o o o . . . . .",
    ". . . . . y . . y . . . . ."
  ],
  // Volt (Thunderbird) - c: cyan, w: white
  volt: [
    ". . . . . . w w . . . . . .",
    ". . . . . c w w c . . . . .",
    ". . . c c c c c c c c . . .",
    ". . c w w c c c c w w c . .",
    ". c w c c . c c . c c w c .",
    "c w c . . . c c . . . c w c",
    "c c . . . . c c . . . . c c",
    ". . . . . . c c . . . . . .",
    ". . . . . . c c . . . . . .",
    ". . . . . c w w c . . . . .",
    ". . . . . c . . c . . . . ."
  ],
  // Shredder - s: silver/gray, d: dark gray, r: red
  shredder: [
    ". . . . . . s s . . . . . .",
    ". . . . . s d d s . . . . .",
    ". . . . s d d d d s . . . .",
    ". . . s d d r r d d s . . .",
    ". . s d d r r r r d d s . .",
    ". s d d . s s s s . d d s .",
    "s d d . . s s s s . . d d s",
    "s s . . . s s s s . . . s s",
    ". . . . . s d d s . . . . .",
    ". . . . . s d d s . . . . .",
    ". . . . . o o o o . . . . .",
    ". . . . . y . . y . . . . ."
  ],
  // Stalker (Stealth Missile Cruiser) - k: almost black, e: emerald, g: green
  stalker: [
    ". . . . . . k k . . . . . .",
    ". . . . . k e e k . . . . .",
    ". . . . k k e e k k . . . .",
    ". . . k e e k k e e k . . .",
    ". . k e e k k k k e e k . .",
    ". k e e k . k k . k e e k .",
    "k e e k . . k k . . k e e k",
    "k k k . . . k k . . . k k k",
    ". . . . . . k k . . . . . .",
    ". . . . . k e e k . . . . .",
    ". . . . . k . . k . . . . ."
  ],
  // Boomerang (Purple/Green swept wing)
  boomerang: [
    ". . . . . . p p . . . . . .",
    ". . . . . p g g p . . . . .",
    ". . . . p g g g g p . . . .",
    ". . . p g p p p p g p . . .",
    ". . p g p . . . . p g p . .",
    ". p g p . . . . . . p g p .",
    "p g p . . . . . . . . p g p",
    "p p . . . . . . . . . . p p",
    ". . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . .",
    ". . . . . . . . . . . . . ."
  ],
  // Hive (Bee-like Yellow/Black)
  hive: [
    ". . . . . . br br . . . . . .",
    ". . . . . br y y br . . . . .",
    ". . . . br y y y y br . . . .",
    ". . . br br y y y y br br . . .",
    ". . br y br y y y y br y br . .",
    ". br y y br br br br br br y y br .",
    "br y y br . . br br . . br y y br",
    "br br br . . . br br . . . br br br",
    ". . . . . br y y br . . . . .",
    ". . . . . br y y br . . . . .",
    ". . . . . . br br . . . . . ."
  ],
  // Vanguard (World 3) - Yellow/Orange fast flyer
  vanguard: [
    ". . . . y . . . .",
    ". . . y y y . . .",
    ". . y y o y y . .",
    ". y y o o o y y .",
    "y y o o o o o y y",
    ". y y o o o y y .",
    ". . y y y y y . .",
    ". . . y . y . . ."
  ],
  // Sentinel (World 3) - Red/Dark stationary guard
  sentinel: [
    ". . . r r r . . .",
    ". . r k k k r . .",
    ". r k r r r k r .",
    "r k r r r r r k r",
    "r k r r r r r k r",
    ". r k r r r k r .",
    ". . r r r r r . .",
    ". . . r . r . . ."
  ],
  // Destroyer (World 3) - Purple/Dark heavy cruiser
  destroyer: [
    ". . . . p p p p p . . . .",
    ". . . p p p p p p p . . .",
    ". . p p k k k k k p p . .",
    ". p p k k m m m k k p p .",
    "p p k k m m m m m k k p p",
    "p p k k m m m m m k k p p",
    ". p p k k m m m k k p p .",
    ". . p p k k k k k p p . .",
    ". . . p p p p p p p . . .",
    ". . . . p . . . p . . . ."
  ],
  // Dragon Boss (Standard)
  boss: [
    ". . . . . . r r r r r . . . . . .",
    ". . . . . r r r r r r r . . . . .",
    ". . . . r r r y r y r r r . . . .",
    ". . . r r r r r r r r r r r . . .",
    ". . r r r r r r r r r r r r r . .",
    ". r r r r r r r r r r r r r r r .",
    "r r r . r r r r r r r r r . r r r",
    "r r . . . r r r r r r r . . . r r",
    "r . . . . . r r r r r . . . . . r",
    ". . . . . . . r r r . . . . . . .",
    ". . . . . . . r r r . . . . . . .",
    ". . . . . . . r . r . . . . . . ."
  ],
  // Dreadnought Boss (Level 3)
  dreadnought: [
    ". . . . . . d d d d d . . . . . .",
    ". . . . d d d d d d d d d . . . .",
    ". . . d d o o d d d o o d d . . .",
    ". . d d o o o o d o o o o d d . .",
    ". d d d d o o d d d o o d d d d .",
    "d d d d d d d d d d d d d d d d d",
    "d d o d d d d d d d d d d d o d d",
    "d o o o d d d d d d d d d o o o d",
    "d d o d d d d d d d d d d d o d d",
    ". d d d d d d d d d d d d d d d .",
    ". . . d d d . . . . . d d d . . .",
    ". . . d d . . . . . . . d d . . ."
  ],
  // Annihilator Boss (Level 5)
  annihilator: [
    ". . . . . . . p p p . . . . . . .",
    ". . . . . . p c c c p . . . . . .",
    ". . . . . p p c w c p p . . . . .",
    ". . . . p p p c c c p p p . . . .",
    ". . . p p p p p p p p p p p . . .",
    ". . p p c c p p p p p c c p p . .",
    ". p p c w w c p p p c w w c p p .",
    "p p p c c c c p p p c c c c p p p",
    "p p p p p p p p p p p p p p p p p",
    ". p p p . . p p p p p . . p p p .",
    ". . p . . . . p p p . . . . p . .",
    ". . . . . . . . p . . . . . . . ."
  ],
  // Behemoth Boss (Boss Rush Final)
  behemoth: [
    ". . . . . . . . . k k k . . . . . . . . .",
    ". . . . . . . . k k k k k . . . . . . . .",
    ". . . . . . . k k r r r k k . . . . . . .",
    ". . . . . . k k r r r r r k k . . . . . .",
    ". . . . . k k r r r r r r r k k . . . . .",
    ". . . . k k r r r r r r r r r k k . . . .",
    ". . . k k r r r r r r r r r r r k k . . .",
    ". . k k r r r r r r r r r r r r r k k . .",
    ". k k r r r r r r r r r r r r r r r k k .",
    "k k r r r r r r r r r r r r r r r r r k k",
    "k k k k k k k k k k k k k k k k k k k k k",
    "k k k k p p p k k k k k k k p p p k k k k",
    "k k k p p p p p k k k k k p p p p p k k k",
    "k k k p p p p p k k k k k p p p p p k k k",
    "k k k k p p p k k k k k k k p p p k k k k",
    "k k k k k k k k k k k k k k k k k k k k k",
    ". k k k k k k k k k k k k k k k k k k k .",
    ". . k k k k k k k k k k k k k k k k k . .",
    ". . . k k k k k k k k k k k k k k k . . .",
    ". . . . . . . . k k k k k . . . . . . . .",
    ". . . . . . . . . k . k . . . . . . . . ."
  ],
  // Corsair Boss
  corsair: [
    ". . . . . . br br br . . . . . .",
    ". . . . br br y y y br br . . . .",
    ". . . br y y y y y y y br . . .",
    ". . br br br br br br br br br . .",
    ". br r r r r r r r r r r r br .",
    "br r r k k r r k k r r k k r r br",
    "br br br br br br br br br br br br br",
    ". br br br br br br br br br br br .",
    ". . br br br br br br br br br . .",
    ". . . br br . . . . . br br . . ."
  ],
  // Void Ray Boss
  void_ray: [
    ". . . . . . c c c . . . . . .",
    ". . . . . c w w w c . . . . .",
    ". . . . c w w w w w c . . . .",
    ". . . c w w w w w w w c . . .",
    ". . c c c w w w w w c c c . .",
    ". c b b c c w w w c c b b c .",
    "c b b b b c c w c c b b b b c",
    "c c b b c c c c c c c b b c c",
    ". c c c c . c c c . c c c c .",
    ". . c c . . . c . . . c c . ."
  ],
  // Star Eater Boss
  star_eater: [
    ". . . . p p p p p p p . . . .",
    ". . p p p p m m m p p p p . .",
    ". p p m m m k k k m m m p p .",
    "p p m m k k k k k k k m m p p",
    "p m m k k k k k k k k k m m p",
    "p m k k k k k k k k k k k m p",
    "p m k k k . . k . . k k k m p",
    "p p m k k . . . . . k k m p p",
    ". p p m m k k k k k m m p p .",
    ". . p p p m m m m m p p p . .",
    ". . . . p p p p p p p . . . ."
  ],
  // Nebula Serpent Boss (World 3)
  nebula_serpent: [
    ". . . . . e e e e e . . . . .",
    ". . . . e e e e e e e . . . .",
    ". . . e e e g g g e e e . . .",
    ". . e e g g g g g g g e e . .",
    ". e e g g g k g k g g g e e .",
    "e e g g g g g g g g g g g e e",
    "e e g g g g g g g g g g g e e",
    ". e e g g g g g g g g g e e .",
    ". . e e g g g g g g g e e . .",
    ". . . e e e e e e e e e . . .",
    ". . . . . e e e e e . . . . ."
  ],
  // Gravity Core Boss (World 3)
  gravity_core: [
    ". . . . . p p p p p . . . . .",
    ". . . . p p m m m p p . . . .",
    ". . . p p m m m m m p p . . .",
    ". . p p m m k k k m m p p . .",
    ". p p m m k k k k k m m p p .",
    "p p m m k k k k k k k m m p p",
    ". p p m m k k k k k m m p p .",
    ". . p p m m k k k m m p p . .",
    ". . . p p m m m m m p p . . .",
    ". . . . p p m m m p p . . . .",
    ". . . . . p p p p p . . . . ."
  ],
  // Plasma Titan Boss (World 3)
  plasma_titan: [
    ". . . . . o o o o o . . . . .",
    ". . . . o o o o o o o . . . .",
    ". . . o o o r r r o o o . . .",
    ". . o o r r r r r r r o o . .",
    ". o o r r r r r r r r r o o .",
    "o o r r r r r r r r r r r o o",
    "o o r r r r r r r r r r r o o",
    ". o o r r r r r r r r r o o .",
    ". . o o r r r r r r r o o . .",
    ". . . o o o o o o o o o . . .",
    ". . . . . o o o o o . . . . ."
  ],
  // Chronos Guard Boss (World 3)
  chronos_guard: [
    ". . . . . b b b b b . . . . .",
    ". . . . b b c c c b b . . . .",
    ". . . b b c c c c c b b . . .",
    ". . b b c c w w w c c b b . .",
    ". b b c c w w w w w c c b b .",
    "b b c c w w w k w w w c c b b",
    ". b b c c w w w w w c c b b .",
    ". . b b c c w w w c c b b . .",
    ". . . b b c c c c c b b . . .",
    ". . . . b b c c c b b . . . .",
    ". . . . . b b b b b . . . . ."
  ],
  // The Singularity Boss (World 3 Final)
  the_singularity: [
    ". . . . . k k k k k . . . . .",
    ". . . . k k k k k k k . . . .",
    ". . . k k k k k k k k k . . .",
    ". . k k k k w w w k k k k . .",
    ". k k k k w w w w w k k k k .",
    "k k k k w w w k w w w k k k k",
    ". k k k k w w w w w k k k k .",
    ". . k k k k w w w k k k k . .",
    ". . . k k k k k k k k k . . .",
    ". . . . k k k k k k k . . . .",
    ". . . . . k k k k k . . . . ."
  ],
  // Eva (Ace Pilot) - Blue theme, blonde hair
  eva: [
    ". . . . . y y y y y y . . . . .",
    ". . . y y y y y y y y y y . . .",
    ". . y y y y y y y y y y y y . .",
    ". . y y y s s s s s s y y y . .",
    ". y y y s s s s s s s s y y y .",
    ". y y s s bl s s s s bl s s y y .",
    ". y y s s s s s s s s s s y y .",
    ". y y s s s s r r s s s s y y .",
    ". . y y s s s s s s s s y y . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d r r r r r r r r d d . .",
    ". d d r r r w r r w r r r d d .",
    ". d r r r r r r r r r r r r d .",
    ". d r r r r r r r r r r r r d .",
    ". d r r r r r r r r r r r r d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Elara (Professor) - White lab coat, glasses, tie
  elara: [
    ". . . . . br br br br br br . . . . .",
    ". . . br br br br br br br br br br . . .",
    ". . br br br br br br br br br br br br . .",
    ". d br br br s s s s s s br br br d .",
    ". d d br s s s s s s s s s br d d .",
    ". d d s s bl s s s s bl s s s d d .",
    ". d d s s s w w s w w s s s s d d .",
    ". . d s s s s r r s s s s s d . .",
    ". . . s s s s s s s s s s s . . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d w w w w w w w w d d . .",
    ". d d w w w w r r w w w w d d .",
    ". d w w w w w r r w w w w w d .",
    ". d w w w w w w w w w w w w d .",
    ". d w w w w w w w w w w w w d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Berto (Physicist) - Purple theme, dark skin, black hair, glasses
  berto: [
    ". . . . . k k k k k k . . . . .",
    ". . . k k k k k k k k k k . . .",
    ". . k k k k k k k k k k k k . .",
    ". . k k k s2 s2 s2 s2 s2 s2 k k k . .",
    ". k k k s2 s2 s2 s2 s2 s2 s2 s2 k k k .",
    ". k k s2 w bl w s2 s2 w bl w s2 k k .",
    ". k k s2 w w w s2 s2 w w w s2 k k .",
    ". k k s2 s2 s2 s2 r r s2 s2 s2 s2 k k .",
    ". . k k s2 s2 s2 s2 s2 s2 s2 s2 k k . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d p p p p p p p p d d . .",
    ". d d p p p c p p c p p p d d .",
    ". d p p p p p p p p p p p p d .",
    ". d p p p p p p p p p p p p d .",
    ". d p p p p p p p p p p p p d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Kuduruy (Mystic) - Red theme, white hair
  kuduruy: [
    ". . . . . w w w w w w . . . . .",
    ". . . w w w w w w w w w w . . .",
    ". . w w w w w w w w w w w w . .",
    ". . w w w s s s s s s w w w . .",
    ". w w w s s s s s s s s w w w .",
    ". w w s s r s s s s r s s w w .",
    ". w w s s s s s s s s s s w w .",
    ". w w s s s s k k s s s s w w .",
    ". . w w s s s s s s s s w w . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d r r r r r r r r d d . .",
    ". d d r r r o r r o r r r d d .",
    ". d r r r r r r r r r r r r d .",
    ". d r r r r r r r r r r r r d .",
    ". d r r r r r r r r r r r r d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Sam (Heavy Ordnance) - Orange theme, helmet
  sam: [
    ". . . . . o o o o o o . . . . .",
    ". . . o o o o o o o o o o . . .",
    ". . o o o o o o o o o o o o . .",
    ". . o o d d d d d d d d o o . .",
    ". o o d d c c c c c c d d o o .",
    ". o o d c c c c c c c c d o o .",
    ". o o d c c c c c c c c d o o .",
    ". o o d d c c c c c c d d o o .",
    ". . o o d d d d d d d d o o . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d o o o o o o o o d d . .",
    ". d d o o o d o o d o o o d d .",
    ". d o o o o o o o o o o o o d .",
    ". d o o o o o o o o o o o o d .",
    ". d o o o o o o o o o o o o d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Kira (Shadow Operative) - Dark theme, mask
  kira: [
    ". . . . . k k k k k k . . . . .",
    ". . . k k k k k k k k k k . . .",
    ". . k k k k k k k k k k k k . .",
    ". . k k k s s s s s s k k k . .",
    ". k k k s s s s s s s s k k k .",
    ". k k s s c s s s s c s s k k .",
    ". k k s s s s s s s s s s k k .",
    ". k k d d d d d d d d d d k k .",
    ". . k k d d d d d d d d k k . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d k k k k k k k k d d . .",
    ". d d k k k d k k d k k k d d .",
    ". d k k k k k k k k k k k k d .",
    ". d k k k k k k k k k k k k d .",
    ". d k k k k k k k k k k k k d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Falcon (Homing Specialist) - Orange/Dark Gray theme
  falcon: [
    ". . . . . d d d d d d . . . . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d d d d d d d d d d d . .",
    ". . d d d d d d d d d d d d . .",
    ". d d d k c c c c c c k d d d .",
    ". d d d k c c c c c c k d d d .",
    ". d d d k c c c c c c k d d d .",
    ". d d d d d d d d d d d d d d .",
    ". . d d d d d d d d d d d d . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d o o o o o o o o d d . .",
    ". d d o o o d o o d o o o d d .",
    ". d o o o o o o o o o o o o d .",
    ". d o o o o o o o o o o o o d .",
    ". d o o o o o o o o o o o o d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Gale (Wind Master) - White/Cyan theme
  gale: [
    ". . . . . w w w w w w . . . . .",
    ". . . w w w w w w w w w w . . .",
    ". . w w w w w w w w w w w w . .",
    ". . w w w s s s s s s w w w . .",
    ". w w w s s s s s s s s w w w .",
    ". w w s d d d d d d d d s w w .",
    ". w w s d c c d d c c d s w w .",
    ". w w s s s s r r s s s s w w .",
    ". . w w s s s s s s s s w w . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d c c c c c c c c d d . .",
    ". d d c c c w c c w c c c d d .",
    ". d c c c c c c c c c c c c d .",
    ". d c c c c c c c c c c c c d .",
    ". d c c c c c c c c c c c c d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Goldilocks (Time Controller) - Yellow/Gold theme, blonde hair with braids
  goldilocks: [
    ". . . . . y y y y y y . . . . .",
    ". . . y y y y y y y y y y . . .",
    ". . y y y y y y y y y y y y . .",
    ". y y y y s s s s s s y y y y .",
    ". y y y s s s s s s s s y y y .",
    ". y y s s b s s s s b s s y y .",
    ". y y s s s s s s s s s s y y .",
    ". y y s s s s r r s s s s y y .",
    ". y y y s s s s s s s s y y y .",
    ". y y d d d d d d d d d d y y .",
    ". y y d y y y y y y y y d y y .",
    ". d d y y y w y y w y y y d d .",
    ". d y y y y y y y y y y y y d .",
    ". d y y y y y y y y y y y y d .",
    ". d y y y y y y y y y y y y d .",
    ". d d d d d d d d d d d d d d ."
  ],
  // Torque (Mechanic) - Hooded mechanical figure
  torque: [
    ". . . . . d d d d d d . . . . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d d d d d d d d d d d . .",
    ". . d d d k k k k k k d d d . .",
    ". d d d k k k k k k k k d d d .",
    ". d d k k c c k k c c k k d d .",
    ". d d k k k k k k k k k k d d .",
    ". d d k k k k d d k k k k d d .",
    ". . d d k k k k k k k k d d . .",
    ". . . d d d d d d d d d d . . .",
    ". . d d d d d d d d d d d d . .",
    ". d d d d d d c c d d d d d d .",
    ". d d d d d d d d d d d d d d .",
    ". d d d d d d d d d d d d d d .",
    ". d d d d d d d d d d d d d d .",
    ". d d d d d d d d d d d d d d ."
  ]
};

export function Sprite({ sprite, scale = 1, className = '', level = 1 }: { sprite: string[], scale?: number, className?: string, level?: number }) {
  if (!sprite || !sprite.length || !sprite[0]) return null;
  const rows = sprite.length;
  const cols = sprite[0].trim().split(/\s+/).length;
  const width = cols * scale;
  const height = rows * scale;

  return (
    <div className={`relative ${className}`}>
      {level >= 5 && (
        <div className="absolute inset-0 bg-yellow-400 blur-md opacity-50 animate-pulse rounded-full" style={{ transform: 'scale(1.2)' }}></div>
      )}
      <svg width={width} height={height} viewBox={`0 0 ${cols} ${rows}`} className="relative z-10" style={{ shapeRendering: 'crispEdges' }}>
        {sprite.map((rowStr, y) => {
          const chars = rowStr.trim().split(/\s+/);
          return chars.map((char, x) => {
            if (char === '.') return null;
            let color = COLORS[char] || '#ffffff';
            // If level 5, add a slight golden tint to the white/gray parts
            if (level >= 5 && (char === 'w' || char === 'l')) {
              color = '#ffea00';
            }
            return <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />;
          });
        })}
      </svg>
    </div>
  );
}
