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
