import { useState, ReactNode, useEffect } from 'react';
import { Info, Shield, Zap, Target, Heart, FastForward, Crosshair, Star, Clock, CircleDot, Activity, Skull, Bomb, Rocket, Flame, Disc, Check, Lock, Coins, Wind, Cpu } from 'lucide-react';
import { IntelInfoModal } from './IntelInfoModal';

export const PERK_ICONS: Record<string, any> = {
  'vanguard_privilege': Star,
  'destiny_hack': Star,
  'second_opinion': Clock,
  'orbital_resonance': CircleDot,
  'hoarders_luck': Heart,
  'untouchable_arsenal': Shield,
  'daredevils_thrill': Activity,
  'adrenaline_junkie': Heart,
  'scavengers_momentum': Shield,
  'surgical_precision': Crosshair,
  'last_stand': Skull,
  'in_flight_departion': Activity,
  'strategic_mastermind': Bomb,
  'reckless_abandon': Rocket,
  'wrath_of_the_ancients': Flame,
  'event_horizon': CircleDot,
  'extinction_event': Bomb,
  'silent_reaper': Skull,
  'god_tier_calibration': Star,
  'mass_production': Star,
  'momentum_saws': Disc,
  'seismic_impact': Target,
  'everlasting_ember': Flame,
  'superconductor': Zap,
  'combo_strike': Crosshair,
  'precision_engineering': Zap,
  'eye_of_the_storm': Wind,
  'perfect_catch': Target,
};
import { ScreenState, PlayerLoadout } from '../types';
import { GENESIS_STATS, INTERCEPTOR_STATS, BETA_STATS, PHOENIX_STATS, VOLT_STATS, SHREDDER_STATS, STALKER_STATS, BOOMERANG_STATS, HIVE_STATS, SNIPE_STATS } from '../constants';
import { Sprite, SPRITES } from './Sprite';

export const PILOTS = [
  {
    id: 'Eva',
    name: 'Eva',
    tier: 'R',
    sprite: SPRITES.eva,
    description: 'A hot-headed ace who believes there\'s no such thing as too much firepower.',
    skill: {
      name: 'Overcharge',
      description: 'Overloads weapon systems to spray a massive, rapid-fire barrage that gradually decays. (Duration: 2s, Cooldown: 25s)',
      improvedDescription: 'The fire rate no longer decays over the 2 seconds—it stays at maximum overload the entire time. The bullets shift from standard colors to blinding white-blue plasma, leaving a thick smoke trail.',
      color: 'text-yellow-400'
    },
    synergies: [
      { with: 'Genesis', text: 'Spawns a mini-Genesis companion that actively moves and aims at enemies (inherits 15% of stats).', improvedText: 'Mini-Genesis inherits 30% of stats.' },
      { with: 'Interceptor', text: 'Every 25 hits, releases 2 homing missiles dealing 3x damage.', improvedText: 'Every 15 hits, releases 4 homing missiles dealing 4x damage.' }
    ],
    price: 0
  },
  {
    id: 'Elara',
    name: 'Elara',
    tier: 'R',
    sprite: SPRITES.elara,
    description: 'A brilliant strategist who always has a backup plan and a spare battery.',
    skill: {
      name: 'Care Package',
      description: 'Drops 5 Exp Orbs and 1 Power Orb. (Cooldown: 35s)',
      improvedDescription: 'Drops 10 Exp Orbs, 2 Power Orbs, and guarantees 1 Shield Orb. A portal will now summon on care package drop, glows with a heavy golden rim, and the items drop with a satisfying "thud" that shakes the screen on impact.',
      color: 'text-green-400'
    },
    synergies: [
      { with: 'Genesis', text: 'First skill roster are all epic tiers.', improvedText: 'First skill roster are all Mythical tiers, but only gives 2 options.' },
      { with: 'Interceptor', text: 'Can choose skill twice on level 2.', improvedText: 'Can choose skill 3 times on level 2.' },
      { with: 'Shredder', text: 'Kinetic Recharger: Dealing damage with saws builds a meter. When full (3s), reduces Active Skill cooldown by 1s.', improvedText: 'Meter fills twice as fast (1.5s).' }
    ],
    price: 1250
  },
  {
    id: 'Berto',
    name: 'Berto',
    tier: 'R',
    sprite: SPRITES.berto,
    description: 'A gravity-defying genius who likes to see his enemies crushed under their own weight.',
    skill: {
      name: 'Implosion',
      description: 'Shoots a blackhole bullet that sucks in everything in a large area for 1.5s. Clears bullets. (Cooldown: 30s)',
      improvedDescription: 'Blackhole duration increased to 3 seconds. Any enemy that dies inside the blackhole drops double Intel and Exp. The blackhole gains a deep purple "event horizon" ring that distorts and warps the background grid while active.',
      color: 'text-purple-400'
    },
    synergies: [
      { with: 'Beta', text: 'Taking a hit (even without losing HP) makes the next attack a mini-implosion bullet.', improvedText: 'Taking a hit grants 3 mini-implosion bullets.' },
      { with: 'Genesis', text: 'Critical hit causes mini implosion with a 1.2 seconds internal cooldown.', improvedText: 'Internal cooldown reduced to 0.6 seconds.' }
    ],
    price: 2500
  },
  {
    id: 'Kuduruy',
    name: 'Kuduruy',
    tier: 'R',
    sprite: SPRITES.kuduruy,
    description: 'An ancient mystic who channels pure solar energy into devastating beams of light.',
    skill: {
      name: 'Disintegrate',
      description: 'Fires massive lasers for 1s. Clears bullets. (Total damage: 350 max, Cooldown: 32s)',
      improvedDescription: 'Laser duration increased to 2.5 seconds and it now slowly sweeps left and right, acting like a windshield wiper for the screen. The beam turns from bright yellow to a scorching white-hot core, and the edges of the screen get a fiery "burn" vignette.',
      color: 'text-red-400'
    },
    synergies: [
      { with: 'Beta', text: 'Gains a rolling laser shield that blocks one bullet (15s CD). Resets on skill use.', improvedText: 'Shield cooldown reduced from 15s to 8s.' },
      { with: 'Genesis', text: 'Converts Genesis attack into an unending laser (reduced damage, massive fire rate).', improvedText: 'Laser width increased and pierces 1 additional enemy.' },
      { with: 'Volt', text: 'Turns Volt\'s attack into a tesla tether, electrifying enemies that enter its distance. Connections based on Multishot count.', improvedText: 'Tesla tether damage ticks twice as fast.' }
    ],
    price: 3750
  },
  {
    id: 'Sam',
    name: 'Sam',
    tier: 'R',
    sprite: SPRITES.sam,
    description: 'A demolition expert who thinks every problem can be solved with a big enough rock.',
    skill: {
      name: 'Meteor',
      description: 'Drops a massive meteor in front of the player. (Cooldown: 30s)',
      improvedDescription: 'Becomes a "Meteor Shower," dropping 3 massive rocks in a staggered pattern instead of just one. The meteors leave glowing magma craters on the ground for 3 seconds that deal ticking damage to any land enemies that walk over them.',
      color: 'text-orange-400'
    },
    synergies: [
      { with: 'Phoenix', text: 'Summons 2 allies.', improvedText: 'Summons 3 allies.' },
      { with: 'Genesis', text: 'Gain Phoenix Protocol skill at the start of battle.', improvedText: 'Gain Phoenix Protocol + skill at the start of battle.' },
      { with: 'Shredder', text: 'Shrapnel Spray: Sawblade crits chip off jagged pieces that fly out as shrapnel (30% base damage).', improvedText: 'Shrapnel chance doubled (20%) and deals 60% base damage.' }
    ],
    price: 5000
  },
  {
    id: 'Kira',
    name: 'Kira',
    tier: 'SR',
    sprite: SPRITES.kira,
    description: 'A silent assassin who waits for the perfect moment to strike where it hurts most.',
    skill: {
      name: 'Assassinate',
      description: 'Enter a lethal trance, guaranteeing Critical Hits on every attack for 5 seconds. (Cooldown: 30s)',
      improvedDescription: 'While active, not only are hits guaranteed to Crit, but your Critical Damage is permanently multiplied by 1.5x for the duration. The game\'s colors wash out to grayscale, leaving only enemy projectiles and Kira\'s neon plane, which leaves a ghostly shadow-afterimage as it moves.',
      color: 'text-pink-400'
    },
    synergies: [
      { with: 'Volt', text: 'Attacks slow enemies by 0.1 seconds (0.4s internal cooldown).', improvedText: 'Slow duration doubled (0.2s) and internal cooldown removed.' },
      { with: 'Genesis', text: 'Critical attacks ricochet to nearby enemies once.', improvedText: 'Critical attacks ricochet to nearby enemies twice.' },
      { with: 'Shredder', text: 'Executioner\'s Wheel: During Assassinate, saws rotate 50% faster. Crits have a 20% chance to extend Assassinate by 0.2s (up to 3s).', improvedText: 'Crits have a 40% chance to extend Assassinate by 0.4s (up to 3s).' }
    ],
    price: 6250
  },
  {
    id: 'Falcon',
    name: 'Falcon',
    tier: 'SR',
    sprite: SPRITES.falcon,
    description: 'A relentless hunter who never loses sight of his prey.',
    skill: {
      name: 'Homing Swarm',
      description: 'Releases 12 homing missiles in a forward arc that hunt down the nearest enemies. (Cooldown: 25s)',
      improvedDescription: 'Fires 24 missiles instead of 12, and their AI is upgraded to strictly prioritize Elites and Bosses over regular fodder. Before firing, dozens of thin, red "laser sights" paint the screen, locking onto their targets for a split second before the massive swarm launches.',
      color: 'text-orange-500'
    },
    synergies: [
      { with: 'Stalker', text: 'Chain Reaction: Killing an enemy with a homing missile immediately fires another one.', improvedText: 'Fires 2 homing missiles instead of 1, and missiles pierce 1 enemy.' },
      { with: 'Genesis', text: '+25% homing missile dmg, gain heat seeking payload at the start of game.', improvedText: '+50% homing missile dmg, gain Starting Payload + at the start of game.' }
    ],
    price: 7500
  },
  {
    id: 'Gale',
    name: 'Gale',
    tier: 'SR',
    sprite: SPRITES.gale,
    description: 'A master of the winds who controls the battlefield with powerful storms.',
    skill: {
      name: 'Tornado',
      description: 'Summons a tornado around Gale, collecting all bullets and releasing them outward after 3 seconds. (Cooldown: 30s)',
      improvedDescription: 'Duration increased to 5 seconds. The vortex now actively sucks in all Intel and EXP Orbs on the screen right alongside the enemy bullets. The Tornado becomes a massive, high-contrast cyan vortex that violently shakes the camera upon its explosive release. Also attracts nearby bullets.',
      color: 'text-cyan-400'
    },
    synergies: [
      { with: 'Boomerang', text: "Boomerangs linger at max distance for 1.5s. Missed boomerangs orbit the plane for 2s.", improvedText: 'Boomerangs linger for 4s. Missed boomerangs orbit faster and closer.' },
      { with: 'Genesis', text: 'All accumulated bullets from tornado shoot forward instead of around the plane.', improvedText: 'Tornado bullets fire in a much tighter spread.' }
    ],
    price: 8750
  },
  {
    id: 'Viper',
    name: 'Viper',
    tier: 'SR',
    sprite: SPRITES.viper,
    description: 'Crazed pilot going through bullets',
    skill: {
      name: 'Barrel Roll',
      description: 'Flips the plane, making the plane immune to damage for 0.5 second. (Cooldown: 8s)',
      improvedDescription: 'Perfect flip (bullet hitting the hit box 0.3 seconds during skill activation) resets Skill.',
      color: 'text-green-500'
    },
    synergies: [
      { with: 'Genesis', text: 'Near-miss increase the immunity duration by 0.1 up to 0.5.', improvedText: 'Perfect flip will make genesis spin again.' },
      { with: 'Interceptor', text: 'Can store 2 Skills, successful EVASION reduce cd by 25%.', improvedText: 'Further reduce cd by 50% upon successful evasion.' },
      { with: 'Snipe', text: 'Perfect spin makes snipe\'s next bullet critical.', improvedText: 'Snipe\'s critical bullet have 3 pierce.' }
    ],
    price: 8000
  },
  {
    id: 'Torque',
    name: 'Torque',
    tier: 'SSR',
    sprite: SPRITES.torque,
    description: 'A master mechanic who can duplicate their own ship.',
    skill: {
      name: 'Phantom Copy',
      description: 'Leave a copy inheriting 80% stats of the plane on the position where the skill is activated. Lasts for 5 seconds. (Cooldown: 30s)',
      improvedDescription: 'The copy inherits 90% stats, clears bullets upon activation, and lasts for 6 seconds.',
      color: 'text-yellow-400'
    },
    synergies: [
      { with: 'Genesis', text: 'Have 7 perk energy.', improvedText: 'Have 7 perk energy and copy will also inherit the active perks.' },
      { with: 'Interceptor', text: 'Get Mass Production for free and 4 energy.', improvedText: 'Get Mass Production for free and 4 energy. The copy also Overloads (Eva\'s skill) for 1 second upon summon.' },
      { with: 'Beta', text: 'An anvil will be available on the pause menu. You can summon 2 low tiers into 1 random better tier.', improvedText: 'Refund 1 random skill from the skill spent.' },
      { with: 'Hive', text: 'Have 2 allies right off the bat.', improvedText: 'Ally drones inherit multishot count.' }
    ],
    price: 10000
  },
  {
    id: 'Goldilocks',
    name: 'Goldilocks',
    tier: 'R',
    sprite: SPRITES.goldilocks,
    description: 'A time-bending pilot who always finds the perfect moment to strike.',
    skill: {
      name: 'Just Right',
      description: 'Summons a "just right" zone that stops everything (enemies, bullets, your bullets) for 1.8 seconds. (Cooldown: 28s)',
      improvedDescription: 'The stopped bullets whether it\'s enemy or not becomes friendly bullets, the zone also deals DoT, increased duration to 2 seconds.',
      color: 'text-yellow-300'
    },
    synergies: [
      { with: 'Genesis', text: 'Put a localized zone right in the lower middle, when inside this zone for 1 second. Turns all attack into critical, immediately is gone after going away from the zone.', improvedText: 'Local zone is slightly bigger and activation period is down to 0.6 seconds.' },
      { with: 'Phoenix', text: 'Damage are 100% from all range', improvedText: 'Still positioning the attack just right gives extra 50% damage.' },
      { with: 'Beta', text: 'When stationary for 0.8 second, increase fire rate by 60%.', improvedText: 'When stationary for 0.6 second increase fire rate to 100%.' }
    ],
    price: 3000
  }
];

export const PLANES = [
  { id: 'Genesis', name: 'Genesis', tier: 'R', stats: GENESIS_STATS, sprite: SPRITES.player, color: 'text-blue-400', special: <span className="text-blue-400">"Fires rapid-fire energy bolts that overwhelm enemies."</span>, price: 0, passiveName: 'Feedback Loop', passiveDesc: 'Every 20 hits, fires a burst of splinter shots.' },
  { id: 'Interceptor', name: 'Interceptor', tier: 'R', stats: INTERCEPTOR_STATS, sprite: SPRITES.interceptor, color: 'text-red-400', special: <span className="text-red-400">"Fires high-velocity kinetic rounds at extreme rates."</span>, price: 1250, passiveName: 'Afterimage', passiveDesc: 'Successfully evading an attack triggers a damaging shockwave.' },
  { id: 'Beta', name: 'Beta', tier: 'R', stats: BETA_STATS, sprite: SPRITES.beta, color: 'text-emerald-400', special: <span className="text-emerald-400">"Fires heavy, slow-moving projectiles that deal massive damage."</span>, price: 2500, passiveName: 'Impact Crater', passiveDesc: 'Projectiles leave behind a damaging crater on impact.' },
  { id: 'Phoenix', name: 'Phoenix', tier: 'SR', stats: PHOENIX_STATS, sprite: SPRITES.phoenix, color: 'text-orange-400', special: <span className="text-orange-400">"Equipped with a short-range swaying flamethrower."</span>, price: 3750, passiveName: 'Napalm Trail', passiveDesc: 'Moving leaves a trail of fire that damages enemies.' },
  { id: 'Volt', name: 'Volt', tier: 'SR', stats: VOLT_STATS, sprite: SPRITES.volt, color: 'text-cyan-400', special: <span className="text-cyan-400">"Fires bursts of electricity that chain between enemies."</span>, price: 5000, passiveName: 'Superconductor', passiveDesc: 'Electricity can chain back to the same target if no other enemies are nearby.' },
  { id: 'Shredder', name: 'Shredder', tier: 'SR', stats: SHREDDER_STATS, sprite: SPRITES.shredder, color: 'text-gray-400', special: <span className="text-gray-400">"Orbital Sawblades instead of forward guns."</span>, price: 6250, passiveName: 'Centrifugal Force', passiveDesc: 'Sawblades expand outward periodically.' },
  { id: 'Stalker', name: 'Stalker', tier: 'SR', stats: STALKER_STATS, sprite: SPRITES.stalker, color: 'text-orange-400', special: <span className="text-orange-400">"Fires advanced tracking missiles that hunt down targets."</span>, price: 7500, passiveName: 'MIRV Warheads', passiveDesc: 'Missiles split into two additional warheads upon impact.' },
  { id: 'Boomerang', name: 'Boomerang', tier: 'SR', stats: BOOMERANG_STATS, sprite: SPRITES.boomerang, color: 'text-purple-400', special: <span className="text-purple-400">"Fires spinning glaives that pierce unlimited enemies and return."</span>, price: 8750, passiveName: 'Catch & Release', passiveDesc: 'Catching returning boomerangs grants stacks that fire extra glaives on your next attack.' },
  { id: 'Snipe', name: 'Snipe', tier: 'SR', stats: SNIPE_STATS, sprite: SPRITES.snipe, color: 'text-green-400', special: <span className="text-green-400">"Long barrel, slim fast like a sniper rifle design."</span>, price: 9000, passiveName: 'Laser Sight', passiveDesc: 'Gain laser sight and allies also aim at these sights.' },
  { id: 'Hive', name: 'Hive', tier: 'SSR', stats: HIVE_STATS, sprite: SPRITES.hive, color: 'text-yellow-400', special: <span className="text-yellow-400">"Triangular sized projectile, has a slight delay before moving forward. Ally drones max cap to 8 but summons in a phalanx formation."</span>, price: 10000, passiveName: 'Formation Shift', passiveDesc: 'Can choose to change formation in game from orbit or phalanx (15 second cd).' },
];

export const PERKS = [
  { id: 'vanguard_privilege', name: 'Vanguard\'s Privilege', category: 'Utility', desc: 'Start the game with 1 free selection of an Epic skill.', price: 5000, energy: 3 },
  { id: 'destiny_hack', name: 'Destiny Hack', category: 'Utility', desc: 'The chance for Mythical skills to appear on level-up is permanently raised by 9%.', price: 2500, energy: 3 },
  { id: 'second_opinion', name: 'Second Opinion', category: 'Utility', desc: 'Grants the ability to "Reroll" your skill selection choices once per level-up. Unused rerolls carry over.', price: 3750, energy: 3 },
  { id: 'orbital_resonance', name: 'Orbital Resonance', category: 'Utility', desc: 'All in-game Power Orbs (like Nuke Bomb, Freeze, or God Mode) last 50% longer.', price: 2500, energy: 1 },
  { id: 'hoarders_luck', name: 'Hoarder\'s Luck', category: 'Utility', desc: 'Increases the rate of power up orb enemies by 5%, make them 30% weaker.', price: 2000, energy: 1 },
  { id: 'untouchable_arsenal', name: 'Untouchable Arsenal', category: 'Utility', desc: 'Every 30 seconds of taking no damage, gain +1 Multishot. This effect stacks indefinitely. You lose one stack if you get hit.', price: 5000, energy: 3 },
  { id: 'daredevils_thrill', name: 'Daredevil\'s Thrill', category: 'Utility', desc: 'Near miss grants +300% fire rate for 0.5 seconds. Getting hit disables this perk for 1.5 seconds.', price: 3000, energy: 1 },
  { id: 'adrenaline_junkie', name: 'Adrenaline Junkie', category: 'Utility', desc: 'Each HP loss grants time stop orb.', price: 3750, energy: 2 },
  { id: 'scavengers_momentum', name: 'Scavenger\'s Momentum', category: 'Utility', desc: 'Picking up a Power Orb grants temporary invincibility for 1.5 seconds.', price: 2500, energy: 1 },
  { id: 'surgical_precision', name: 'Surgical Precision', category: 'Utility', desc: 'Guaranteed Crit against enemies under 30% HP. If the attack was already a Crit, it deals +50% Crit Damage instead.', price: 4500, energy: 2 },
  { id: 'last_stand', name: 'Last Stand', category: 'Utility', desc: 'When you are down to your last HP, your Multishot is permanently increased by +2 for the rest of the run, and can no longer regenerate extra HP.', price: 6250, energy: 3 },
  { id: 'in_flight_departion', name: 'In-Flight Departure', category: 'Utility', desc: '+15% movement speed and attack speed per HP lost. Reverted when healed.', price: 3750, energy: 2 },
  
  { id: 'strategic_mastermind', name: 'Strategic Mastermind', category: 'Pilot', desc: '(Elara) Her "Care Package" cooldown is reduced to 30 seconds, and it now drops 2 Power Orbs and 2 EXP Orbs instead of 1 Power Orb.', price: 3750, energy: 2 },
  { id: 'reckless_abandon', name: 'Reckless Abandon', category: 'Pilot', desc: '(Eva) "Overcharge" now lasts for 4 seconds instead of 2, but your movement speed is halved while firing (penalty decays over time).', price: 3750, energy: 2 },
  { id: 'wrath_of_the_ancients', name: 'Wrath of the Ancients', category: 'Pilot', desc: '(Kuduruy) "Disintegrate" now leaves a scorched trail on the screen that damages enemies for 3 seconds after the laser fades.', price: 3750, energy: 2 },
  { id: 'event_horizon', name: 'Event Horizon', category: 'Pilot', desc: '(Berto) "Implosion" black hole now lasts 2 seconds longer. For every enemy bullet it sucks in, you gain a +1% Damage boost for 5 seconds after the black hole dissipates.', price: 3750, energy: 2 },
  { id: 'extinction_event', name: 'Extinction Event', category: 'Pilot', desc: '(Sam) "Meteor" now shatters upon impact, launching 6 smaller, flaming meteorites across the screen that each deal 30% of the main meteor\'s damage.', price: 3750, energy: 2 },
  { id: 'silent_reaper', name: 'Silent Reaper', category: 'Pilot', desc: '(Kira) Every enemy killed while "Assassinate" is active extends the skill\'s duration by 0.5 seconds (up to a maximum of 5 extra seconds).', price: 3750, energy: 2 },
  { id: 'combo_strike', name: 'Combo Strike', category: 'Pilot', desc: '(Falcon) As long as enemies are being hit, increase damage by 1.5% up to 120%. Decays twice as fast when not hitting enemies.', price: 3750, energy: 3 },
  { id: 'eye_of_the_storm', name: 'Eye of the Storm', category: 'Pilot', desc: '(Gale) All bullets absorbed by tornado become critical.', price: 3750, energy: 2 },
  { id: 'deterrence', name: 'Deterrence', category: 'Pilot', desc: '(Torque) Copy lasts for an additional 2 seconds and pushes away bullets.', price: 3750, energy: 2 },
  { id: 'ace_pilot', name: 'Ace Pilot', category: 'Pilot', desc: '(Viper) Extends immunity +0.2s (0.5s → 0.7s). Widens perfect flip window 0.3s → 0.5s.', price: 0, energy: 2 },
  
  { id: 'god_tier_calibration', name: 'God-Tier Calibration', category: 'Plane', desc: '(Genesis) The first epic skill in the skill selection becomes mythical tier.', price: 5000, energy: 3 },
  { id: 'mass_production', name: 'Mass Production', category: 'Plane', desc: '(Interceptor) Have 2 copies of the 1st common, uncommon, rare and epic skills you take.', price: 5000, energy: 3 },
  { id: 'momentum_saws', name: 'Momentum Saws', category: 'Plane', desc: '(Shredder) Orbital sawblades increase in size and damage by 5% for every enemy killed (Max 100%). This bonus resets back to normal if you take damage.', price: 5000, energy: 2 },
  { id: 'seismic_impact', name: 'Seismic Impact', category: 'Plane', desc: '(Beta) Heavy projectiles cause a shockwave on impact, dealing 50% of the bullet\'s damage to enemies in a large radius.', price: 5000, energy: 2 },
  { id: 'everlasting_ember', name: 'Everlasting Ember', category: 'Plane', desc: '(Phoenix) Enemies destroyed by flamethrower leave behind a scorched "burn zone" in the air that damages other enemies passing through it for 3 seconds.', price: 5000, energy: 1 },
  { id: 'superconductor', name: 'Superconductor', category: 'Plane', desc: '(Volt) Electricity now chains to 2 additional targets, and each time the electricity jumps, its damage increases by 10%.', price: 5000, energy: 2 },
  { id: 'precision_engineering', name: 'Precision Engineering', category: 'Plane', desc: '(Stalker) Critical hits reduce your active skill cooldown by 0.2 seconds.', price: 5000, energy: 2 },
  { id: 'perfect_catch', name: 'Perfect Catch', category: 'Plane', desc: '(Boomerang) Perfect catch grants 1 critical boomerang the next attack (0.6 sec internal cd).', price: 5000, energy: 1 },
  { id: 'hive_mind', name: 'Hive Mind', category: 'Plane', desc: '(Hive) Further increase drone cap to 10, gain 2 extra ally at game start.', price: 5000, energy: 3 },
  { id: 'marksman_focus', name: 'Marksman Focus', category: 'Plane', desc: '(Snipe) Gives extra damage based on distance from the enemy from 1% to 25% increase.', price: 0, energy: 2 },
  { id: 'perfect_timing', name: 'Perfect Timing', category: 'Pilot', desc: '(Goldilocks) Just Right CD: reduce Cd by 5 seconds and add .5 seconds on skill duration. Convert all bullets that went through "just right" zone into critical bullets.', price: 0, energy: 2 },
];

export default function Loadout({ setScreen, loadout, setLoadout, progress, setProgress }: { setScreen: (s: ScreenState) => void, loadout: PlayerLoadout, setLoadout: (l: PlayerLoadout) => void, progress: any, setProgress: any }) {
  const [tab, setTab] = useState<'PILOT' | 'PLANE' | 'PERK'>('PILOT');
  const [previewPilot, setPreviewPilot] = useState<string | null>(null);
  const [previewPlane, setPreviewPlane] = useState<string | null>(null);
  const [showAdvancedStats, setShowAdvancedStats] = useState(false);
  const [showIntelInfo, setShowIntelInfo] = useState(false);
  const [perkFilter, setPerkFilter] = useState<'ALL' | 'UNLOCKED' | 'LOCKED'>('ALL');
  const [perkSort, setPerkSort] = useState<'DEFAULT' | 'ENERGY_ASC' | 'ENERGY_DESC' | 'PRICE_ASC' | 'PRICE_DESC'>('DEFAULT');

  useEffect(() => {
    let maxEnergy = 5;
    if (loadout.pilot === 'Torque') {
      if (loadout.plane === 'Genesis') {
        maxEnergy = 7;
      } else if (loadout.plane === 'Interceptor') {
        maxEnergy = 4;
      }
    }

    let currentPerks = (loadout.perks || []).map(perkId => PERKS.find(p => p.id === perkId)).filter(Boolean) as typeof PERKS;
    let currentEnergy = currentPerks.reduce((sum, p) => sum + (p.energy || 0), 0);
    let newPerks = [...(loadout.perks || [])];
    let changed = false;

    if (loadout.pilot === 'Torque' && loadout.plane === 'Interceptor' && newPerks.includes('mass_production')) {
      newPerks = newPerks.filter(id => id !== 'mass_production');
      changed = true;
    }

    while (currentEnergy > maxEnergy && newPerks.length > 0) {
      const removedId = newPerks.pop();
      const removedPerk = PERKS.find(p => p.id === removedId);
      if (removedPerk) {
        currentEnergy -= (removedPerk.energy || 0);
      }
      changed = true;
    }

    if (changed) {
      setLoadout({ ...loadout, perks: newPerks });
    }
  }, [loadout.pilot, loadout.plane, loadout.perks, setLoadout]);
  
  const currentPilot = PILOTS.find(p => p.id === (previewPilot || loadout.pilot)) || PILOTS[0];
  const currentPlane = PLANES.find(p => p.id === (previewPlane || loadout.plane)) || PLANES[0];
  
  const currentPerks = (loadout.perks || []).map(perkId => PERKS.find(p => p.id === perkId)).filter(Boolean) as typeof PERKS;
  const currentEnergy = currentPerks.reduce((sum, p) => sum + (p.energy || 0), 0);
  
  let maxEnergy = 5;
  const pilotStars = progress.pilotStars?.[currentPilot.id] || 0;
  if (currentPilot.id === 'Torque') {
    if (currentPlane.id === 'Genesis') {
      maxEnergy = 7;
    } else if (currentPlane.id === 'Interceptor') {
      maxEnergy = 4;
    }
  }

  const [focusedPerkId, setFocusedPerkId] = useState<string>((loadout.perks || [])[0] || PERKS[0].id);
  const focusedPerk = PERKS.find(p => p.id === focusedPerkId) || PERKS[0];
  
  const planeLevel = progress.planeLevels?.[currentPlane.id] || 1;
  const isMaxLevel = planeLevel >= 5;
  // Make upgrades significantly more costly as level increases
  const upgradeCost = Math.floor(2500 * Math.pow(2.0, planeLevel - 1));

  const getStarCost = (tier: string, level: number) => {
    const baseCosts = [2, 8, 16, 32, 50];
    const cost = baseCosts[level] || 0;
    if (tier === 'SR') return Math.ceil(cost * 0.75);
    if (tier === 'SSR') return Math.ceil(cost * 0.25);
    return cost;
  };

  const planeTalent = progress.planeTalents?.[currentPlane.id] || 0;
  const effectiveLevel = planeLevel + planeTalent;
  const planeShards = progress.shards?.[currentPlane.id] || 0;
  const nextPlaneTalentCost = getStarCost(currentPlane.tier, planeTalent);
  const canUpgradePlaneTalent = isMaxLevel && planeTalent < 5 && planeShards >= nextPlaneTalentCost;

  const handleUpgradePlaneTalent = () => {
    if (canUpgradePlaneTalent) {
      setProgress((p: any) => ({
        ...p,
        shards: {
          ...p.shards,
          [currentPlane.id]: (p.shards[currentPlane.id] || 0) - nextPlaneTalentCost
        },
        planeTalents: {
          ...p.planeTalents,
          [currentPlane.id]: (p.planeTalents?.[currentPlane.id] || 0) + 1
        }
      }));
    }
  };

  const pilotShards = progress.shards?.[currentPilot.id] || 0;
  const nextStarCost = getStarCost(currentPilot.tier, pilotStars);
  const canUpgradePilot = pilotStars < 5 && pilotShards >= nextStarCost;

  const handleUpgradePilot = () => {
    if (canUpgradePilot) {
      setProgress((p: any) => ({
        ...p,
        shards: {
          ...p.shards,
          [currentPilot.id]: (p.shards[currentPilot.id] || 0) - nextStarCost
        },
        pilotStars: {
          ...p.pilotStars,
          [currentPilot.id]: (p.pilotStars?.[currentPilot.id] || 0) + 1
        }
      }));
    }
  };

  const handleUpgrade = () => {
    if (!isMaxLevel && progress.coins >= upgradeCost) {
      setProgress((p: any) => ({
        ...p,
        coins: p.coins - upgradeCost,
        planeLevels: {
          ...p.planeLevels,
          [currentPlane.id]: (p.planeLevels?.[currentPlane.id] || 1) + 1
        }
      }));
    }
  };

  return (
    <div className="flex flex-col items-center w-full h-[100dvh] max-w-[600px] max-h-[800px] bg-[#0a0514] border-4 border-neutral-800 p-4 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[100px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/20 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full flex justify-between items-center mb-8">
        <h2 className="text-5xl font-black text-white tracking-tighter italic uppercase">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Loadout</span>
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowIntelInfo(true)}
            className="flex items-center gap-2 bg-neutral-900/80 hover:bg-neutral-800 border border-cyan-500/30 px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-colors"
            title="Intel Info"
          >
            <Cpu className="text-cyan-400" size={24} />
            <span className="text-xl font-black text-cyan-400">{progress.intel || 0}</span>
            <Info className="text-cyan-400 ml-1" size={16} />
          </button>
          <div className="flex items-center gap-2 bg-neutral-900/80 border border-yellow-500/30 px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(250,204,21,0.1)]">
            <Coins className="text-yellow-400" size={24} />
            <span className="text-xl font-black text-yellow-400">{progress.coins}</span>
          </div>
        </div>
      </div>
      
      <div className="flex w-full mb-6 bg-black/40 p-1.5 rounded-2xl border border-neutral-800/80 relative z-10 backdrop-blur-md shadow-inner">
        <button 
          onClick={() => { setTab('PILOT'); setPreviewPlane(null); setFocusedPerkId((loadout.perks || [])[0] || PERKS[0].id); }}
          className={`flex-1 py-3 text-sm font-black uppercase tracking-[0.2em] transition-all rounded-xl ${tab === 'PILOT' ? 'bg-gradient-to-r from-blue-600/80 to-purple-600/80 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] border border-white/10' : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/5'}`}
        >
          Pilot
        </button>
        <button 
          onClick={() => { setTab('PLANE'); setPreviewPilot(null); setFocusedPerkId((loadout.perks || [])[0] || PERKS[0].id); }}
          className={`flex-1 py-3 text-sm font-black uppercase tracking-[0.2em] transition-all rounded-xl ${tab === 'PLANE' ? 'bg-gradient-to-r from-orange-600/80 to-red-600/80 text-white shadow-[0_0_20px_rgba(249,115,22,0.4)] border border-white/10' : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/5'}`}
        >
          Plane
        </button>
        <button 
          onClick={() => { setTab('PERK'); setPreviewPilot(null); setPreviewPlane(null); }}
          className={`flex-1 py-3 text-sm font-black uppercase tracking-[0.2em] transition-all rounded-xl ${tab === 'PERK' ? 'bg-gradient-to-r from-emerald-600/80 to-cyan-600/80 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] border border-white/10' : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/5'}`}
        >
          Perk
        </button>
      </div>

      <div className="w-full flex-1 flex flex-col min-h-0 gap-4">
        {tab === 'PERK' && (
          <div className="w-full flex justify-between items-center bg-black/60 backdrop-blur-md border border-emerald-500/30 p-4 rounded-2xl shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
            <span className="text-sm font-black text-emerald-400 uppercase tracking-[0.2em]">Perk Energy</span>
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                {Array.from({ length: maxEnergy }).map((_, i) => (
                  <div key={i} className={`w-4 h-5 rounded-sm skew-x-[-10deg] transition-all duration-300 ${i < currentEnergy ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]' : 'bg-neutral-800 border border-neutral-700'}`}></div>
                ))}
              </div>
              <span className="text-emerald-400 font-black text-lg ml-2 drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]">{currentEnergy}/{maxEnergy}</span>
            </div>
          </div>
        )}
        <div className="w-full flex-1 flex min-h-0 gap-4">
          {/* Left Side: Scrollable List */}
          <div className={`${tab === 'PERK' ? 'w-full flex flex-col gap-6' : 'w-1/3 flex flex-col gap-2'} overflow-y-auto pr-2 custom-scrollbar shrink-0`}>
          {tab === 'PILOT' && PILOTS.map(p => {
             const isUnlocked = progress.unlockedPilots.includes(p.id);
             const canAfford = progress.coins >= p.price;
             const isSelected = loadout.pilot === p.id;
             const isPreviewed = previewPilot === p.id;
             const isActive = isSelected || (!isUnlocked && isPreviewed);
             return (
               <button 
                 key={p.id}
                 onClick={() => {
                   if (isUnlocked) {
                     setLoadout({ ...loadout, pilot: p.id as any });
                     setPreviewPilot(null);
                   } else {
                     setPreviewPilot(p.id);
                   }
                 }}
                 className={`group relative p-3 border-2 rounded-2xl flex items-center gap-3 transition-all duration-300 overflow-hidden ${isActive ? 'border-blue-500 bg-blue-900/20 z-10 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : isUnlocked ? 'border-neutral-800 bg-black/40 hover:border-blue-500/50 hover:bg-blue-900/10' : 'border-neutral-800 bg-black/40 opacity-70 hover:border-neutral-600'}`}
               >
                 {isActive && <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent pointer-events-none"></div>}
                 <div className={`w-12 h-12 flex items-center justify-center rounded-xl shrink-0 overflow-hidden relative z-10 ${isActive ? 'bg-blue-950/50 border border-blue-500/50' : 'bg-neutral-900 border border-neutral-800'}`}>
                   <div className="group-hover:animate-[bounce_2s_ease-in-out_infinite]">
                     <Sprite sprite={p.sprite} scale={1.5} />
                   </div>
                 </div>
                 <div className="flex flex-col items-start z-10">
                   <span className={`font-black text-[11px] uppercase tracking-[0.15em] text-left ${isActive ? 'text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]' : 'text-neutral-400'}`}>{p.name}</span>
                   <span className={`text-[9px] font-bold uppercase tracking-widest ${p.tier === 'SSR' ? 'text-yellow-400' : p.tier === 'SR' ? 'text-purple-400' : 'text-blue-400'}`}>{p.tier}</span>
                 </div>
                 {!isUnlocked && (
                   <span className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity group-hover:bg-black/60 z-20">
                     <Lock size={16} className="text-neutral-400 mb-1" />
                     {p.tier === 'SSR' || p.id === 'Viper' || p.id === 'Goldilocks' ? (
                       <span className="text-[9px] text-purple-400 font-black tracking-[0.2em] drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]">GACHA</span>
                     ) : (
                       <span className={`text-[10px] font-black flex items-center gap-1 tracking-widest ${canAfford ? 'text-yellow-400' : 'text-red-400'}`}>
                         <Coins size={12}/> {p.price}
                       </span>
                     )}
                   </span>
                 )}
               </button>
             );
          })}
          {tab === 'PLANE' && PLANES.map(p => {
             const isUnlocked = progress.unlockedPlanes.includes(p.id);
             const canAfford = progress.coins >= p.price;
             const isSelected = loadout.plane === p.id;
             const isPreviewed = previewPlane === p.id;
             const isActive = isSelected || (!isUnlocked && isPreviewed);
             return (
               <button 
                 key={p.id}
                 onClick={() => {
                   if (isUnlocked) {
                     setLoadout({ ...loadout, plane: p.id as any });
                     setPreviewPlane(null);
                   } else {
                     setPreviewPlane(p.id);
                   }
                 }}
                 className={`group relative p-3 border-2 rounded-xl flex items-center gap-3 transition-all duration-300 ${isActive ? 'border-yellow-400 bg-neutral-800/80 z-10 shadow-[0_0_15px_rgba(250,204,21,0.2)]' : isUnlocked ? 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-600' : 'border-neutral-800 bg-neutral-900/40 opacity-70 hover:border-neutral-600'}`}
               >
                 <div className="w-10 h-10 flex items-center justify-center bg-black/50 rounded-lg shrink-0">
                   <Sprite sprite={p.sprite} scale={1.5} />
                 </div>
                 <span className={`font-black text-[10px] uppercase tracking-widest text-left ${loadout.plane === p.id ? 'text-yellow-400' : 'text-neutral-400'}`}>{p.name}</span>
                 {!isUnlocked && (
                   <span className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-xl backdrop-blur-sm transition-opacity group-hover:bg-black/60">
                     <Lock size={14} className="text-neutral-400 mb-0.5" />
                     {p.tier === 'SSR' || p.id === 'Snipe' ? (
                       <span className="text-[8px] text-yellow-400 font-bold tracking-widest">GACHA</span>
                     ) : (
                       <span className={`text-[9px] font-bold flex items-center gap-1 tracking-widest ${canAfford ? 'text-yellow-400' : 'text-red-400'}`}>
                         <Coins size={10}/> {p.price}
                       </span>
                     )}
                   </span>
                 )}
               </button>
             );
          })}
          {tab === 'PERK' && (
            <>
              <div className="flex flex-col sm:flex-row gap-2 mb-2">
                <select
                  value={perkFilter}
                  onChange={(e) => setPerkFilter(e.target.value as any)}
                  className="bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-widest rounded-lg px-3 py-2 outline-none focus:border-yellow-400"
                >
                  <option value="ALL">All Perks</option>
                  <option value="UNLOCKED">Unlocked</option>
                  <option value="LOCKED">Locked</option>
                </select>
                <select
                  value={perkSort}
                  onChange={(e) => setPerkSort(e.target.value as any)}
                  className="bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-widest rounded-lg px-3 py-2 outline-none focus:border-yellow-400"
                >
                  <option value="DEFAULT">Default Sort</option>
                  <option value="ENERGY_ASC">Energy (Low to High)</option>
                  <option value="ENERGY_DESC">Energy (High to Low)</option>
                  <option value="PRICE_ASC">Price (Low to High)</option>
                  <option value="PRICE_DESC">Price (High to Low)</option>
                </select>
              </div>
              {['Recommended', 'Utility', 'Pilot', 'Plane'].map(category => {
                let categoryPerks = PERKS.filter(p => {
                  const isRecommended = p.desc.includes(`(${currentPilot.name})`) || p.desc.includes(`(${currentPlane.name})`);
                  if (category === 'Recommended') return isRecommended;
                  return p.category === category && !isRecommended;
                });
                
                if (perkFilter === 'UNLOCKED') {
                  categoryPerks = categoryPerks.filter(p => progress.unlockedPerks.includes(p.id));
                } else if (perkFilter === 'LOCKED') {
                  categoryPerks = categoryPerks.filter(p => !progress.unlockedPerks.includes(p.id));
                }

                if (perkSort === 'ENERGY_ASC') {
                  categoryPerks.sort((a, b) => (a.energy || 0) - (b.energy || 0));
                } else if (perkSort === 'ENERGY_DESC') {
                  categoryPerks.sort((a, b) => (b.energy || 0) - (a.energy || 0));
                } else if (perkSort === 'PRICE_ASC') {
                  categoryPerks.sort((a, b) => a.price - b.price);
                } else if (perkSort === 'PRICE_DESC') {
                  categoryPerks.sort((a, b) => b.price - a.price);
                }

                if (categoryPerks.length === 0) return null;
                return (
                  <div key={category} className="flex flex-col gap-3">
                    <h3 className="text-sm font-black text-neutral-500 uppercase tracking-widest border-b border-neutral-800 pb-2 pl-1">
                      {category === 'Utility' ? 'Miscellaneous' : category} Perks
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {categoryPerks.map(p => {
                        const isUnlocked = progress.unlockedPerks.includes(p.id) || 
                          (p.id === 'ace_pilot' && progress.unlockedPilots.includes('Viper')) ||
                          (p.id === 'marksman_focus' && progress.unlockedPlanes.includes('Snipe')) ||
                          (p.id === 'perfect_timing' && progress.unlockedPilots.includes('Goldilocks'));
                        const isLocked = p.id === 'mass_production' && currentPilot.id === 'Torque' && currentPlane.id === 'Interceptor';
                        const canAfford = progress.coins >= p.price;
                        const Icon = PERK_ICONS[p.id] || Star;
                        const deterrenceLocked = p.id === 'deterrence' && !progress.unlockedPilots.includes('Torque');
                        const hiveMindLocked = p.id === 'hive_mind' && !progress.unlockedPlanes.includes('Hive');
                        const acePilotLocked = p.id === 'ace_pilot' && !progress.unlockedPilots.includes('Viper');
                        const marksmanFocusLocked = p.id === 'marksman_focus' && !progress.unlockedPlanes.includes('Snipe');
                        const perfectTimingLocked = p.id === 'perfect_timing' && !progress.unlockedPilots.includes('Goldilocks');
                        return (
                          <button 
                            key={p.id}
                            disabled={isLocked}
                            onClick={() => {
                              if (isLocked) return;
                              setFocusedPerkId(p.id);
                              if (isUnlocked) {
                                if ((loadout.perks || []).includes(p.id)) {
                                  setLoadout({ ...loadout, perks: (loadout.perks || []).filter(id => id !== p.id) });
                                } else {
                                  if (currentEnergy + (p.energy || 0) <= maxEnergy) {
                                    setLoadout({ ...loadout, perks: [...(loadout.perks || []), p.id] });
                                  }
                                }
                              }
                            }}
                            className={`group relative p-3 border-2 rounded-xl flex flex-col items-center gap-2 transition-all duration-300 ${(loadout.perks || []).includes(p.id) ? 'border-yellow-400 bg-neutral-800/80 z-10 shadow-[0_0_15px_rgba(250,204,21,0.2)]' : isUnlocked && !isLocked ? 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-600' : 'border-neutral-800 bg-neutral-900/40 opacity-70 hover:border-neutral-600'}`}
                          >
                            <div className="absolute top-1 right-1 flex items-center gap-0.5 bg-black/50 px-1 rounded text-[8px] font-bold text-yellow-400">
                              <Zap size={8} /> {p.energy}
                            </div>
                            <div className="w-12 h-12 flex items-center justify-center bg-black/50 rounded-lg shrink-0 mb-1">
                              <Icon size={24} className={(loadout.perks || []).includes(p.id) ? 'text-yellow-400' : 'text-neutral-500'} />
                            </div>
                            <span className={`font-black text-[10px] uppercase tracking-widest text-center leading-tight ${(loadout.perks || []).includes(p.id) ? 'text-yellow-400' : 'text-neutral-400'}`}>{p.name}</span>
                            <span className={`text-[8px] uppercase font-bold tracking-widest text-center opacity-70 ${(loadout.perks || []).includes(p.id) ? 'text-yellow-200' : 'text-neutral-500'}`}>{p.category}</span>
                            {!isUnlocked && !isLocked && (
                              <span className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-xl backdrop-blur-sm transition-opacity group-hover:bg-black/60">
                                <Lock size={16} className="text-neutral-400 mb-1" />
                                {deterrenceLocked ? (
                                  <span className="text-[8px] text-red-400 font-bold uppercase text-center px-1 tracking-widest">Requires Torque</span>
                                ) : hiveMindLocked ? (
                                  <span className="text-[8px] text-red-400 font-bold uppercase text-center px-1 tracking-widest">Requires Hive</span>
                                ) : acePilotLocked ? (
                                  <span className="text-[8px] text-red-400 font-bold uppercase text-center px-1 tracking-widest">Requires Viper</span>
                                ) : marksmanFocusLocked ? (
                                  <span className="text-[8px] text-red-400 font-bold uppercase text-center px-1 tracking-widest">Requires Snipe</span>
                                ) : perfectTimingLocked ? (
                                  <span className="text-[8px] text-red-400 font-bold uppercase text-center px-1 tracking-widest">Requires Goldilocks</span>
                                ) : (
                                  <span className={`text-[10px] font-bold flex items-center gap-1 tracking-widest ${canAfford ? 'text-yellow-400' : 'text-red-400'}`}>
                                    <Coins size={10}/> {p.price}
                                  </span>
                                )}
                              </span>
                            )}
                            {isLocked && <span className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-xl flex-col backdrop-blur-sm"><Lock size={20} className="text-red-500 mb-1" /><span className="text-[8px] text-red-500 font-bold uppercase text-center px-1">Locked by Synergy</span></span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Right Side: Details */}
        {tab !== 'PERK' && (
          <div className="flex-1 bg-neutral-900/80 border border-neutral-800 p-4 sm:p-6 rounded-2xl backdrop-blur-sm flex flex-col overflow-y-auto custom-scrollbar">
            {tab === 'PILOT' && (
            <>
              <div className="flex items-center gap-3 mb-4 shrink-0">
                <div className={`w-16 h-16 flex items-center justify-center bg-black/50 rounded-xl border ${pilotStars >= 4 ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'border-neutral-700 shadow-inner'} shrink-0 overflow-hidden relative`}>
                  <div className="absolute top-1 left-1 text-[10px] font-black uppercase z-10">
                    {currentPilot.tier === 'SSR' ? (
                      <span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,1)] animate-pulse">SSR</span>
                    ) : currentPilot.tier === 'SR' ? (
                      <span className="text-purple-400 drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]">SR</span>
                    ) : (
                      <span className="text-blue-400 drop-shadow-[0_0_2px_rgba(59,130,246,0.8)]">R</span>
                    )}
                  </div>
                  <div className="animate-[bounce_3s_ease-in-out_infinite]">
                    <Sprite sprite={currentPilot.sprite} scale={3} />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                    {currentPilot.name}
                  </h3>
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} size={14} className={star <= pilotStars ? 'text-yellow-400 fill-yellow-400' : 'text-neutral-700'} />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-500 uppercase font-bold tracking-widest">Elite Pilot</p>
                </div>
              </div>
              
              <p className="text-neutral-400 text-sm mb-6 leading-relaxed italic shrink-0">"{currentPilot.description}"</p>
              
              <div className="space-y-4 shrink-0 pb-4">
                <div className="bg-neutral-800/50 p-4 rounded-xl border border-neutral-700/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap size={16} className="text-yellow-400" />
                    <h4 className={`font-black uppercase text-xs tracking-widest ${currentPilot.skill.color}`}>Active Skill: {currentPilot.skill.name}</h4>
                  </div>
                  <p className="text-xs text-neutral-300 leading-snug">
                    {currentPilot.skill.description}
                    {pilotStars >= 2 && <span className="text-yellow-400 ml-1">(CD Reduced)</span>}
                    {pilotStars >= 5 && currentPilot.skill.improvedDescription && (
                      <span className="text-yellow-400 ml-1 block mt-1">
                        <span className="font-bold">AWAKENED:</span> {currentPilot.skill.improvedDescription}
                      </span>
                    )}
                  </p>
                </div>

                <div className="bg-neutral-800/50 p-4 rounded-xl border border-neutral-700/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Target size={16} className="text-cyan-400" />
                    <h4 className="text-cyan-400 font-black uppercase text-xs tracking-widest">Tactical Synergies</h4>
                  </div>
                  {pilotStars >= 1 ? (
                    <ul className="space-y-2">
                      {(currentPilot.synergies || []).map((s, i) => (
                        <li key={i} className="text-[10px] flex gap-2">
                          <span className="text-white font-black uppercase min-w-[70px]">[{s.with}]</span>
                          <span className="text-neutral-400">
                            {s.text}
                            {pilotStars >= 3 && s.improvedText && (
                              <span className="text-yellow-400 ml-1 block mt-1">
                                <span className="font-bold">IMPROVED:</span> {s.improvedText}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-xs text-neutral-500 italic flex items-center gap-2">
                      <Lock size={14} /> Synergies locked. Upgrade to 1★ to unlock.
                    </div>
                  )}
                </div>

                <div className="bg-neutral-800/50 p-4 rounded-xl border border-neutral-700/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Star size={16} className="text-yellow-400" />
                    <h4 className="text-yellow-400 font-black uppercase text-xs tracking-widest">Rank Bonuses</h4>
                  </div>
                  <ul className="space-y-1 text-[10px] font-bold uppercase tracking-wider">
                    <li className={pilotStars >= 1 ? 'text-yellow-400' : 'text-neutral-600'}>1★: Synergies Unlocked</li>
                    <li className={pilotStars >= 2 ? 'text-yellow-400' : 'text-neutral-600'}>2★: Active Skill CD Reduced</li>
                    <li className={pilotStars >= 3 ? 'text-yellow-400' : 'text-neutral-600'}>3★: Synergies Improved</li>
                    <li className={pilotStars >= 4 ? 'text-yellow-400' : 'text-neutral-600'}>4★: All Stats +5%</li>
                    <li className={pilotStars >= 5 ? 'text-yellow-400' : 'text-neutral-600'}>5★: Enhanced Skill & Visuals</li>
                  </ul>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-neutral-800 shrink-0">
                {!progress.unlockedPilots.includes(currentPilot.id) ? (
                  currentPilot.tier === 'SSR' || currentPilot.id === 'Viper' || currentPilot.id === 'Goldilocks' ? (
                    <button
                      onClick={() => setScreen('GACHA')}
                      className="w-full py-3 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 bg-purple-600 text-white hover:bg-purple-500 shadow-[0_0_15px_rgba(147,51,234,0.4)]"
                    >
                      Go to Gacha
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (progress.coins >= currentPilot.price) {
                          setProgress((prev: any) => ({
                            ...prev,
                            coins: prev.coins - currentPilot.price,
                            unlockedPilots: [...prev.unlockedPilots, currentPilot.id]
                          }));
                          setLoadout({ ...loadout, pilot: currentPilot.id as any });
                          setPreviewPilot(null);
                        }
                      }}
                      disabled={progress.coins < currentPilot.price}
                      className={`w-full py-3 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${progress.coins >= currentPilot.price ? 'bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.3)]' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'}`}
                    >
                      <span>Unlock Pilot</span>
                      <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded">
                        <Coins size={16} />
                        <span>{currentPilot.price}</span>
                      </div>
                    </button>
                  )
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Pilot Rank</span>
                      <span className="text-xs font-bold text-yellow-400 uppercase tracking-widest">
                        {pilotStars < 5 ? `${pilotShards} / ${nextStarCost} Shards` : 'MAX RANK'}
                      </span>
                    </div>
                    {pilotStars < 5 && (
                      <div className="mb-2 text-center bg-neutral-800/50 py-1.5 rounded-lg border border-neutral-700/50">
                        <span className="text-[10px] uppercase font-black tracking-widest text-neutral-500">Next Rank: </span>
                        <span className="text-[10px] uppercase font-black tracking-widest text-green-400">
                          {pilotStars === 0 && "1★: Synergies Unlocked"}
                          {pilotStars === 1 && "2★: Active Skill CD Reduced"}
                          {pilotStars === 2 && "3★: Synergies Improved"}
                          {pilotStars === 3 && "4★: All Stats +5%"}
                          {pilotStars === 4 && "5★: Enhanced Skill & Visuals"}
                        </span>
                      </div>
                    )}
                    <button
                      onClick={handleUpgradePilot}
                      disabled={!canUpgradePilot}
                      className={`w-full py-3 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                        pilotStars >= 5 ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed' :
                        canUpgradePilot ? 'bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.3)]' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                      }`}
                    >
                      {pilotStars >= 5 ? 'Max Rank Reached' : 'Upgrade Pilot'}
                    </button>
                  </>
                )}
              </div>
            </>
          )}

            {tab === 'PLANE' && (
              <>
                <div className="h-40 bg-neutral-900 rounded-2xl mb-6 flex items-center justify-center relative overflow-hidden border-2 border-orange-500/30 shrink-0 shadow-inner">
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-orange-900/20 to-transparent pointer-events-none"></div>
                  <div className="drop-shadow-[0_0_20px_rgba(249,115,22,0.4)] animate-bounce-slow z-10">
                    <Sprite sprite={currentPlane.sprite} scale={6} level={effectiveLevel} />
                  </div>
                </div>

                <div className="flex justify-between items-center mb-4 shrink-0 relative z-10">
                  <div className="flex flex-col">
                    <h3 className={`text-3xl font-black uppercase tracking-widest flex items-center gap-2 drop-shadow-md ${currentPlane.color}`}>
                      {currentPlane.name} 
                      <span className={`text-xs font-black uppercase px-2 py-0.5 rounded border ${currentPlane.tier === 'SSR' ? 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10 animate-pulse shadow-[0_0_10px_rgba(250,204,21,0.5)]' : currentPlane.tier === 'SR' ? 'text-purple-400 border-purple-500/50 bg-purple-500/10' : 'text-blue-400 border-blue-500/50 bg-blue-500/10'}`}>
                        {currentPlane.tier}
                      </span>
                    </h3>
                    <div className="flex gap-1.5 mt-1.5">
                      {[1, 2, 3, 4, 5].map(star => (
                        <div key={star} className={`relative w-5 h-5 flex items-center justify-center ${star <= planeTalent ? 'ring-1 ring-purple-500/50 rounded-full bg-purple-900/20' : ''}`}>
                          <Star size={16} className={star <= planeLevel ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]' : 'text-neutral-700'} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <button 
                    className="p-3 bg-neutral-800/80 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors border border-neutral-700"
                    onClick={() => setShowAdvancedStats(!showAdvancedStats)}
                  >
                    <Info size={20} />
                  </button>
                </div>

                {currentPlane.special && (
                  <p className="text-sm italic mb-6 shrink-0 relative z-10 border-l-2 border-orange-500 pl-3 bg-orange-900/10 py-2 text-neutral-300">{currentPlane.special}</p>
                )}

                <div className="bg-neutral-900/80 p-4 rounded-2xl border border-neutral-700/50 shadow-inner shrink-0 mb-6 relative z-10">
                  <div className="flex items-center gap-2 mb-3 border-b border-neutral-800 pb-2">
                    <Star size={18} className="text-purple-400" />
                    <h4 className="text-purple-400 font-black uppercase text-sm tracking-widest">Talent Bonuses</h4>
                  </div>
                  <ul className="space-y-2 text-xs font-bold uppercase tracking-wider">
                    <li className={planeTalent >= 1 ? 'text-purple-400 drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]' : 'text-neutral-600'}>1★: -Spread, +5% Fire Rate</li>
                    <li className={planeTalent >= 2 ? 'text-purple-400 drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]' : 'text-neutral-600'}>2★: +1 Armor at start</li>
                    <li className={planeTalent >= 3 ? 'text-purple-400 drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]' : 'text-neutral-600'}>3★: +10% EXP Gain</li>
                    <li className={planeTalent >= 4 ? 'text-purple-400 drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]' : 'text-neutral-600'}>4★: Improved Bullet Design</li>
                    <li className={planeTalent >= 5 ? 'text-purple-400 drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]' : 'text-neutral-600'}>
                      5★: {currentPlane.passiveName || 'Awakened Passive'}
                      {currentPlane.passiveDesc && (
                        <span className="block text-[10px] mt-1 opacity-80 normal-case tracking-normal font-normal bg-purple-900/20 p-2 rounded-lg border border-purple-500/30">
                          {currentPlane.passiveDesc}
                        </span>
                      )}
                    </li>
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-3 shrink-0 pb-4">
                  <DiscreteStatBar icon={<Heart size={12} />} label="Hull" 
                    value={currentPlane.stats.maxHealth + Math.min(currentPlane.stats.maxHealth, Math.floor((effectiveLevel - 1) / 3))} 
                    nextValue={(!isMaxLevel || planeTalent < 5) ? currentPlane.stats.maxHealth + Math.min(currentPlane.stats.maxHealth, Math.floor((effectiveLevel) / 3)) : undefined}
                    max={10} />
                  <StatBar icon={<Crosshair size={12} />} label="Atk" 
                    value={(currentPlane.stats.damage * (1 + (effectiveLevel - 1) * 0.12)).toFixed(1)} 
                    nextValue={(!isMaxLevel || planeTalent < 5) ? (currentPlane.stats.damage * (1 + (effectiveLevel) * 0.12)).toFixed(1) : undefined}
                    max={10} />
                  <StatBar icon={<Zap size={12} />} label="Rate" 
                    value={(60 / (currentPlane.stats.fireRate / (1 + (effectiveLevel - 1) * 0.05) * (planeTalent >= 1 ? 0.95 : 1))).toFixed(1)} 
                    nextValue={(!isMaxLevel || planeTalent < 5) ? (60 / (currentPlane.stats.fireRate / (1 + (effectiveLevel) * 0.05) * (planeTalent >= 1 ? 0.95 : 1))).toFixed(1) : undefined}
                    max={30} />
                  <StatBar icon={<FastForward size={12} />} label="Spd" 
                    value={(currentPlane.stats.moveSpeed * (1 + (effectiveLevel - 1) * 0.02)).toFixed(1)} 
                    nextValue={(!isMaxLevel || planeTalent < 5) ? (currentPlane.stats.moveSpeed * (1 + (effectiveLevel) * 0.02)).toFixed(1) : undefined}
                    max={10} />
                </div>

                {showAdvancedStats && (
                  <div className="mt-2 pt-4 border-t border-neutral-800 grid grid-cols-2 gap-4 shrink-0 pb-4">
                    <div className="flex justify-between text-[10px] uppercase font-black tracking-widest">
                      <span className="text-neutral-500">Multishot</span>
                      <div className="flex items-center gap-1">
                        <span className="text-white">{currentPlane.stats.multishot + Math.floor((effectiveLevel - 1) / 3)}</span>
                        {(!isMaxLevel || planeTalent < 5) && (currentPlane.stats.multishot + Math.floor((effectiveLevel) / 3)) !== (currentPlane.stats.multishot + Math.floor((effectiveLevel - 1) / 3)) && (
                          <><span className="text-neutral-500">→</span><span className="text-green-400">{currentPlane.stats.multishot + Math.floor((effectiveLevel) / 3)}</span></>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] uppercase font-black tracking-widest">
                      <span className="text-neutral-500">Crit</span>
                      <div className="flex items-center gap-1">
                        <span className="text-white">{((currentPlane.stats.criticalChance + (effectiveLevel - 1) * 0.03) * 100).toFixed(0)}%</span>
                        {(!isMaxLevel || planeTalent < 5) && (
                          <><span className="text-neutral-500">→</span><span className="text-green-400">{((currentPlane.stats.criticalChance + (effectiveLevel) * 0.03) * 100).toFixed(0)}%</span></>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] uppercase font-black tracking-widest">
                      <span className="text-neutral-500">Evasion</span>
                      <div className="flex items-center gap-1">
                        <span className="text-white">{((currentPlane.stats.evasion + (effectiveLevel - 1) * 0.015) * 100).toFixed(0)}%</span>
                        {(!isMaxLevel || planeTalent < 5) && (
                          <><span className="text-neutral-500">→</span><span className="text-green-400">{((currentPlane.stats.evasion + (effectiveLevel) * 0.015) * 100).toFixed(0)}%</span></>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] uppercase font-black tracking-widest">
                      <span className="text-neutral-500">B.Speed</span>
                      <div className="flex items-center gap-1">
                        <span className="text-white">{(currentPlane.stats.bulletSpeed * (1 + (effectiveLevel - 1) * 0.02)).toFixed(1)}</span>
                        {(!isMaxLevel || planeTalent < 5) && (
                          <><span className="text-neutral-500">→</span><span className="text-green-400">{(currentPlane.stats.bulletSpeed * (1 + (effectiveLevel) * 0.02)).toFixed(1)}</span></>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-auto pt-4 border-t border-neutral-800 shrink-0 flex flex-col gap-3">
                  {!progress.unlockedPlanes.includes(currentPlane.id) ? (
                    currentPlane.tier === 'SSR' || currentPlane.id === 'Snipe' ? (
                      <button
                        onClick={() => setScreen('GACHA')}
                        className="w-full py-4 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 bg-purple-600 text-white hover:bg-purple-500 shadow-[0_0_20px_rgba(147,51,234,0.4)] hover:shadow-[0_0_30px_rgba(147,51,234,0.6)] hover:-translate-y-0.5"
                      >
                        Go to Gacha
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          if (progress.coins >= currentPlane.price) {
                            setProgress((prev: any) => ({
                              ...prev,
                              coins: prev.coins - currentPlane.price,
                              unlockedPlanes: [...prev.unlockedPlanes, currentPlane.id]
                            }));
                            setLoadout({ ...loadout, plane: currentPlane.id as any });
                            setPreviewPlane(null);
                          }
                        }}
                        disabled={progress.coins < currentPlane.price}
                        className={`w-full py-4 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${progress.coins >= currentPlane.price ? 'bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:shadow-[0_0_30px_rgba(234,179,8,0.5)] hover:-translate-y-0.5' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'}`}
                      >
                        <span>Unlock Plane</span>
                        <div className="flex items-center gap-1 bg-black/20 px-3 py-1 rounded-lg border border-black/10">
                          <Coins size={18} />
                          <span>{currentPlane.price}</span>
                        </div>
                      </button>
                    )
                  ) : (
                    <>
                      <div className="flex justify-between px-1 mb-1 gap-3">
                        <div className="flex-1 text-center bg-neutral-900 py-2 rounded-lg border border-neutral-700 shadow-inner">
                          {!isMaxLevel ? (
                            <div className="text-[10px] uppercase font-black tracking-widest text-green-400 drop-shadow-[0_0_2px_rgba(74,222,128,0.8)]">
                              Next Lvl: +Stats
                            </div>
                          ) : (
                            <div className="text-[10px] uppercase font-black tracking-widest text-neutral-500">
                              Max Level
                            </div>
                          )}
                        </div>
                        <div className="flex-1 text-center bg-neutral-900 py-2 rounded-lg border border-neutral-700 shadow-inner">
                          {planeTalent < 5 ? (
                            <div className="text-[10px] uppercase font-black tracking-widest text-purple-400 truncate px-2 drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]" title={
                              planeTalent === 0 ? '1★: -Spread, +5% Fire Rate' :
                              planeTalent === 1 ? '2★: +1 Armor at start' :
                              planeTalent === 2 ? '3★: +10% EXP Gain' :
                              planeTalent === 3 ? '4★: Improved Bullet Design' :
                              `5★: ${currentPlane.passiveName || 'Awakened Passive'}`
                            }>
                              Next: {
                                planeTalent === 0 ? '-Spread, +5% Rate' :
                                planeTalent === 1 ? '+1 Armor' :
                                planeTalent === 2 ? '+10% EXP Gain' :
                                planeTalent === 3 ? 'Improved Bullets' :
                                currentPlane.passiveName || 'Awakened Passive'
                              }
                            </div>
                          ) : (
                            <div className="text-[10px] uppercase font-black tracking-widest text-neutral-500">
                              Max Talent
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button
                          disabled={isMaxLevel || progress.coins < upgradeCost}
                          onClick={handleUpgrade}
                          className={`flex-1 py-3.5 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all text-xs ${
                            isMaxLevel
                              ? 'bg-yellow-500/10 text-yellow-500/50 border border-yellow-500/20 cursor-not-allowed'
                              : progress.coins >= upgradeCost 
                                ? 'bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] hover:shadow-[0_0_25px_rgba(250,204,21,0.5)] hover:-translate-y-0.5' 
                                : 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700'
                          }`}
                        >
                          <span>{isMaxLevel ? 'Max Level' : 'Upgrade'}</span>
                          {!isMaxLevel && (
                            <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg border border-black/10">
                              <Coins size={14} />
                              <span>{upgradeCost}</span>
                            </div>
                          )}
                        </button>
                        <button
                          disabled={!canUpgradePlaneTalent}
                          onClick={handleUpgradePlaneTalent}
                          className={`flex-1 py-3.5 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all text-xs ${
                            planeTalent >= 5
                              ? 'bg-purple-500/10 text-purple-500/50 border border-purple-500/20 cursor-not-allowed'
                              : canUpgradePlaneTalent 
                                ? 'bg-purple-500 text-white hover:bg-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.5)] hover:-translate-y-0.5' 
                                : 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700'
                          }`}
                        >
                          <span>{planeTalent >= 5 ? 'Max Talent' : 'Talent'}</span>
                          {planeTalent < 5 && (
                            <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg border border-black/10">
                              <Star size={14} className="text-purple-400" />
                              <span>{planeShards}/{nextPlaneTalentCost}</span>
                            </div>
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {tab === 'PERK' && (
        <div className="w-full mt-4 bg-neutral-900/80 border border-neutral-700/50 p-5 rounded-2xl shrink-0 shadow-inner">
          <div className="flex items-center justify-between mb-4 border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 flex items-center justify-center bg-black/50 rounded-xl border border-neutral-700 shadow-inner">
                {(() => {
                  const Icon = PERK_ICONS[focusedPerk.id] || Star;
                  return <Icon size={28} className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" />;
                })()}
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-widest drop-shadow-md">{focusedPerk.name}</h3>
                <p className="text-[10px] text-neutral-400 uppercase font-bold tracking-widest mt-1">{focusedPerk.category} Perk - <span className="text-cyan-400">{focusedPerk.energy} Energy</span></p>
              </div>
            </div>
            {!(progress.unlockedPerks.includes(focusedPerk.id) || (focusedPerk.id === 'ace_pilot' && progress.unlockedPilots.includes('Viper')) || (focusedPerk.id === 'marksman_focus' && progress.unlockedPlanes.includes('Snipe')) || (focusedPerk.id === 'perfect_timing' && progress.unlockedPilots.includes('Goldilocks'))) && !(focusedPerk.id === 'mass_production' && currentPilot.id === 'Torque' && currentPlane.id === 'Interceptor') && (
              focusedPerk.id === 'deterrence' && !progress.unlockedPilots.includes('Torque') ? (
                <div className="px-4 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest bg-neutral-900 text-red-400 border border-red-500/30 flex items-center gap-2 shadow-inner">
                  <Lock size={14} />
                  <span>Unlock by acquiring Torque</span>
                </div>
              ) : focusedPerk.id === 'hive_mind' && !progress.unlockedPlanes.includes('Hive') ? (
                <div className="px-4 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest bg-neutral-900 text-red-400 border border-red-500/30 flex items-center gap-2 shadow-inner">
                  <Lock size={14} />
                  <span>Unlock by acquiring Hive</span>
                </div>
              ) : focusedPerk.id === 'ace_pilot' && !progress.unlockedPilots.includes('Viper') ? (
                <div className="px-4 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest bg-neutral-900 text-red-400 border border-red-500/30 flex items-center gap-2 shadow-inner">
                  <Lock size={14} />
                  <span>Unlock by acquiring Viper</span>
                </div>
              ) : focusedPerk.id === 'marksman_focus' && !progress.unlockedPlanes.includes('Snipe') ? (
                <div className="px-4 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest bg-neutral-900 text-red-400 border border-red-500/30 flex items-center gap-2 shadow-inner">
                  <Lock size={14} />
                  <span>Unlock by acquiring Snipe</span>
                </div>
              ) : focusedPerk.id === 'perfect_timing' && !progress.unlockedPilots.includes('Goldilocks') ? (
                <div className="px-4 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest bg-neutral-900 text-red-400 border border-red-500/30 flex items-center gap-2 shadow-inner">
                  <Lock size={14} />
                  <span>Unlock by acquiring Goldilocks</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (progress.coins >= focusedPerk.price) {
                      setProgress((prev: any) => ({
                        ...prev,
                        coins: prev.coins - focusedPerk.price,
                        unlockedPerks: [...prev.unlockedPerks, focusedPerk.id]
                      }));
                    }
                  }}
                  disabled={progress.coins < focusedPerk.price}
                  className={`px-5 py-2.5 rounded-xl font-black uppercase text-xs tracking-widest transition-all flex items-center gap-2 ${progress.coins >= focusedPerk.price ? 'bg-yellow-500 text-black hover:bg-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.3)] hover:-translate-y-0.5' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700'}`}
                >
                  <span>Unlock</span>
                  <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg border border-black/10">
                    <Coins size={14} />
                    <span>{focusedPerk.price}</span>
                  </div>
                </button>
              )
            )}
          </div>
          <p className="text-sm text-neutral-300 leading-relaxed bg-black/20 p-3 rounded-xl border border-neutral-800/50">{focusedPerk.desc}</p>
        </div>
      )}
      </div>

      <button
        onClick={() => setScreen('MENU')}
        className="mt-6 w-full py-4 text-sm font-black uppercase tracking-[0.3em] text-white bg-neutral-900 border border-neutral-700 rounded-xl hover:bg-white hover:text-black transition-all duration-300 shadow-xl shrink-0"
      >
        Confirm Selection
      </button>

      {/* Intel Info Modal */}
      {showIntelInfo && (
        <IntelInfoModal progress={progress} onClose={() => setShowIntelInfo(false)} />
      )}
    </div>
  );
}

function StatBar({ icon, label, value, nextValue, max }: { icon: ReactNode, label: string; value: string | number; nextValue?: string | number; max: number }) {
  const percentage = Math.min(100, (Number(value) / max) * 100);
  const nextPercentage = nextValue !== undefined ? Math.min(100, (Number(nextValue) / max) * 100) : percentage;
  
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
        <div className="flex items-center gap-1 text-neutral-500">
          {icon}
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-white">{value}</span>
          {nextValue !== undefined && nextValue !== value && (
            <>
              <span className="text-neutral-500">→</span>
              <span className="text-green-400">{nextValue}</span>
            </>
          )}
        </div>
      </div>
      <div className="h-1 bg-neutral-800 rounded-full overflow-hidden relative">
        {nextValue !== undefined && nextValue !== value && (
          <div 
            className="absolute top-0 left-0 h-full bg-green-400/50 transition-all duration-500" 
            style={{ width: `${nextPercentage}%` }}
          ></div>
        )}
        <div 
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-neutral-600 to-white transition-all duration-500 relative z-10" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}

function DiscreteStatBar({ icon, label, value, nextValue, max }: { icon: ReactNode, label: string; value: number; nextValue?: number; max: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
        <div className="flex items-center gap-1 text-neutral-500">
          {icon}
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-white">{value}</span>
          {nextValue !== undefined && nextValue !== value && (
            <>
              <span className="text-neutral-500">→</span>
              <span className="text-green-400">{nextValue}</span>
            </>
          )}
        </div>
      </div>
      <div className="flex gap-[2px] h-1">
        {Array.from({ length: max }).map((_, i) => {
          let bgClass = 'bg-neutral-800';
          if (i < value) bgClass = 'bg-white';
          else if (nextValue !== undefined && i < nextValue) bgClass = 'bg-green-400';
          
          return (
            <div 
              key={i} 
              className={`flex-1 rounded-full ${bgClass}`}
            ></div>
          );
        })}
      </div>
    </div>
  );
}

