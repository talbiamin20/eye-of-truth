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
export const BOLT_POOL_SIZE = 60; // bolts created once at startup; multishot needs more than one per shot

// --- Dialogue ---
export const TYPEWRITER_CPS = 40; // characters revealed per second

// --- Interaction ---
export const INTERACT_RANGE = 20; // world pixels; how close the king must be to talk

// --- Key and gate ---
export const KEY_PICKUP_RANGE = 14; // world pixels; how close the king must walk to take the key
export const GATE_MESSAGE_MS = 1500; // how long "the gate is locked" stays on screen

// --- Tutorial prompts (stage 1) ---
export const TUTORIAL_PROMPT_MS = 3500; // how long a tutorial line stays, unless the stage data says otherwise
export const TUTORIAL_START_DELAY_MS = 600; // the first line waits for the HUD to start

// --- Lantern (stage 3) ---
export const LANTERN_RADIUS = 90; // world pixels of light around the king once Dorrin gave the lantern
export const LANTERN_RADIUS_DIM = 30; // the light before the lantern
export const LANTERN_GROW_MS = 900; // the light widens this slowly when the lantern is given

// --- Switch puzzle (stage 4) ---
export const SWITCH_STEP_RANGE = 7; // world pixels; the king's feet this close to a switch press it
export const SWITCH_WRONG_MS = 600; // a wrong order flashes red this long, then the switches reset

// --- Heroes ---
export const HERO_CONTACT_DAMAGE = 1; // hearts lost when a hero touches the king
export const HERO_HIT_FLASH_MS = 100; // how long a hero flashes white after a bolt hits
export const HERO_BRANNIC_HP = 30; // Brannic, hero 1: the king has powers by now (phase 5)
export const HERO_SYLWEN_HP = 48; // Sylwen, hero 2 (phase 5: the king has powers)
export const HERO_GRUM_HP = 60; // Grum, hero 3
export const HERO_NERITH_HP = 54; // Nerith, hero 4
export const HERO_CASSIAN_HP = 72; // Sir Cassian, hero 5

// --- Enemy projectiles (arrows, embers, orbs) ---
export const ENEMY_PROJECTILE_POOL_SIZE = 40; // made once per stage; none are created while playing
export const ENEMY_PROJECTILE_DAMAGE = 1; // hearts lost per projectile (the king's invulnerability still applies)
export const TELEGRAPH_BLINK_MS = 120; // on/off length of a hero's wind-up blink

// --- Aimed arrows (Sylwen) ---
export const ARROW_KEEP_DISTANCE = 70; // closer than this, she backs away from the king
export const ARROW_MOVE_MS = 1200; // repositioning between volleys
export const ARROW_TELEGRAPH_MS = 500; // blinking with an aim line before a volley
export const ARROW_BURST_COUNT = 3; // arrows per volley
export const ARROW_BURST_GAP_MS = 150; // time between the arrows of one volley
export const ARROW_SPEED = 140; // world pixels per second
export const ARROW_LIFETIME_MS = 2500;
export const ARROW_STRAFE_SPEED = 40; // sideways drift while repositioning
export const ARROW_RETREAT_SPEED = 55; // backing away when the king is close

// --- Shockwave rings (Grum) ---
export const SHOCK_WALK_SPEED = 30; // slow walk toward the king between stomps
export const SHOCK_REST_MS = 1800; // walking time before a stomp
export const SHOCK_TELEGRAPH_MS = 800; // the growing circle on the ground before a stomp
export const SHOCK_RING_COUNT = 2; // rings per stomp
export const SHOCK_RING_GAP_MS = 400; // time between the rings of one stomp
export const SHOCK_RING_PROJECTILES = 16; // projectiles in one ring; every second ring is turned half a step
export const SHOCK_RING_SPEED = 90;
export const SHOCK_RING_LIFETIME_MS = 2500;
export const SHOCK_TELEGRAPH_RADIUS = 26; // world pixels; size of the warning circle when the stomp lands

// --- Water orbs (Nerith) ---
export const ORB_ORBIT_DISTANCE = 80; // she circles the king at about this distance
export const ORB_ORBIT_SPEED = 35; // circling speed, world pixels per second
export const ORB_INTERVAL_MS = 1500; // time between shots
export const ORB_TELEGRAPH_MS = 400;
export const ORB_SPEED = 70;
export const ORB_TURN_RATE = 90; // degrees per second a homing orb turns toward the king
export const ORB_LIFETIME_MS = 3000;
export const ORB_FAN_EVERY = 4; // every fourth shot is a fan instead of a homing orb
export const ORB_FAN_COUNT = 5;
export const ORB_FAN_SPREAD_DEG = 60;

// --- Combined pattern (Sir Cassian) ---
export const CASSIAN_RING_COUNT = 1; // one shockwave ring per loop
export const CASSIAN_PHASE2_HP_RATIO = 0.5; // at or below this share of hp, the second phase starts
export const CASSIAN_PHASE2_REST_MULT = 0.7; // every rest time is multiplied by this in the second phase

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
export const MAP_FLASH_MS = 900; // the white flash when the fifth point closes the star
export const MAP_BOTTLE_FILL_MS = 1200; // the bottle on the map fills its new 20% this slowly

// --- Ending ---
export const ENDING_FILL_MS = 6000; // the souls stream into the bottle over about this long
export const ENDING_SOUL_RISE_MS = 1200; // one soul rising from the kingdom
export const ENDING_SOUL_FALL_MS = 900; // one soul flowing into the bottle
export const ENDING_EXTRA_SOULS = 14; // nameless souls of the kingdom between the people the king met
export const ENDING_HOLD_MS = 2500; // hold E this long to drink
export const ENDING_TYPE_CPS = 14; // letters per second of the last two lines
export const ENDING_LINE_PAUSE_MS = 2500; // silence before and between the last lines
export const ENDING_FADE_MS = 2000; // fade to the credits

// --- Phase 5: auto-aim and dash ---
export const AUTO_AIM_RANGE = 120; // world pixels; the aim help only looks this far
export const AIM_ASSIST_DEG = 20; // a shot bends onto an enemy only inside this half-angle of the king's facing
export const DASH_SPEED = 230; // world pixels per second while dashing
export const DASH_MS = 160; // dash length
export const DASH_COOLDOWN_MS = 900; // time between dashes
export const DASH_GHOSTS = 4; // after-images left behind by one dash

// --- Phase 5: enemies (stats per enemy type live in src/data/enemies.ts) ---
export const ENEMY_POOL_SIZE = 32; // made once per stage
export const ENEMY_KNOCKBACK_SPEED = 110; // pushed back this fast when a bolt hits
export const ENEMY_KNOCKBACK_MS = 110;
export const ENEMY_SPAWN_MIN_DIST = 70; // world pixels from the king
export const ENEMY_SPAWN_MAX_DIST = 140;
export const ENEMY_LOST_DIST = 230; // an enemy farther than this from the king is brought back (stuck behind walls)
export const ENEMY_STUCK_MS = 1500; // chasing without moving this long = stuck, brought back
export const BIG_BODY_SCALE = 1.4; // a big enemy's body grows at most this much (fits 2-tile corridors)
export const ENEMY_SPAWN_WARN_MS = 450; // a dust puff marks the spot before the enemy appears
export const LUNGE_RANGE = 55; // a lunging enemy this close winds up a jump
export const LUNGE_TELEGRAPH_MS = 450;
export const LUNGE_SPEED = 150;
export const LUNGE_MS = 380;
export const LUNGE_REST_MS = 900;
export const VILLAGER_HP = 2;
export const VILLAGER_SPEED = 30;
export const FLAM_HP = 1;
export const FLAM_SPEED = 44;
export const LION_HP = 4;
export const LION_SPEED = 36;
export const BIG_LION_HP = 30;
export const BIG_LION_SPEED = 26;
export const ELF_HP = 2; // stage 2 (Fenn's angry cousins)
export const ELF_SPEED = 40;
export const BIG_ELF_HP = 26;
export const WISP_HP = 1; // stage 3 cave wisps, fast and fragile
export const WISP_SPEED = 52;
export const BIG_FLAM_HP = 30;
export const BIG_FLAM_SPEED = 28;
export const FISHER_HP = 3; // stage 4 temple fishers
export const FISHER_SPEED = 34;
export const BIG_FISHER_HP = 32;
export const GUARD_HP = 4; // stage 5 castle guards
export const GUARD_SPEED = 33;
export const BIG_GUARD_HP = 38;
export const BIG_SPEED = 26; // every big variant except the lion
export const SPECIAL_FIRST_MS = 2200; // a mini-boss's first special attack comes this long after it appears
export const SPECIAL_EVERY_MS = 4200; // then one special every this often
export const STOMP_CAST_MS = 850; // red circle grows on the floor, then the shockwave
export const STOMP_RADIUS = 36; // world pixels
export const VOLLEY_CAST_MS = 650;
export const VOLLEY_COUNT = 10; // embers in the ring
export const VOLLEY_SPEED = 70;
export const VOLLEY_LIFETIME_MS = 1900;
export const SUMMON_CAST_MS = 700;
export const SUMMON_COUNT = 2;
export const BRANNIC_RAGE_HP_RATIO = 0.5; // below this share of hp Brannic gets angry: faster, and he stomps
export const BRANNIC_RAGE_REST_MULT = 0.6;

// --- Phase 5: waves ---
export const WAVE_SPAWN_GAP_MS = 320; // one enemy of a wave appears every this many ms
export const WAVE_BREAK_MS = 1800; // pause between two waves (the banner shows)

// --- Phase 5: coins and levels ---
export const COIN_POOL_SIZE = 60;
export const COIN_MAGNET_RANGE = 28; // world pixels; coins closer than this fly to the king
export const COIN_FLY_SPEED = 170;
export const COIN_PICKUP_RANGE = 6;
export const COIN_AUTO_PULL_MS = 2500; // a coin left on the floor this long flies to the king by itself
export const COIN_SCATTER = 10; // world pixels a dropped coin jumps away from the enemy
export const LEVEL_COINS_BASE = 4; // coins for the first level-up
export const LEVEL_COINS_STEP = 3; // every next level needs this many more

// --- Phase 5: powers (what one pick adds) ---
export const POWER_FIRE_RATE_MULT = 0.78; // the bolt interval is multiplied by this
export const POWER_SPEED_MULT = 1.15;
export const POWER_SIZE_MULT = 1.4;
export const POWER_MAGNET_MULT = 2.2;
export const POWER_HEAL_HEARTS = 2;
export const MULTISHOT_SPREAD_DEG = 14; // angle between two bolts of one shot
export const ORBIT_RADIUS = 20; // world pixels around the king
export const ORBIT_SPEED_DEG = 220; // degrees per second
export const ORBIT_HIT_COOLDOWN_MS = 450; // one orbiting soul hits the same enemy at most this often
export const ORBIT_DAMAGE = 1;

// --- Phase 5: feel ---
export const SHAKE_HIT_MS = 140; // camera shake when the king is hit
export const SHAKE_HIT_INTENSITY = 0.012;
export const SHAKE_BIG_MS = 260; // a big enemy falls
export const SHAKE_BIG_INTENSITY = 0.02;
export const COMBO_WINDOW_MS = 1600; // kills closer than this in time chain a combo
export const COMBO_MIN_SHOWN = 3;
export const BARK_CHANCE = 0.3; // share of spawning enemies that shout a line
export const BARK_GAP_MS = 2200; // at most one shout this often
export const BARK_SHOW_MS = 1700;

// --- Phase 5: Pip the thief and the rune seal ---
export const THIEF_SPEED = 66; // a bit slower than the king
export const THIEF_FLEE_RANGE = 80; // Pip runs when the king is closer than this
export const THIEF_TIRED_MS = 9000; // after this long running, Pip slows down
export const THIEF_TIRED_SPEED = 40;
export const THIEF_CATCH_RANGE = 10;
export const SEAL_SHOW_STEP_MS = 650; // one rune of the order lights this long
export const SEAL_WRONG_SPAWNS = 2; // flame imps summoned by a wrong rune
export const SEAL_HIT_RANGE = 8; // world pixels: a bolt this close to a rune hits it

// --- Phase 6: sword, new powers, heal pickups ---
export const SWORD_COOLDOWN_MS = 380; // time between two sword swings (left mouse button)
export const SWORD_RANGE = 26; // world pixels from the king's middle
export const SWORD_ARC_DEG = 120; // the whole width of the swing
export const SWORD_DAMAGE = 2; // the Heavy Crown power adds to this too
export const SWORD_SWING_MS = 160; // how long the slash stays on screen
export const THUNDER_EVERY_MS = 2600; // one strike this often (one more target per extra pick)
export const THUNDER_RANGE = 110; // world pixels: only enemies this close are struck
export const THUNDER_DAMAGE = 3;
export const SPIRIT_COUNT = 2; // spirits that fight beside the king per pick
export const SPIRIT_RANGE = 90; // a spirit flies at an enemy this close to the king
export const SPIRIT_SPEED = 150;
export const SPIRIT_DAMAGE = 1;
export const SPIRIT_REST_MS = 700; // a spirit waits this long beside the king after a hit
export const SPINNER_EVERY_MS = 3200; // one whirl of blades this often (shorter per extra pick)
export const SPINNER_RADIUS = 30;
export const SPINNER_DAMAGE = 2;
export const SPINNER_SPIN_MS = 420;
export const SHIELD_RECHARGE_MS = 6000; // the bubble comes back this long after it broke
export const SHIELD_RECHARGE_STEP_MS = 2000; // every extra pick makes the wait this much shorter
export const HEAL_PICKUP_HEARTS = 1; // a heart potion on the road
export const HEAL_PICKUP_RANGE = 9;

// --- Phase 6: training ground ---
export const DUMMY_HP = 2; // a straw dummy: one sword swing or two bolts
export const TRAINING_MOVE_PX = 48; // walking this far finishes the first lesson
export const TRAINING_NEXT_MS = 1100; // the "well done" tick shows this long before the next lesson

// --- Phase 6: difficulty (Settings) ---
export type DifficultyMods = {
    hearts: number; // the king's maximum hearts
    enemyHp: number; // wave enemy hp is multiplied by this (at least 1)
    enemySpeed: number; // wave enemy speed is multiplied by this
    heroHp: number; // hero hp is multiplied by this
};
export const DIFFICULTIES: Record<'easy' | 'normal' | 'hard', DifficultyMods> = {
    easy: { hearts: 7, enemyHp: 0.7, enemySpeed: 0.85, heroHp: 0.7 },
    normal: { hearts: KING_HEARTS, enemyHp: 1, enemySpeed: 1, heroHp: 1 },
    hard: { hearts: 4, enemyHp: 1.4, enemySpeed: 1.15, heroHp: 1.3 }
};
export const KINGDOM_MAP_PULSE_MS = 600; // "you are here" ring on the Tab kingdom map
export const MINIMAP_REFRESH_MS = 100; // the minimap's dots move this often

// --- Phase 6: side rooms (stage 1 cave) ---
export const DOOR_FADE_MS = 220; // fade out and in when the king goes through a door
export const CHEST_OPEN_RANGE = 14; // world pixels: walking this close opens the chest
