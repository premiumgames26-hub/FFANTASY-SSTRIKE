import { PlaneStats } from './types';

export const GENESIS_STATS: PlaneStats = {
  name: 'Genesis',
  damage: 1,
  bulletSpeed: 15,
  bulletDistance: 600,
  bulletSize: 6,
  criticalChance: 0.1, // 10%
  fireRate: 8, // frames cooldown
  spreadAngle: 5,
  multishot: 1, // Reduced from 2 to 1 as requested
  moveSpeed: 6,
  hitboxScale: 0.8,
  collectionRadius: 60,
  maxHealth: 3,
  evasion: 0.1, // 10%
  description: 'Fires rapid-fire energy bolts that overwhelm enemies with sheer volume.',
};

export const INTERCEPTOR_STATS: PlaneStats = {
  name: 'Interceptor',
  damage: 0.5,
  bulletSpeed: 20,
  bulletDistance: 800,
  bulletSize: 4,
  criticalChance: 0.2, // 20%
  fireRate: 5, // frames cooldown
  spreadAngle: 3,
  multishot: 1,
  moveSpeed: 9,
  hitboxScale: 0.5,
  collectionRadius: 80,
  maxHealth: 2,
  evasion: 0.3, // 30%
  description: 'Fires high-velocity kinetic rounds at extreme rates for precision strikes.',
};

export const BETA_STATS: PlaneStats = {
  name: 'Beta',
  damage: 3,
  bulletSpeed: 10,
  bulletDistance: 500,
  bulletSize: 12,
  criticalChance: 0.05, // 5%
  fireRate: 20, // slow
  spreadAngle: 10,
  multishot: 1,
  moveSpeed: 10,
  hitboxScale: 1.1,
  collectionRadius: 100,
  maxHealth: 5,
  evasion: 0.05, // 5%
  description: 'Fires heavy, slow-moving projectiles that deal massive impact damage on contact.',
};

export const PHOENIX_STATS: PlaneStats = {
  name: 'Phoenix',
  damage: 0.9,
  bulletSpeed: 8,
  bulletDistance: 400,
  bulletSize: 10,
  criticalChance: 0.05,
  fireRate: 2, // Very fast
  spreadAngle: 15,
  multishot: 1,
  moveSpeed: 5,
  hitboxScale: 0.9,
  collectionRadius: 70,
  maxHealth: 4,
  evasion: 0.15,
  description: 'Equipped with a swaying flamethrower. Deals maximum damage at mid-range, and less damage when too close or too far.',
};

export const VOLT_STATS: PlaneStats = {
  name: 'Volt',
  damage: 0.8,
  bulletSpeed: 18,
  bulletDistance: 450,
  bulletSize: 5,
  criticalChance: 0.15,
  fireRate: 15, // Burst fire rate (handled in Game.tsx)
  spreadAngle: 8,
  multishot: 1,
  moveSpeed: 7,
  hitboxScale: 0.7,
  collectionRadius: 90,
  maxHealth: 3,
  evasion: 0.2,
  description: 'Fires bursts of electricity that chain between enemies.',
};

export const SHREDDER_STATS: PlaneStats = {
  name: 'Shredder',
  damage: 2.5, // High base damage since it's melee, but divided by 10 per frame
  bulletSpeed: 0,
  bulletDistance: 0,
  bulletSize: 25,
  criticalChance: 0.15,
  fireRate: 10, // Not used for shooting, but used for DPS calculation
  spreadAngle: 0,
  multishot: 2, // 2 sawblades
  moveSpeed: 6,
  hitboxScale: 0.8,
  collectionRadius: 100,
  maxHealth: 4,
  evasion: 0.1,
  description: 'Orbital Sawblades instead of forward guns.',
};

export const STALKER_STATS: PlaneStats = {
  name: 'Stalker',
  damage: 1.2,
  bulletSpeed: 12,
  bulletDistance: 600,
  bulletSize: 8,
  criticalChance: 0.1,
  fireRate: 12,
  spreadAngle: 5,
  multishot: 1,
  moveSpeed: 7,
  hitboxScale: 0.7,
  collectionRadius: 80,
  maxHealth: 3,
  evasion: 0.15,
  description: 'Fires advanced tracking missiles that hunt down targets.',
};

export const BOOMERANG_STATS: PlaneStats = {
  name: 'Boomerang',
  damage: 1.5,
  bulletSpeed: 10,
  bulletDistance: 2000,
  bulletSize: 18,
  criticalChance: 0.05,
  fireRate: 30,
  spreadAngle: 10,
  multishot: 1,
  moveSpeed: 6.5,
  hitboxScale: 0.8,
  collectionRadius: 90,
  maxHealth: 4,
  evasion: 0.1,
  description: 'Fires spinning glaives that pierce through unlimited enemies and return to the ship.',
};

export const HIVE_STATS: PlaneStats = {
  name: 'Hive',
  damage: 1.2,
  bulletSpeed: 14,
  bulletDistance: 900,
  bulletSize: 8,
  criticalChance: 0.15,
  fireRate: 12,
  spreadAngle: 5,
  multishot: 1,
  moveSpeed: 6.5,
  hitboxScale: 0.8,
  collectionRadius: 80,
  maxHealth: 4,
  evasion: 0.1,
  description: 'Triangular sized projectile, has a slight delay before moving forward. Ally drones max cap to 8 but summons in a phalanx formation.',
};

export const SNIPE_STATS: PlaneStats = {
  name: 'Snipe',
  damage: 35,
  bulletSpeed: 30,
  bulletDistance: 1200,
  bulletSize: 6,
  criticalChance: 0.25,
  fireRate: 45, // very slow fire rate
  spreadAngle: 0,
  multishot: 1,
  moveSpeed: 5.5,
  hitboxScale: 0.8,
  collectionRadius: 100,
  maxHealth: 4,
  evasion: 0.05,
  description: 'Equipped with High Caliber gun',
};

export type Skill = {
  id: string;
  name: string;
  desc: string;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Mythical' | 'Exclusive';
};

export const SKILLS: Skill[] = [
  // Common
  { id: 'high_octane', name: 'High-Octane Fuel', desc: '+15% Move Speed', rarity: 'Common' },
  { id: 'ext_mag', name: 'Extended Magazines', desc: '+15% Fire Rate', rarity: 'Common' },
  { id: 'reinforced_hull', name: 'Reinforced Hull', desc: 'Grants a protective armor layer that absorbs one hit (Max 3)', rarity: 'Common' },
  { id: 'calibrated_sights', name: 'Calibrated Sights', desc: '+0.5 Damage', rarity: 'Common' },
  { id: 'expanded_cargo', name: 'Expanded Cargo', desc: '+30% Collection Radius', rarity: 'Common' },
  { id: 'lucky_charm', name: 'Lucky Charm', desc: '+5% Crit Chance, +5% Evasion', rarity: 'Common' },
  { id: 'lightweight_alloy', name: 'Lightweight Alloy', desc: '+10% Move Speed, +5% Evasion', rarity: 'Common' },
  { id: 'sturdy_wings', name: 'Sturdy Wings', desc: '+10% Evasion', rarity: 'Common' },
  { id: 'quick_loader', name: 'Quick Loader', desc: '+10% Fire Rate', rarity: 'Common' },
  { id: 'sharp_shooter', name: 'Sharp Shooter', desc: '+10% Bullet Speed', rarity: 'Common' },
  // Uncommon
  { id: 'twin_link', name: 'Twin Link', desc: '+1 Multishot Count', rarity: 'Uncommon' },
  { id: 'armor_plating', name: 'Armor Plating', desc: '+2 Armor (Max 3)', rarity: 'Uncommon' },
  { id: 'hollow_point', name: 'Hollow Point Rounds', desc: '+10% Crit Chance, +20% Crit Damage', rarity: 'Uncommon' },
  { id: 'aero_frame', name: 'Aerodynamic Frame', desc: '-15% Hitbox Scale', rarity: 'Uncommon' },
  { id: 'scrap_magnet', name: 'Scrap Magnet', desc: '+5% Heart Drop Chance (Max 25%)', rarity: 'Uncommon' },
  { id: 'heavy_caliber', name: 'Heavy Caliber', desc: '+20% Damage, -10% Fire Rate', rarity: 'Uncommon' },
  { id: 'vitality', name: 'Vitality', desc: '+1 Max HP', rarity: 'Uncommon' },
  { id: 'heavy_plating', name: 'Heavy Plating', desc: '+1 Armor, -5% Move Speed', rarity: 'Uncommon' },
  { id: 'scavenger', name: 'Scavenger', desc: '+15% EXP Gain', rarity: 'Uncommon' },
  { id: 'blood_thirst', name: 'Blood Thirst', desc: '+50% damage for 10 seconds when losing HP', rarity: 'Uncommon' },
  { id: 'speed_demon', name: 'Speed Demon', desc: '+20% Move Speed, +10% Fire Rate', rarity: 'Uncommon' },
  { id: 'wingman_ally', name: 'Wingman', desc: 'Adds 1 Ally Drone', rarity: 'Uncommon' },
  // Rare
  { id: 'piercing_rounds', name: 'Piercing Rounds', desc: 'Bullets pierce 2 additional enemies', rarity: 'Rare' },
  { id: 'flak_cannon', name: 'Flak Cannon', desc: '+25% Bullet Size', rarity: 'Rare' },
  { id: 'deflector_shield', name: 'Deflector Shield', desc: 'Front shield reflects 5 attacks (20s regen)', rarity: 'Rare' },
  { id: 'engine_overdrive', name: 'Engine Overdrive', desc: '+35% Fire Rate, -10% Move Speed', rarity: 'Rare' },
  { id: 'sniper_focus', name: 'Sniper Focus', desc: '+30% Crit Damage, +10% Bullet Speed', rarity: 'Rare' },
  { id: 'shrapnel', name: 'Shrapnel', desc: 'Enemies explode into 3 bullets on death', rarity: 'Rare' },
  { id: 'critical_overdrive', name: 'Critical Overdrive', desc: '+50% Crit Damage', rarity: 'Rare' },
  { id: 'overload', name: 'Overload', desc: 'Attacks have 5% chance to trigger a small blast', rarity: 'Rare' },
  { id: 'death_mark', name: 'Death Mark', desc: 'Enemies hit take 20% more damage from all sources', rarity: 'Rare' },
  { id: 'berserker_rage', name: 'Berserker Rage', desc: '+50% Fire rate for every HP lost', rarity: 'Rare' },
  { id: 'chain_reaction', name: 'Chain Reaction', desc: 'Enemies killed have 20% chance to explode', rarity: 'Rare' },
  // Epic
  { id: 'heat_seeking', name: 'Starting Payload', desc: 'Fires tracking missile every 10 hits', rarity: 'Epic' },
  { id: 'starting_payload_plus', name: 'Starting Payload +', desc: 'Fires tracking missile every 5 hits', rarity: 'Exclusive' },
  { id: 'wingman_drones', name: 'Wingman Drones', desc: 'Spawns 2 drones firing basic lasers (+50% dmg)', rarity: 'Epic' },
  { id: 'explosive_munitions', name: 'Explosive Munitions', desc: 'Bullets deal 50% splash damage', rarity: 'Epic' },
  { id: 'time_warp', name: 'Time Warp', desc: 'Slows everything for 0.2s on hit (0.4s CD)', rarity: 'Epic' },
  { id: 'chain_lightning', name: 'Chain Lightning', desc: 'Bullets have 10% chance to chain to nearby enemy', rarity: 'Epic' },
  { id: 'glass_cannon', name: 'Glass Cannon', desc: '+50% Damage, -1 Max HP', rarity: 'Epic' },
  { id: 'frost_bullets', name: 'Frost Bullets', desc: '10% chance to freeze enemies for 1s. Frozen enemies cannot be frozen again.', rarity: 'Epic' },
  { id: 'soul_reaper', name: 'Soul Reaper', desc: '5% chance to heal 1 HP on kill. 1% chance to insta-kill.', rarity: 'Epic' },
  { id: 'nano_repair', name: 'Nano Repair', desc: 'Armor regenerates twice as fast (22.5s)', rarity: 'Epic' },
  { id: 'titan_hull', name: 'Titan Hull', desc: 'Massively reinforces the ship. +2 Max HP, -15% Move Speed', rarity: 'Epic' },
  { id: 'gravity_well', name: 'Gravity Well', desc: 'Every 30s, summons a black hole in the center', rarity: 'Epic' },
  { id: 'unstable_core', name: 'Unstable Core', desc: 'When losing HP, release a massive blast', rarity: 'Epic' },
  // Mythical
  { id: 'orbital_strike', name: 'Orbital Strike', desc: 'Every 7s, shoots massive laser up front', rarity: 'Mythical' },
  { id: 'phoenix_protocol', name: 'Phoenix Protocol', desc: 'Grants 3 fiery hearts. Each heart consumed grants a random skill.', rarity: 'Mythical' },
  { id: 'phoenix_protocol_plus', name: 'Phoenix Protocol +', desc: 'Grants 4 fiery hearts. Each heart consumed grants a random skill.', rarity: 'Exclusive' },
  { id: 'black_hole', name: 'Black Hole Generator', desc: 'Crit hits generate short blackhole', rarity: 'Mythical' },
  { id: 'vampiric_rounds', name: 'Vampiric Rounds', desc: 'Heal 1 HP every 25 kills. Can overheal beyond max HP.', rarity: 'Mythical' },
  { id: 'bullet_hell', name: 'Bullet Hell', desc: '+3 Multishot, +50% Spread Angle', rarity: 'Mythical' },
  { id: 'leech_seed', name: 'Leech Seed', desc: 'Dealing damage has a tiny chance to heal 1 HP. Chance increases by 1% per shot fired (up to 80%), resetting when healed.', rarity: 'Mythical' },
  { id: 'divine_intervention', name: 'Divine Intervention', desc: '30% chance to ignore damage', rarity: 'Mythical' },
  { id: 'plasma_wave', name: 'Plasma Wave', desc: 'Main attack becomes wide crescent projectile', rarity: 'Mythical' },
];
