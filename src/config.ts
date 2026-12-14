// ALL balance numbers for the game live here.
// Never hard-code these values inside game logic; import from this file so the
// team can tune the game without touching code.

// --- Screen ---
export const GAME_WIDTH = 1280; // canvas width in screen pixels
export const GAME_HEIGHT = 720; // canvas height in screen pixels

// --- World ---
export const WORLD_ZOOM = 4; // main camera zoom; a 16x16 tile appears as 64x64 screen pixels
export const TILE_SIZE = 16; // tile size in world pixels

// --- King ---
export const KING_SPEED = 72; // world pixels per second
export const KING_HEARTS = 5; // maximum health
export const KING_INVULNERABLE_MS = 800; // invulnerability window after a hit

// --- Soul bolt ---
export const BOLT_SPEED = 180; // world pixels per second
export const BOLT_INTERVAL_MS = 300; // minimum time between shots
export const BOLT_LIFETIME_MS = 1200; // a bolt returns to the pool after this time
export const BOLT_DAMAGE = 1; // damage per bolt
export const BOLT_POOL_SIZE = 20; // bolts created once at startup; no bolts are created while playing

// --- Dialogue ---
export const TYPEWRITER_CPS = 40; // characters revealed per second

// --- Interaction ---
export const INTERACT_RANGE = 20; // world pixels; how close the king must be to talk

// --- Key and gate ---
export const KEY_PICKUP_RANGE = 14; // world pixels; how close the king must walk to take the key
export const GATE_MESSAGE_MS = 1500; // how long "the gate is locked" stays on screen

// --- Switch puzzle (stage 4) ---
export const SWITCH_STEP_RANGE = 7; // world pixels; the king's feet this close to a switch press it
export const SWITCH_WRONG_MS = 600; // a wrong order flashes red this long, then the switches reset

// --- Heroes ---
export const HERO_CONTACT_DAMAGE = 1; // hearts lost when a hero touches the king
export const HERO_HIT_FLASH_MS = 100; // how long a hero flashes white after a bolt hits
export const HERO_BRANNIC_HP = 12; // Brannic, hero 1: twelve bolts to defeat
// TEMP until heroes-patterns is merged: HP of heroes 2 to 5 (all use the charge pattern for now)
export const HERO_SYLWEN_HP = 14; // Sylwen, hero 2
export const HERO_GRUM_HP = 18; // Grum, hero 3
export const HERO_NERITH_HP = 16; // Nerith, hero 4
export const HERO_CASSIAN_HP = 22; // Sir Cassian, hero 5
// END TEMP

// --- Charge pattern (Brannic) ---
export const CHARGE_REST_MS = 900; // standing still before the next charge
export const CHARGE_TELEGRAPH_MS = 700; // winding up: readable warning before the dash
export const CHARGE_TELEGRAPH_BLINK_MS = 120; // on/off length of the telegraph flash
export const CHARGE_SPEED = 150; // world pixels per second during the dash
export const CHARGE_DURATION_MS = 600; // how long the dash lasts

// --- Death, menus, credits and audio ---
export const DEATH_SCREEN_DELAY_MS = 900; // the fallen king stays visible this long before the death screen
export const CREDITS_SCROLL_SPEED = 60; // screen pixels per second
export const MUSIC_VOLUME = 0.5; // default music volume, 0 to 1 (Settings can change it)
export const SFX_VOLUME = 0.7; // default sound-effects volume, 0 to 1
export const VOLUME_STEP = 0.1; // one left/right press in Settings

// --- Point activation and the kingdom map ---
export const POINT_HOLD_MS = 1200; // hold E on the star point this long to activate it
export const POINT_STAND_RANGE = 10; // world pixels; how close the king's feet must be to the point's centre
export const MAP_PULSE_MS = 800; // one grow-and-shrink of the newly lit point on the map
export const MAP_SHOW_MS = 4000; // the map continues by itself after this (E continues sooner)
