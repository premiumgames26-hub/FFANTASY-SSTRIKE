import { useEffect, useRef, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Play, Settings, LogOut, Shield, Zap, Crosshair, Heart, FastForward, Star, Info } from 'lucide-react';
import { ScreenState, AppSettings, PlayerLoadout } from '../types';
import { PERKS, PILOTS, PLANES } from './Loadout';
import { GENESIS_STATS, INTERCEPTOR_STATS, BETA_STATS, PHOENIX_STATS, VOLT_STATS, SHREDDER_STATS, STALKER_STATS, BOOMERANG_STATS, HIVE_STATS, SNIPE_STATS, SKILLS, Skill } from '../constants';
import { SPRITES, COLORS, Sprite } from './Sprite';
import { audioManager } from '../lib/audio';

const getRarity = (loadout: PlayerLoadout) => {
  const r = Math.random();
  const mythicChance = loadout.perks.includes('destiny_hack') ? 0.10 : 0.01;
  if (r < mythicChance) return 'Mythical';
  if (r < mythicChance + 0.04) return 'Epic';
  if (r < mythicChance + 0.19) return 'Rare';
  if (r < mythicChance + 0.49) return 'Uncommon';
  return 'Common';
};

const getSkillOptions = (level: number, loadout: PlayerLoadout, count: number = 3, forceRarity?: string, perkState?: any, pilotStars: number = 0) => {
  const options: Skill[] = [];
  while (options.length < count) {
    let rarity = forceRarity || getRarity(loadout);
    if (pilotStars >= 1 && loadout.pilot === 'Elara' && loadout.plane === 'Genesis' && level === 2 && !forceRarity) {
      rarity = pilotStars >= 3 ? 'Mythical' : 'Epic';
    }
    const available = SKILLS.filter(s => s.rarity === rarity);
    const skill = available[Math.floor(Math.random() * available.length)];
    if (!options.find(o => o.id === skill.id)) {
      options.push(skill);
    }
  }
  
  if (loadout.perks.includes('god_tier_calibration') && loadout.plane === 'Genesis' && perkState && !perkState.godTierUsed) {
    const epicIndex = options.findIndex(o => o.rarity === 'Epic');
    if (epicIndex !== -1) {
      const mythics = SKILLS.filter(s => s.rarity === 'Mythical' && !options.find(o => o.id === s.id));
      if (mythics.length > 0) {
        options[epicIndex] = mythics[Math.floor(Math.random() * mythics.length)];
      }
    }
  }
  
  return options;
};

type GameState = {
  status: 'STARTING' | 'PLAYING' | 'BOSS_WARNING' | 'BOSS_FIGHT' | 'STAGE_CLEAR' | 'GAMEOVER' | 'VICTORY' | 'LEVEL_UP' | 'PAUSED';
  previousStatus?: 'STARTING' | 'PLAYING' | 'BOSS_WARNING' | 'BOSS_FIGHT' | 'STAGE_CLEAR' | 'GAMEOVER' | 'VICTORY' | 'LEVEL_UP' | 'PAUSED';
  stage: number;
  skillsToChoose: number;
  frame: number;
  score: number;
  lives: number;
  level: number;
  exp: number;
  expNext: number;
  screenShake: number;
  hits: number;
  player: { x: number; y: number; cooldown: number; invuln: number; targetX: number; targetY: number; skillActive: number; skillCooldown: number; lastSpace: number; burstLeft: number; burstCooldown: number; pointerDownX?: number; pointerDownY?: number; shipDownX?: number; shipDownY?: number; lastX?: number; lastY?: number; lastHitEnemyId?: number; consecutiveHits?: number; trail?: {x: number, y: number}[]; momentum?: number; lastDirX?: number; lastDirY?: number; stationaryTimer?: number };
  keys: Record<string, boolean>;
  bullets: { x: number; y: number; startX: number; startY: number; vx: number; vy: number; color: string; size: number; isEnemy: boolean; maxDistance: number; damage: number; homing?: boolean; pierce?: number; isPlasma?: boolean; isFire?: boolean; isElectric?: boolean; isBlackHole?: boolean; isMeteor?: boolean; opacity?: number; planeType?: 'Genesis' | 'Interceptor' | 'Beta' | 'Phoenix' | 'Volt' | 'Shredder' | 'Stalker' | 'Boomerang' | 'Hive' | 'Snipe'; isCrit?: boolean; isRicochet?: boolean; isLaser?: boolean; isMissile?: boolean; isBoomerang?: boolean; hitEnemies?: number[]; boomerangTimer?: number; orbitCenterX?: number; orbitCenterY?: number; hasHitEnemy?: boolean; hasMissedPlayer?: boolean; missedPlayerTimer?: number; ricochetFrom?: { x: number; y: number }; isChainReaction?: boolean; life?: number; isWiggling?: boolean; wiggleOffset?: number; ricochetCount?: number; isMainLine?: boolean; isFalconSkill?: boolean; isOverchargePlasma?: boolean; delayTimer?: number }[];
  enemies: { id: number; x: number; y: number; type: 'scout' | 'fighter' | 'heavy' | 'drone' | 'cruiser' | 'stealth' | 'vanguard' | 'sentinel' | 'destroyer'; hp: number; vx: number; vy: number; timer: number; maxHp: number; sizeScale: number; isPowerup?: boolean; slowTimer?: number; freezeTimer?: number; consecutiveHits?: number; knockbackTimer?: number; knockbackDamage?: number; lastHp?: number; hitTimer?: number; hasBeenFrozen?: boolean; markedTimer?: number }[];
  orbs: { x: number; y: number; type: 'EXP' | 'HP' | 'PWR_MULTI' | 'PWR_ALLY' | 'PWR_DMG' | 'PWR_ATK_SPD' | 'PWR_MOVE_SPD' | 'PWR_SHIELD' | 'PWR_BOMB' | 'PWR_CRIT' | 'PWR_MAGNET' | 'PWR_FREEZE' | 'PWR_TIME_STOP' | 'PWR_GOD_MODE'; vy: number }[];
  powerups: {
    multishot: number;
    multishotTimer: number;
    allies: number;
    damage: number;
    damageTimer: number;
    fireRateMult: number;
    fireRateTimer: number;
    moveSpeed: number;
    moveSpeedTimer: number;
    crit: number;
    critTimer: number;
    magnetTimer: number;
    freezeTimer: number;
    shieldTimer: number;
  };
  particles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number; text?: string; isFire?: boolean }[];
  blasts: { x: number; y: number; radius: number; maxRadius: number; color: string; opacity: number }[];
  touchRipples: { x: number; y: number; life: number; maxLife: number; color: string }[];
  clouds: { x: number; y: number; speed: number; size: number; opacity: number }[];
  stars: { x: number; y: number; size: number; speed: number; color: string }[];
  shootingStars: { x: number; y: number; length: number; speed: number; angle: number; life: number; maxLife: number }[];
  nebulas: { x: number; y: number; radius: number; r: number; g: number; b: number; speed: number }[];
  asteroids: { x: number; y: number; size: number; speed: number; rot: number; rotSpeed: number; points: number[] }[];
  boss: { x: number; y: number; hp: number; maxHp: number; timer: number; sizeScale: number; slowTimer?: number; freezeTimer?: number; type: 'standard' | 'dreadnought' | 'annihilator' | 'behemoth' | 'corsair' | 'void_ray' | 'star_eater' | 'nebula_serpent' | 'gravity_core' | 'plasma_titan' | 'chronos_guard' | 'the_singularity'; isTwin?: boolean; x2?: number; y2?: number; hp2?: number; maxHp2?: number; dead1?: boolean; dead2?: boolean; consecutiveHits?: number; type2?: 'standard' | 'dreadnought' | 'annihilator' | 'behemoth' | 'corsair' | 'void_ray' | 'star_eater' | 'nebula_serpent' | 'gravity_core' | 'plasma_titan' | 'chronos_guard' | 'the_singularity'; sizeScale2?: number; lastHp?: number; hitTimer?: number; lastHp2?: number; hitTimer2?: number; knockbackTimer?: number; knockbackDamage?: number; hasBeenFrozen?: boolean; hasBeenFrozen2?: boolean; invulnTimer?: number; hasTriggeredInvuln?: boolean; invulnTimer2?: number; hasTriggeredInvuln2?: boolean; markedTimer?: number; markedTimer2?: number; } | null;
  miniGenesis?: { x: number; y: number; cooldown: number; targetX?: number; targetY?: number };
  powerupAllies: { x: number; y: number }[];
  levelUpOptions: Skill[];
  selectedSkillIndex?: number;
  skillAnimationTimer?: number;
  levelUpSource?: 'LEVEL' | 'PHOENIX' | 'VANGUARD';
  acquiredSkills: Skill[];
  pendingAnvilForge?: { remove: string[], add: Skill };
  isBossRush: boolean;
  isEndless: boolean;
  intelDropped: number;
  bossRushIndex: number;
  bossRushStartTime: number;
  bossRushTime: number;
  endlessTime: number;
  sandboxDamageHistory: { frame: number; damage: number }[];
  sandboxDps: number;
  sandboxMode: 'BOSS' | 'ENEMY' | 'NONE';
  sandboxTotalDamage: number;
  devOptions?: { openAllStages: boolean };
  activePointerId: number | null;
  skills: {
      armor: number;
      maxArmor: number;
      critDamageMult: number;
      heartDropChance: number;
      pierceCount: number;
      heatSeekingHits: number;
      deflectorShield: { active: boolean, hitsLeft: number, regenTimer: number };
      wingmanDrones: boolean;
      wingmanAllyCount: number;
      explosiveMunitions: boolean;
      timeWarpTimer: number;
      timeWarpCooldown: number;
      plasmaWave: boolean;
      orbitalStrikeTimer: number;
      orbitalStrikeX: number;
      hiveFormation?: 'orbit' | 'phalanx';
      hiveFormationCooldown?: number;
      phoenixHearts: number;
      blackHoles: { x: number; y: number; timer: number; radius: number; suckedBullets?: number }[];
      hasBlackHole: boolean;
      implosionActive: number;
      disintegrateActive: number;
      scorchedTrails: { x: number; y?: number; timer: number; isBurnZone?: boolean; radius?: number; damage?: number; angle?: number }[];
      activeLasers: { x: number; y: number; angle: number; color: string; width: number; damage: number; isCrit: boolean; pierce: number; length: number }[];
      activeTethers: { x1: number; y1: number; x2: number; y2: number; color: string }[];
      meteorChannelTimer: number;
      meteorTarget: { x: number; y: number } | null;
      betaShieldActive: boolean;
      betaShieldCooldown: number;
      betaMiniImplosionCooldown: number;
      bertoGenesisCooldown: number;
      kiraVoltCooldown: number;
      shredderDamageDealt: number;
      boomerangStacks: number;
      kineticMeter: number;
      vampiricKills?: number;
      leechSeedBonus: number;
      chainLightning: boolean;
      glassCannon: boolean;
      shrapnel: boolean;
      frostBullets: boolean;
      divineShield: boolean;
      berserkerRage: boolean;
      divineIntervention: boolean;
      gravityWell: boolean;
      gravityWellTimer: number;
      chainReaction: boolean;
      unstableCore: boolean;
      nanoRepairTimer: number;
      bloodThirstTimer?: number;
      nanoRepair?: boolean;
      bertoNextAttackImplosion?: number;
      kuduruyLaserActive?: boolean;
      kiraRicochetReady?: boolean;
      phoenixRevived?: boolean;
      betaSpeedBoost?: number;
      tornado: { active: boolean, timer: number, collectedBullets: any[] };
      perfectCatchCooldown: number;
      perfectCatchReady: boolean;
      falconLaserSights?: number;
      falconMissilesQueue?: { count: number, dmg: number, timer: number };
      elaraPortal?: { x: number, y: number, timer: number };
      carePackage?: { x: number, y: number, timer: number };
      meteorQueue?: { count: number, timer: number };
      torqueCopy?: { x: number, y: number, timer: number, statsMult: number, cooldown: number, overloadTimer?: number };
      torqueDrones?: { x: number, y: number, timer: number, cooldown: number }[];
      viperStoredSkills?: number;
      viperPerfectFlipTimer?: number;
      viperMaxSkillActive?: number;
      viperGenesisBonus?: number;
      genesisSpin?: boolean;
      genesisSpinTimer?: number;
      snipeNextCrit?: boolean;
      snipeNextCritPierce?: number;
      goldilocksZone?: { x: number, y: number, radius: number, thickness: number, timer: number, awakened: boolean };
      goldilocksGenesisZone?: { x: number, y: number, timer: number, radius: number, threshold: number, active: boolean };
    };
  perkState: {
    rerolls: number;
    untouchableTimer: number;
    untouchableStacks: number;
    daredevilTimer: number;
    daredevilCooldown: number;
    lastStandActive: boolean;
    sawKills: number;
    eventHorizonBoost: number;
    eventHorizonDamageAdded: number;
    eventHorizonTimer: number;
    scavengerInvuln: number;
    massProductionUsed: Record<string, boolean>;
    godTierUsed: boolean;
    silentReaperExtension: number;
    shredderKiraExtension: number;
    comboStrikeMeter: number;
    comboStrikeHitThisFrame: boolean;
  };
  stats: typeof GENESIS_STATS;
};

const BOSS_SEQUENCE: Array<'standard' | 'dreadnought' | 'annihilator' | 'behemoth' | 'corsair' | 'void_ray' | 'star_eater' | 'nebula_serpent' | 'gravity_core' | 'plasma_titan' | 'chronos_guard' | 'the_singularity'> = [
  'standard', 'standard', 'dreadnought', 'annihilator', 'behemoth',
  'corsair', 'corsair', 'void_ray', 'void_ray', 'star_eater',
  'nebula_serpent', 'gravity_core', 'plasma_titan', 'chronos_guard', 'the_singularity'
];

const getSkillCooldown = (pilot: string, perks: string[], pilotStars: number) => {
  let cd = 1000;
  if (pilot === 'Eva') cd = 1500;
  else if (pilot === 'Elara') cd = perks.includes('strategic_mastermind') ? 1800 : 2100;
  else if (pilot === 'Berto') cd = 1800;
  else if (pilot === 'Sam') cd = 1800;
  else if (pilot === 'Kuduruy') cd = 1920;
  else if (pilot === 'Kira') cd = 3000;
  else if (pilot === 'Falcon') cd = 1500;
  else if (pilot === 'Gale') cd = 1800;
  else if (pilot === 'Torque') cd = 1800;
  else if (pilot === 'Viper') cd = 480; // 8 seconds
  else if (pilot === 'Goldilocks') cd = perks.includes('perfect_timing') ? 1380 : 1680; // 23 seconds or 28 seconds

  if (pilotStars >= 2) {
    cd = Math.floor(cd * 0.8); // 20% reduction
  }
  return cd;
};

export default function Game({ 
  setScreen, 
  settings, 
  loadout, 
  isBossRush = false, 
  isEndless = false,
  isSandbox = false,
  stage = 1,
  onStageClear,
  onRunEnd,
  devOptions,
  progress,
  setShowSettings,
  intelLimitRemaining
}: { 
  setScreen: (s: ScreenState) => void; 
  settings: AppSettings; 
  loadout: PlayerLoadout; 
  isBossRush?: boolean; 
  isEndless?: boolean;
  isSandbox?: boolean;
  stage?: number;
  onStageClear?: (stage: number, stars: number) => void;
  onRunEnd?: (score: number, intelDropped?: number, isVictory?: boolean) => void;
  devOptions?: { openAllStages: boolean };
  progress?: any;
  setShowSettings?: (show: boolean) => void;
  intelLimitRemaining?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const joystickRef = useRef({ active: false, originX: 0, originY: 0, currentX: 0, currentY: 0, identifier: -1 });
  const stickRef = useRef<HTMLDivElement>(null);
  const pilotStars = progress?.pilotStars?.[loadout.pilot] || 0;

  const [isPaused, setIsPaused] = useState(false);
  const [showAnvil, setShowAnvil] = useState(false);
  const [anvilSlot1, setAnvilSlot1] = useState<Skill | null>(null);
  const [anvilSlot2, setAnvilSlot2] = useState<Skill | null>(null);
  const [draggedSkill, setDraggedSkill] = useState<{skill: Skill, index: number} | null>(null);
  const [localRipples, setLocalRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [sandboxModeUI, setSandboxModeUI] = useState<'BOSS' | 'ENEMY' | 'NONE'>('BOSS');
  const [isLoading, setIsLoading] = useState(true);
  const [loadingTimeLeft, setLoadingTimeLeft] = useState(5);
  const [currentTip, setCurrentTip] = useState('');

  useEffect(() => {
    const tips = [
      // GENERAL TIPS
      "The healthbar is a resource. Trading HP for positioning is valid. Trading HP for nothing is called 'being bad.'",
      "'I'll save my active skill for the boss' — famous last words before dying to wave 3.",
      "Multishot increases your DPS but also your ability to miss. Aim is still a skill check.",
      "That 'almost hit me' moment? Daredevil's Thrill just activated. You're welcome.",
      "Orb enemies drop EXP and Intel. They're basically walking loot boxes without the microtransactions.",
      "Your clone from Torque doesn't judge your build choices. But we do.",
      "Awakened skills unlock at 5★. Yes, you have to upgrade. No, complaining doesn't make it faster.",
      "Bullet clear on activation doesn't make you invincible AFTER the clear. Plan accordingly.",
      "Three 1-energy perks = one 3-energy perk in cost. Not in value. Budget wisely.",
      "The best defense is killing everything before it shoots. This tip brought to you by Interceptor gang.",
      "Standing still is death. Moving predictably is also death. Zigzag like your life depends on it (it does).",
      "Boss Rush has orb enemies between bosses. They're not decorative. Kill them for resources.",
      "Carry-over stages mean stage 1 investments pay dividends in stage 5. Compound interest but for murder.",
      "Every pilot's cooldown matters. 25s vs 30s vs 35s makes a HUGE difference over a 2-minute stage.",
      "Higher rarity ≠ better for your build. That Common might synergize better than that Mythical.",
      
      // META/BALANCE HUMOR
      "Beta got a momentum system because standing still was boring. Now moving predictably is boring. There's no winning.",
      "Daredevil's Thrill got reworked because near-misses weren't risky enough. Now getting hit punishes you. Fun!",
      "Second Opinion rerolls stack now. Someone asked for it. That someone was a min-maxer. You're welcome.",
      "Elara + Genesis guaranteed 3 mythicals was 'too strong.' Now it's 2 mythicals. Still too strong. Nerf incoming probably.",
      "Combo Strike got nerfed. Decay is TWICE as fast. Falcon mains cried. Balance team laughed.",
      "Torque clone went from 100% to 80% to 90% at 5★. The balance team can't decide. Neither can we.",
      "Hoarder's Luck orb weakness went from 50% to 30%. Orb enemies are threatening now. Prepare accordingly.",
      "Frost Bullet freeze chance is 10%. Frozen enemies can't be frozen again. Perma-freeze was 'unfun.' For whom? Not specified.",
      "All pilot skills clear bullets now. Except Gale. Gale absorbs bullets. Gale is special.",

      // PRO TIPS (JOKES)
      "Pro tip: Don't die. Dying is bad for your health.",
      "Pro tip: The best defense is killing everything. Can't get shot if everything is dead. Math.",
      "Pro tip: Complaining about RNG doesn't improve RNG. But it does make you feel better. Emotional support tip.",
      "Pro tip: Reading perk descriptions helps. Revolutionary concept, I know.",
      "Pro tip: 'I'll save my skill for later' is code for 'I died with my skill unused.'",
      "Pro tip: Getting hit during Daredevil's Thrill disables it. Dodge better. Git gud.",
      "Pro tip: Multishot increases your DPS AND your ability to miss everything. Aim is still required.",
      "Pro tip: Standing in fire hurts. Everlasting Ember creates fire. Don't stand in your own fire. Basic survival.",

      // MODE SPECIFIC
      ...(isBossRush ? [
        "Orb enemies spawn between bosses. They're not decorative. Kill them for EXP and Intel.",
        "Elara is terrible here. Economics don't help when a giant robot is shooting at you. Trust us.",
        "Interceptor evasion makes 'unavoidable' boss patterns avoidable. Thread those rings.",
        "Surgical Precision makes boss finishers free. Sub-30% HP = guaranteed crits. Execution time."
      ] : []),
      ...(isEndless ? [
        "HP scaling is exponential. Your DPS needs to scale too. Multishot stacking is king.",
        "Destiny Hack pays off in 10+ level runs. More levels = more mythicals. Long-term investment.",
        "Torque + Hive is the endless ceiling. Recursive scaling. The boss is you now.",
        "Untouchable Arsenal with perfect play = infinite Multishot. Mortals die. Gods thrive."
      ] : []),
      ...(!isBossRush && !isEndless ? [
        "Stage 1 investments carry over to stage 5. A bad stage 1 build ruins the run. Start strong.",
        "Elara dominates carry-over. Economics snowball. Stage 5 is easy mode with proper stage 1-2 investment.",
        "2-minute stages = 4-5 skill uses. 25s CD pilots (Eva, Falcon) get the most activations. Math.",
        "Carry-over means mythicals in stage 1 compound for 5 stages. Early mythicals >>> late mythicals."
      ] : []),

      // PILOT SPECIFIC
      ...(loadout.pilot === 'Eva' ? [
        "Overcharge 25s CD = 4-5 uses per stage. Other pilots get 3-4. Spam it.",
        "Bullet clear on Overcharge activation means pop it when surrounded, not when safe. Counterintuitive but correct.",
        "Eva + Interceptor = missiles every second during Overcharge. 15 hits in 1 second = 4 missiles. Math is beautiful.",
        "Reckless Abandon decaying penalty: slow start, normal end. Character arc in 4 seconds."
      ] : []),
      ...(loadout.pilot === 'Elara' ? [
        "Elara in Boss Rush is like bringing a checkbook to a fistfight. Technically valid, completely useless.",
        "Strategic Mastermind double Power Orbs = faster scaling. Economics compound. Capitalism wins.",
        "Care Package bullet clear = safety button. Use it to bail out of bad positioning.",
        "First roster 2 Mythicals with Genesis synergy. The other players are starting with Commons. You already won."
      ] : []),
      ...(loadout.pilot === 'Berto' ? [
        "Blackhole duration: 1.5s base, 3s awakened. Event Horizon extends awakened +2s. 5 seconds of succ.",
        "Berto + Beta synergy = taking hits gives mini-implosions. Facetanking becomes tactical.",
        "Event Horizon 1% damage per bullet absorbed. Dense waves = instant max stacks. Bullet walls are DPS steroids.",
        "Berto doesn't delete bullets, he weaponizes them. Big brain CC plays only."
      ] : []),
      ...(loadout.pilot === 'Kuduruy' ? [
        "Laser duration: 1 second. Cooldown: 32 seconds. Opportunity cost is real. Make it count.",
        "Awakened sweep means stationary bosses (Behemoth, Plasma Titan) eat the full sweep. Maximum value.",
        "Beta + Kuduruy brawl comp: facetank everything, laser everything, shockwave everything. Unga bunga but effective."
      ] : []),
      ...(loadout.pilot === 'Sam' ? [
        "Triple-meteor awakened = 3 full-screen hits. If something survives, it's a boss or you need better skills.",
        "Phoenix synergy spawns mini-phoenixes in burn zones. Meteor creates fire. Fire creates mini-phoenixes. Chaos.",
        "Extinction Event 6 shards = 12 screen hits total (3 base + 6 shards × 2). Overkill? No such thing."
      ] : []),
      ...(loadout.pilot === 'Kira' ? [
        "Assassinate 5s base, +5s max extension from Silent Reaper. 10 seconds of guaranteed crits = boss deletion.",
        "Hollow Point Rounds + Surgical Precision + Assassinate = crits on crits on crits. Crit-ception.",
        "Every reactivation of Assassinate clears bullets. Spam it. Free safety windows."
      ] : []),
      ...(loadout.pilot === 'Falcon' ? [
        "24 awakened missiles ALL prioritize the boss. Not 'some.' ALL. It's a firing squad.",
        "Combo Strike decay is TWICE as fast as gain. Stop shooting for 2 seconds? Stack gone. Stay aggressive.",
        "Starting Payload every 5 hits + high fire rate = constant missile spam. Bosses have trust issues now."
      ] : []),
      ...(loadout.pilot === 'Gale' ? [
        "Tornado is the ONLY pilot skill that doesn't clear bullets. It absorbs them. Reading comprehension check passed.",
        "Magnetism at 5★ pulls ring patterns into the tornado. Those 'unavoidable' rings? Avoidable now.",
        "Eye of the Storm crit release + Genesis tight cone = critical bullet wall of death. Chef's kiss."
      ] : []),
      ...(loadout.pilot === 'Torque' ? [
        "Clone at 90% stats (5★) means it's basically you but 10% worse. Still better than most players.",
        "7 perk energy from Genesis synergy. Two 3-cost perks + one 1-cost. The math checks out.",
        "Clone inherits perks. Your build IS the clone's build. Build accordingly.",
        "Phantom Copy every 30 seconds. 6-second clone (8 with Deterrence). 20% uptime minimum. That's a DPS multiplier."
      ] : []),

      // PLANE SPECIFIC
      ...(loadout.plane === 'Genesis' ? [
        "Genesis mini-plane at 5★ shoots 3 directions. It's like having a drunk co-pilot who actually helps.",
        "Genesis carry-over EXP bonus is +10%. Stages 1-5 compound. You're investing in future you.",
        "Every single pilot has a Genesis synergy. It's the Switzerland of planes — neutral but useful to everyone.",
        "Feedback Loop at 5★ triggers every 20 hits. In dense waves, that's basically always."
      ] : []),
      ...(loadout.plane === 'Interceptor' ? [
        "Interceptor's 0.5 hitbox means you can thread bullets like a needle. Or die trying.",
        "Afterimage 5★ shockwave on EVERY dodge. High evasion = free AOE damage. Passive aggressive DPS.",
        "Bullet Speed 20 means enemies die offscreen. You don't see them? They don't see you either.",
        "2 HP Interceptor players don't 'tank damage' — they have a different relationship with risk."
      ] : []),
      ...(loadout.plane === 'Beta' ? [
        "Beta stops to shoot. Momentum drops. Start moving BEFORE you finish shooting for smooth acceleration.",
        "Changing direction resets momentum. Commit to the lane or stay slow. No backsies.",
        "5 HP + high damage means Beta is a brawler. Lean into it or pick a different plane.",
        "Beta's momentum at max is FAST. Like 'wait where did the enemies go' fast."
      ] : []),
      ...(loadout.plane === 'Phoenix' ? [
        "Phoenix sweet spot is 200-400 range. Too close = 0.5x damage. Math says stay mid-range.",
        "Napalm Trail stacks with Everlasting Ember. Overlapping burn zones = fire everywhere. Arson simulator.",
        "Fire Rate 4 minimum means Phoenix needs investment. It's not plug-and-play. It's plug-and-pray-you-get-upgrades."
      ] : []),
      ...(loadout.plane === 'Shredder' ? [
        "Missed saws despawn. Catch them or lose them. This is a skill check, not a suggestion.",
        "Kira + Shredder = crits reduce saw CD. Spin-to-win becomes crit-to-spin-more.",
        "Shredder + Elara = saw damage reduces Care Package CD. Economics powered by spinning death."
      ] : []),
      ...(loadout.plane === 'Volt' ? [
        "Volt chains lose damage per jump without Superconductor. With it, they GAIN +10% per jump. Big difference.",
        "Chain lightning works on spread formations. Grouped enemies = one chain deletes them all.",
        "Kira + Volt slow is borderline unfair. 0.2s slow CD = permanent slow-mo. Balanced? Probably not. Fun? Absolutely."
      ] : []),
      ...(loadout.plane === 'Stalker' ? [
        "Stalker missiles have perfect tracking. They will find elites. They will eliminate elites. Resistance is futile.",
        "Chain Reaction synergy with Falcon = every kill spawns a missile. It's a missile feedback loop.",
        "12-missile Homing Swarm with Stalker targeting = 12 elite-seeking delete buttons."
      ] : []),
      ...(loadout.plane === 'Boomerang' ? [
        "Boomerangs embed in enemies now, not pass through. Throw, lodge, return. Like a very angry yo-yo.",
        "Catch & Release 5★ stacks = wall of boomerangs. Catching them all is a rhythm game now.",
        "Missed boomerangs don't return. Your aim matters. This isn't participation-trophy warfare."
      ] : []),
      ...(loadout.plane === 'Hive' ? [
        "Drones orbit or form phalanx. Formation Shift at 5★ toggles it. Orbit = coverage. Phalanx = focused fire.",
        "Torque clone doubles your drone count for 6 seconds. It's like mitosis but for murder.",
        "10 drones with 4 Multishot each = 40 projectiles from drones alone. The swarm doesn't negotiate."
      ] : []),

      // PERK SPECIFIC (if equipped)
      ...(loadout.perks?.includes('vanguards_privilege') ? ["Free Epic at game start for 3 energy. ROI is immediate. No brainer."] : []),
      ...(loadout.perks?.includes('destiny_hack') ? ["In a 15-level endless run, +9% mythical = 2-3 extra mythicals. In a 5-level campaign run... just take Vanguard's."] : []),
      ...(loadout.perks?.includes('second_opinion') ? ["Banked 15 rerolls and still didn't get Bullet Hell? That's XCOM baby!", "Optimal strat: save rerolls until level 10+, then fish for mythicals. Galaxy brain only."] : []),
      ...(loadout.perks?.includes('orbital_resonance') ? ["Orb duration extended. Nuke/Freeze/God Mode last longer. 1 energy for 'things last longer.' Decent filler."] : []),
      ...(loadout.perks?.includes('hoarders_luck') ? ["Orb enemies are 30% weaker, not invincible. They shoot back. Dodge accordingly.", "5% more orbs = more EXP = more levels = more scaling. Economics 101."] : []),
      ...(loadout.perks?.includes('untouchable_arsenal') ? ["30s no-hit per stack. Getting hit resets to 0. Interceptor + godlike dodging = infinite scaling. Mortals need not apply."] : []),
      ...(loadout.perks?.includes('daredevils_thrill') ? ["Near-miss window is 0.1s bullet proximity. Threading bullets on purpose? That's a you problem.", "1.5s disable on hit. Get hit, lose buff, feel shame. The cycle of life."] : []),
      ...(loadout.perks?.includes('adrenaline_junkie') ? ["Time-stop on HP loss. Combine with Last Stand (1 HP). Every hit is a time-stop. Every hit is also almost death."] : []),
      ...(loadout.perks?.includes('perfect_catch') ? ["0.6s internal CD prevents crit-spam abuse. Catch perfectly, crit, wait, repeat. Rhythm game.", "Perfect catch timing + guaranteed crit = skill expression rewarded. Get good = get crits."] : []),
      ...(loadout.perks?.includes('god_tier_calibration') ? ["First Epic → Mythical. Costs 3 energy. Worth every point. Don't debate this."] : []),
      ...(loadout.perks?.includes('mass_production') ? ["Doubles C/U/R/E. Not Mythicals. Because that would be batshit insane.", "Double Time Warp. Double Engine Overdrive. Double Glass Cannon. Double the chaos."] : []),
      ...(loadout.perks?.includes('momentum_saws') ? ["2% size per kill. Reset on hit. High risk. Big saws. Sawmerang goes brrrrrrr."] : []),
      ...(loadout.perks?.includes('seismic_impact') ? ["50% shockwave, wide radius. Beta shots are AOE now. 'Beta can't clear waves' — who said that?"] : []),
      ...(loadout.perks?.includes('everlasting_ember') ? ["5s burn zones. Stack them. Overlap them. Mid-range becomes a fire hazard zone. OSHA would like a word."] : []),
      ...(loadout.perks?.includes('superconductor') ? ["+2 chain targets, +10% damage per jump. 4-5 chains with compounding damage. Lightning go brrrrrrr."] : []),
      ...(loadout.perks?.includes('precision_engineering') ? ["0.2s CD reduction per crit. Kira = permanent crits = near-zero cooldown. Homing Swarm spam."] : []),
      ...(loadout.perks?.includes('hive_mind') ? ["10 drone cap. 2 extra allies. 3 energy. Hive builds only. THE swarm perk.", "Combine with Torque synergy: 4 starting allies, 10 cap, Multishot inheritance. This is the drone army."] : []),
      ...(loadout.perks?.includes('strategic_mastermind') ? ["Elara only. -5s CD + double Power Orbs. Near-mandatory. Don't debate this either."] : []),
      ...(loadout.perks?.includes('reckless_abandon') ? ["Eva only. 4s Overcharge but penalty decays. Start slow, end fast. It's a feature, not a bug."] : []),
      ...(loadout.perks?.includes('wrath_of_the_ancients') ? ["Kuduruy only. 3s scorched trail. Slow bosses walk through it like idiots. Free DOT."] : []),
      ...(loadout.perks?.includes('event_horizon') ? ["Berto only. Both casts proc it. 30s CD = constant uptime. Blackhole builds only."] : []),
      ...(loadout.perks?.includes('extinction_event') ? ["Sam only. 6 shards at 30% each. Because one screen-wipe wasn't enough."] : []),
      ...(loadout.perks?.includes('silent_reaper') ? ["Kira only. +0.5s per kill, +5s max. Near-permanent Assassinate in dense waves. Crits forever."] : []),
      ...(loadout.perks?.includes('deterrence') ? ["Torque only. Restores bullet-push + 2s duration. 8s clone with bullet-push. Your clone is a bodyguard now."] : []),
      ...(loadout.perks?.includes('combo_strike') ? ["Falcon only. 120% cap. DOUBLE decay speed. Stay aggressive or lose it. No camping."] : []),
      ...(loadout.perks?.includes('eye_of_the_storm') ? ["Gale only. Absorbed bullets crit on release. Catch boss bullets, return as crits. Poetic justice."] : []),

      // FUN COMBO TIPS (if conditions met)
      ...(loadout.pilot === 'Torque' && loadout.plane === 'Genesis' && loadout.perks?.includes('hive_mind') ? ["Torque + Genesis + Hive + Hive Mind = 10 drones inheriting Multishot + 90% clone. The final boss is YOU."] : []),
      ...(loadout.plane === 'Interceptor' && loadout.perks?.includes('mass_production') && loadout.perks?.includes('untouchable_arsenal') ? ["Interceptor + Mass Production + Untouchable Arsenal = doubled skills + infinite Multishot scaling. Also infinite anxiety."] : []),
      ...(loadout.pilot === 'Kira' && loadout.plane === 'Volt' ? ["Kira + Volt + Surgical Precision + Hollow Point Rounds = slow-mo guaranteed crits with +50% damage. Delete button."] : []),
      ...(loadout.pilot === 'Elara' && loadout.perks?.includes('hoarders_luck') && loadout.perks?.includes('strategic_mastermind') ? ["Elara + Hoarder's Luck + Strategic Mastermind = orb spawning, double orbs, faster CD. Economics on steroids."] : []),
      ...(loadout.plane === 'Beta' && loadout.perks?.includes('seismic_impact') && loadout.perks?.includes('adrenaline_junkie') ? ["Beta + Seismic Impact + Adrenaline Junkie = facetank, shockwave everything, time-stop on hit. Brawler approved."] : []),
      ...(loadout.pilot === 'Eva' && loadout.perks?.includes('reckless_abandon') && loadout.plane === 'Interceptor' ? ["Eva + Reckless Abandon + Interceptor missiles = Overcharge missiles every second. Missile spam."] : []),
      ...(loadout.pilot === 'Falcon' && loadout.perks?.includes('combo_strike') && loadout.plane === 'Genesis' ? ["Falcon + Combo Strike + Starting Payload + Genesis = +50% missiles, +120% damage stacking. Missile apocalypse."] : []),
      ...(loadout.pilot === 'Gale' && loadout.perks?.includes('eye_of_the_storm') && loadout.plane === 'Genesis' ? ["Gale + Eye of the Storm + Genesis tight cone = absorb boss attack, release as critical bullet wall. Reverse UNO card."] : []),
      ...(loadout.pilot === 'Sam' && loadout.perks?.includes('extinction_event') ? ["Sam + Extinction Event + Awakened triple-meteor = 3 full screens + 6 shards. If it survives, it's a final boss."] : []),
      ...(loadout.pilot === 'Berto' && loadout.perks?.includes('event_horizon') && loadout.plane === 'Genesis' ? ["Berto + Event Horizon + Genesis crit synergy = crit-triggered mini-implosions with damage buff. Chain reaction simulator."] : []),
      ...(loadout.pilot === 'Torque' && loadout.perks?.includes('deterrence') && loadout.plane === 'Interceptor' ? ["Torque + Deterrence + Interceptor synergy = 8s bullet-pushing clone + free Mass Production. Boss pressure maxed."] : []),
      ...(loadout.plane === 'Boomerang' && loadout.pilot === 'Gale' && loadout.perks?.includes('perfect_catch') ? ["Boomerang + Gale synergy + Perfect Catch = 4s linger + catch crits. DoT boomerangs that judge your aim."] : []),
      ...(loadout.plane === 'Phoenix' && loadout.perks?.includes('everlasting_ember') && loadout.pilot === 'Sam' ? ["Phoenix + Everlasting Ember + Napalm Trail + Sam synergy = burn zones everywhere + mini-phoenixes. Arson: The Build."] : []),
      ...(loadout.perks?.includes('destiny_hack') && loadout.perks?.includes('second_opinion') && loadout.perks?.includes('god_tier_calibration') ? ["Destiny Hack + Second Opinion stacking + God-Tier Calibration = mythical-fishing with 20 rerolls saved. RNG manipulation."] : []),
      ...(loadout.pilot === 'Kuduruy' && loadout.plane === 'Beta' && loadout.perks?.includes('seismic_impact') && loadout.perks?.includes('wrath_of_the_ancients') ? ["Kuduruy + Beta + Seismic Impact + Wrath of the Ancients = laser sweep, shockwaves, scorched trails. AOE hell."] : []),
      ...(loadout.plane === 'Stalker' && loadout.perks?.includes('precision_engineering') && loadout.pilot === 'Kira' ? ["Stalker + Precision Engineering + Kira = crit CD reduction + guaranteed crits. Active skill permanently active."] : []),
      ...(loadout.plane === 'Hive' && loadout.pilot === 'Torque' ? ["Hive + Formation Shift spam + Torque clone = tactical formation swaps mid-fight. Galaxy brain micro."] : []),
    ];
    setCurrentTip(tips[Math.floor(Math.random() * tips.length)]);
  }, [loadout.pilot, loadout.plane, loadout.perks, isBossRush, isEndless]);

  useEffect(() => {
    if (isLoading) {
      if (loadingTimeLeft > 0) {
        const timer = setTimeout(() => setLoadingTimeLeft(prev => prev - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        setIsLoading(false);
      }
    }
  }, [isLoading, loadingTimeLeft]);

  const isPausedRef = useRef(false);
  const settingsRef = useRef(settings);
  const gameStateRef = useRef<GameState | null>(null);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  const spriteCache = useMemo(() => {
    const cache = new Map<string, HTMLCanvasElement>();
    Object.entries(SPRITES).forEach(([name, sprite]) => {
      if (!sprite || !sprite.length || !sprite[0]) return;
      const canvas = document.createElement('canvas');
      const rows = sprite.length;
      const cols = sprite[0].trim().split(/\s+/).length;
      canvas.width = cols;
      canvas.height = rows;
      const sCtx = canvas.getContext('2d');
      if (sCtx) {
        sprite.forEach((rowStr, y) => {
          const chars = rowStr.trim().split(/\s+/);
          chars.forEach((char, x) => {
            if (char !== '.') {
              let color = COLORS[char] || '#ffffff';
              // Apply max level (5) golden tint for player planes
              const isPlayerPlane = ['player', 'interceptor', 'beta', 'phoenix', 'volt', 'shredder', 'stalker', 'boomerang', 'hive'].includes(name);
              const planeLevel = progress?.planeLevels?.[loadout.plane] || 1;
              const planeTalent = progress?.planeTalents?.[loadout.plane] || 0;
              const effectiveLevel = planeLevel + planeTalent;
              if (isPlayerPlane && effectiveLevel >= 5 && (char === 'w' || char === 'l')) {
                color = '#ffea00';
              }
              sCtx.fillStyle = color;
              sCtx.fillRect(x, y, 1, 1);
            }
          });
        });
      }
      cache.set(name, canvas);
    });
    return cache;
  }, []);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && gameStateRef.current && (gameStateRef.current.status === 'PLAYING' || gameStateRef.current.status === 'BOSS_FIGHT' || gameStateRef.current.status === 'BOSS_WARNING')) {
        setIsPaused(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    audioManager.playBGM(isBossRush ? 'boss' : (isEndless ? 'endless' : 'game'));
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const basePlaneStats = loadout.plane === 'Genesis' ? GENESIS_STATS : (loadout.plane === 'Interceptor' ? INTERCEPTOR_STATS : (loadout.plane === 'Beta' ? BETA_STATS : (loadout.plane === 'Phoenix' ? PHOENIX_STATS : (loadout.plane === 'Volt' ? VOLT_STATS : (loadout.plane === 'Shredder' ? SHREDDER_STATS : (loadout.plane === 'Boomerang' ? BOOMERANG_STATS : (loadout.plane === 'Hive' ? HIVE_STATS : (loadout.plane === 'Snipe' ? SNIPE_STATS : STALKER_STATS))))))));
    const planeSpriteName = loadout.plane === 'Genesis' ? 'player' : (loadout.plane === 'Interceptor' ? 'interceptor' : (loadout.plane === 'Beta' ? 'beta' : (loadout.plane === 'Phoenix' ? 'phoenix' : (loadout.plane === 'Volt' ? 'volt' : (loadout.plane === 'Shredder' ? 'shredder' : (loadout.plane === 'Boomerang' ? 'boomerang' : (loadout.plane === 'Hive' ? 'hive' : (loadout.plane === 'Snipe' ? 'snipe' : 'stalker'))))))));

    const planeLevel = progress?.planeLevels?.[loadout.plane] || 1;
    const planeTalent = progress?.planeTalents?.[loadout.plane] || 0;
    const effectiveLevel = planeLevel + planeTalent;
    const planeStats = {
      ...basePlaneStats,
      maxHealth: basePlaneStats.maxHealth + Math.min(basePlaneStats.maxHealth, Math.floor((effectiveLevel - 1) / 3)),
      damage: basePlaneStats.damage * (1 + (effectiveLevel - 1) * 0.12),
      fireRate: basePlaneStats.fireRate / (1 + (effectiveLevel - 1) * 0.05) * (planeTalent >= 1 ? 0.95 : 1),
      multishot: basePlaneStats.multishot + Math.floor((effectiveLevel - 1) / 3),
      criticalChance: basePlaneStats.criticalChance + (effectiveLevel - 1) * 0.03,
      evasion: basePlaneStats.evasion + (effectiveLevel - 1) * 0.015,
      moveSpeed: basePlaneStats.moveSpeed * (1 + (effectiveLevel - 1) * 0.02),
      bulletSpeed: basePlaneStats.bulletSpeed * (1 + (effectiveLevel - 1) * 0.02),
      spreadAngle: basePlaneStats.spreadAngle * (planeTalent >= 1 ? 0.8 : 1),
    };

    const state: GameState = {
      status: 'STARTING',
      stage: stage,
      skillsToChoose: 0,
      frame: 0,
      score: 0,
      lives: planeStats.maxHealth,
      level: 1,
      exp: 0,
      expNext: 100,
      screenShake: 0,
      hits: 0,
      player: { x: 300, y: 900, cooldown: 0, invuln: 0, targetX: 300, targetY: 700, skillActive: 0, skillCooldown: 0, lastSpace: 0, burstLeft: 0, burstCooldown: 0, trail: [], momentum: 0, lastDirX: 0, lastDirY: 0 },
      keys: {},
      bullets: [],
      enemies: [],
      orbs: [],
      particles: [],
      blasts: [],
      touchRipples: [],
      clouds: Array.from({ length: 20 }).map(() => ({
        x: Math.random() * 600,
        y: Math.random() * 800,
        speed: Math.random() * 1 + 0.5,
        size: Math.random() * 50 + 20,
        opacity: Math.random() * 0.1 + 0.05
      })),
      stars: Array.from({ length: 150 }).map(() => ({
        x: Math.random() * 600,
        y: Math.random() * 800,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 3 + 0.5,
        color: Math.random() > 0.8 ? '#aaddff' : (Math.random() > 0.5 ? '#ffffff' : '#ffddaa')
      })),
      shootingStars: [],
      nebulas: Array.from({ length: 3 }).map(() => ({
        x: Math.random() * 600,
        y: Math.random() * 800,
        radius: Math.random() * 200 + 100,
        r: Math.floor(Math.random() * 100 + 50),
        g: Math.floor(Math.random() * 50),
        b: Math.floor(Math.random() * 150 + 100),
        speed: Math.random() * 0.5 + 0.1
      })),
      asteroids: Array.from({ length: 5 }).map(() => ({
        x: Math.random() * 600,
        y: Math.random() * 800,
        size: Math.random() * 30 + 10,
        speed: Math.random() * 2 + 1,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.05,
        points: Array.from({ length: 8 }).map(() => 0.8 + Math.random() * 0.4)
      })),
      boss: null,
      powerupAllies: [],
      miniGenesis: pilotStars >= 1 && loadout.pilot === 'Eva' && loadout.plane === 'Genesis' ? { x: 300, y: 900, cooldown: 0 } : undefined,
      levelUpOptions: [],
      acquiredSkills: [],
      isBossRush,
      isEndless,
      intelDropped: 0,
      bossRushIndex: 0,
      bossRushStartTime: Date.now(),
      bossRushTime: 0,
      endlessTime: 0,
      sandboxDamageHistory: [],
      sandboxDps: 0,
      sandboxTotalDamage: 0,
      sandboxMode: 'BOSS',
      devOptions,
      activePointerId: null as number | null,
      skills: {
        armor: planeTalent >= 2 ? 1 : 0,
        maxArmor: planeTalent >= 2 ? 1 : 0,
        critDamageMult: 2.0, // base is 2x
        heartDropChance: 0.01, // base is 1%
        pierceCount: 0,
        heatSeekingHits: 0,
        deflectorShield: { active: false, hitsLeft: 0, regenTimer: 0 },
        wingmanDrones: false,
        wingmanAllyCount: 0,
        explosiveMunitions: false,
        timeWarpTimer: 0,
        timeWarpCooldown: 0,
        plasmaWave: false,
        orbitalStrikeTimer: 0,
        orbitalStrikeX: 0,
        hiveFormation: 'phalanx',
        hiveFormationCooldown: 0,
        phoenixHearts: 0,
        blackHoles: [],
        hasBlackHole: false,
        implosionActive: 0,
        disintegrateActive: 0,
        scorchedTrails: [],
        activeLasers: [],
        activeTethers: [],
        meteorChannelTimer: 0,
        meteorTarget: null,
        betaShieldActive: pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Beta',
        betaShieldCooldown: 0,
        betaMiniImplosionCooldown: 0,
        bertoGenesisCooldown: 0,
        kiraVoltCooldown: 0,
        shredderDamageDealt: 0,
        boomerangStacks: 0,
        kineticMeter: 0,
        vampiricKills: undefined,
        leechSeedBonus: 0,
        chainLightning: false,
        glassCannon: false,
        shrapnel: false,
        frostBullets: false,
        divineShield: false,
        berserkerRage: false,
        divineIntervention: false,
        gravityWell: false,
        gravityWellTimer: 0,
        chainReaction: false,
        unstableCore: false,
        nanoRepairTimer: 0,
        bloodThirstTimer: 0,
        phoenixRevived: false,
        tornado: { active: false, timer: 0, collectedBullets: [] },
        perfectCatchCooldown: 0,
        perfectCatchReady: false,
        falconLaserSights: 0,
        falconMissilesQueue: undefined,
        elaraPortal: undefined,
        carePackage: undefined,
        meteorQueue: undefined
      },
      powerups: {
        multishot: 0,
        multishotTimer: 0,
        allies: 0,
        damage: 0,
        damageTimer: 0,
        fireRateMult: 1,
        fireRateTimer: 0,
        moveSpeed: 0,
        moveSpeedTimer: 0,
        crit: 0,
        critTimer: 0,
        magnetTimer: 0,
        freezeTimer: 0,
        shieldTimer: 0
      },
      perkState: {
        rerolls: 0,
        untouchableTimer: 0,
        untouchableStacks: 0,
        daredevilTimer: 0,
        daredevilCooldown: 0,
        lastStandActive: false,
        sawKills: 0,
        eventHorizonBoost: 0,
        eventHorizonDamageAdded: 0,
        eventHorizonTimer: 0,
        scavengerInvuln: 0,
        massProductionUsed: {},
        godTierUsed: false,
        silentReaperExtension: 0,
        shredderKiraExtension: 0,
        comboStrikeMeter: 0,
        comboStrikeHitThisFrame: false,
      },
      stats: { ...planeStats }
    };

    if (pilotStars >= 4) {
      state.stats.damage *= 1.05;
      state.stats.maxHealth = Math.floor(state.stats.maxHealth * 1.05);
      state.stats.moveSpeed *= 1.05;
      state.stats.evasion = Math.min(0.4, state.stats.evasion * 1.05);
      state.stats.criticalChance = Math.min(0.6, state.stats.criticalChance * 1.05);
      state.stats.fireRate *= 0.95; // 5% faster
    }

    if (loadout.perks.includes('vanguard_privilege')) {
      state.status = 'LEVEL_UP';
      state.levelUpSource = 'VANGUARD';
      state.skillsToChoose = 1;
      if (loadout.perks.includes('second_opinion')) state.perkState.rerolls++;
      state.levelUpOptions = getSkillOptions(state.level, loadout, 3, 'Epic', undefined, pilotStars);
    }

    // Synergy: Sam + Genesis grants Phoenix Protocol at start
    if (pilotStars >= 1 && loadout.pilot === 'Sam' && loadout.plane === 'Genesis') {
      const skillId = pilotStars >= 3 ? 'phoenix_protocol_plus' : 'phoenix_protocol';
      const phoenixProtocol = SKILLS.find(s => s.id === skillId);
      if (phoenixProtocol) {
        state.acquiredSkills.push(phoenixProtocol);
        state.skills.phoenixHearts = pilotStars >= 3 ? 4 : 3;
      }
    }

    // Synergy: Falcon + Genesis grants Heat-Seeking Payload at start
    if (pilotStars >= 1 && loadout.pilot === 'Falcon' && loadout.plane === 'Genesis') {
      const skillId = pilotStars >= 3 ? 'starting_payload_plus' : 'heat_seeking';
      const heatSeeking = SKILLS.find(s => s.id === skillId);
      if (heatSeeking) {
        state.acquiredSkills.push(heatSeeking);
        state.skills.heatSeekingHits = pilotStars >= 3 ? 5 : 10;
      }
    }

    const applySkillStats = (skill: any, isRecalculating = false) => {
      if (skill.id === 'high_octane') state.stats.moveSpeed *= 1.15;
      if (skill.id === 'ext_mag') state.stats.fireRate *= 0.85;
      if (skill.id === 'reinforced_hull') { state.skills.maxArmor = Math.min(3, state.skills.maxArmor + 1); if (!isRecalculating) state.skills.armor = Math.min(3, state.skills.armor + 1); }
      if (skill.id === 'calibrated_sights') state.stats.damage += 0.5;
      if (skill.id === 'expanded_cargo') state.stats.collectionRadius *= 1.3;
      if (skill.id === 'twin_link') state.stats.multishot += 1;
      if (skill.id === 'armor_plating') { state.skills.maxArmor = Math.min(3, state.skills.maxArmor + 2); if (!isRecalculating) state.skills.armor = Math.min(3, state.skills.armor + 2); }
      if (skill.id === 'hollow_point') {
        state.stats.criticalChance += 0.10;
        state.skills.critDamageMult += 0.2;
      }
      if (skill.id === 'aero_frame') state.stats.hitboxScale *= 0.85;
      if (skill.id === 'scrap_magnet') state.skills.heartDropChance = Math.min(0.25, state.skills.heartDropChance + 0.05);
      if (skill.id === 'piercing_rounds') state.skills.pierceCount += 2;
      if (skill.id === 'heat_seeking') state.skills.heatSeekingHits = 10;
      if (skill.id === 'flak_cannon') state.stats.bulletSize *= 1.25;
      if (skill.id === 'deflector_shield') state.skills.deflectorShield = { active: true, hitsLeft: 5, regenTimer: 0 };
      if (skill.id === 'engine_overdrive') { state.stats.fireRate *= 0.65; state.stats.moveSpeed *= 0.9; }
      if (skill.id === 'wingman_drones') state.skills.wingmanDrones = true;
      if (skill.id === 'wingman_ally') state.skills.wingmanAllyCount++;
      if (skill.id === 'explosive_munitions') state.skills.explosiveMunitions = true;
      if (skill.id === 'time_warp') state.skills.timeWarpTimer = 1;
      if (skill.id === 'plasma_wave') state.skills.plasmaWave = true;
      if (skill.id === 'orbital_strike') {
        state.skills.orbitalStrikeTimer = 1;
        state.skills.orbitalStrikeX = state.player.x;
      }
      if (skill.id === 'phoenix_protocol') state.skills.phoenixHearts += 3;
      if (skill.id === 'black_hole') state.skills.hasBlackHole = true;
      if (skill.id === 'chain_lightning') state.skills.chainLightning = true;
      if (skill.id === 'glass_cannon') {
        state.stats.damage *= 1.5;
        state.stats.maxHealth = Math.max(1, state.stats.maxHealth - 1);
        if (!isRecalculating && state.lives > state.stats.maxHealth) state.lives = state.stats.maxHealth;
      }
      if (skill.id === 'vampiric_rounds' && state.skills.vampiricKills === undefined) state.skills.vampiricKills = 0;
      if (skill.id === 'lucky_charm') { state.stats.criticalChance += 0.05; state.stats.evasion += 0.05; }
      if (skill.id === 'lightweight_alloy') { state.stats.moveSpeed *= 1.10; state.stats.evasion += 0.05; }
      if (skill.id === 'sturdy_wings') state.stats.evasion += 0.10;
      if (skill.id === 'quick_loader') state.stats.fireRate *= 0.90;
      if (skill.id === 'sharp_shooter') state.stats.bulletSpeed *= 1.10;
      if (skill.id === 'heavy_caliber') { state.stats.damage *= 1.20; state.stats.fireRate *= 1.10; }
      if (skill.id === 'vitality') { 
        state.stats.maxHealth += 1; 
        if (!isRecalculating && !state.perkState.lastStandActive) state.lives += 1; 
      }
      if (skill.id === 'heavy_plating') { state.skills.maxArmor = Math.min(3, state.skills.maxArmor + 1); if (!isRecalculating) state.skills.armor = Math.min(3, state.skills.armor + 1); state.stats.moveSpeed *= 0.95; }
      if (skill.id === 'scavenger') { /* Logic handled in exp collection */ }
      if (skill.id === 'sniper_focus') { state.skills.critDamageMult += 0.30; state.stats.bulletSpeed *= 1.10; }
      if (skill.id === 'shrapnel') state.skills.shrapnel = true;
      if (skill.id === 'frost_bullets') state.skills.frostBullets = true;
      if (skill.id === 'vampiric_aura' && state.skills.vampiricKills === undefined) state.skills.vampiricKills = 0;
      if (skill.id === 'blood_thirst') { /* Logic handled in shooting */ }
      if (skill.id === 'soul_reaper') { /* Logic handled in enemy death */ }
      if (skill.id === 'critical_overdrive') state.skills.critDamageMult += 0.5;
      if (skill.id === 'speed_demon') { state.stats.moveSpeed *= 1.2; state.stats.fireRate *= 0.9; }
      if (skill.id === 'nano_repair') { /* Logic handled in update */ }
      if (skill.id === 'overload') { /* Logic handled in collision */ }
      if (skill.id === 'titan_hull') { 
        state.stats.maxHealth += 2; 
        if (!isRecalculating && !state.perkState.lastStandActive) state.lives += 2; 
        state.stats.moveSpeed *= 0.85; 
      }
      if (skill.id === 'leech_seed') { /* Logic handled in collision */ }
      if (skill.id === 'death_mark') { /* Logic handled in collision */ }
      if (skill.id === 'berserker_rage') state.skills.berserkerRage = true;
      if (skill.id === 'divine_intervention') state.skills.divineIntervention = true;
      if (skill.id === 'gravity_well') state.skills.gravityWell = true;
      if (skill.id === 'chain_reaction') state.skills.chainReaction = true;
      if (skill.id === 'unstable_core') state.skills.unstableCore = true;
      if (skill.id === 'frost_bullets') state.skills.frostBullets = true;
      if (skill.id === 'bullet_hell') { state.stats.multishot += 3; state.stats.spreadAngle *= 1.5; }
      if (skill.id === 'divine_shield') state.skills.divineShield = true;
      
      if (skill.id === 'vampiric_aura' && state.skills.vampiricKills === undefined) state.skills.vampiricKills = 0;
      if (skill.id === 'blood_thirst') { /* Handled in damage calculation */ }
      if (skill.id === 'soul_reaper') { /* Handled in enemy death */ }
      if (skill.id === 'critical_overdrive') state.skills.critDamageMult += 0.50;
      if (skill.id === 'speed_demon') { state.stats.moveSpeed *= 1.20; state.stats.fireRate *= 0.90; }
      if (skill.id === 'nano_repair') { state.skills.nanoRepair = true; }
      if (skill.id === 'overload') { /* Handled in bullet hit */ }
      if (skill.id === 'titan_hull') { 
        state.stats.maxHealth += 2; 
        if (!isRecalculating && !state.perkState.lastStandActive) state.lives += 2; 
        state.stats.moveSpeed *= 0.85; 
      }
      if (skill.id === 'leech_seed') { /* Handled in bullet hit */ }
      if (skill.id === 'death_mark') { /* Handled in bullet hit */ }
      
      if (!isRecalculating) {
        state.acquiredSkills.push(skill);
      }
      
      if (skill.rarity === 'Mythical') {
        state.perkState.godTierUsed = true;
      }
    };

    const recalculateStats = () => {
      // Reset stats to base
      state.stats = { ...planeStats };
      if (pilotStars >= 4) {
        state.stats.damage *= 1.05;
        state.stats.maxHealth = Math.floor(state.stats.maxHealth * 1.05);
        state.stats.moveSpeed *= 1.05;
        state.stats.evasion = Math.min(0.4, state.stats.evasion * 1.05);
        state.stats.criticalChance = Math.min(0.6, state.stats.criticalChance * 1.05);
        state.stats.fireRate *= 0.95;
      }

      // Reset skills that are purely derived from acquiredSkills
      state.skills.maxArmor = planeTalent >= 2 ? 1 : 0;
      state.skills.critDamageMult = 1.5;
      state.skills.pierceCount = 0;
      state.skills.wingmanAllyCount = 0;
      state.skills.wingmanDrones = false;
      state.skills.explosiveMunitions = false;
      state.skills.plasmaWave = false;
      state.skills.hasBlackHole = false;
      state.skills.chainLightning = false;
      state.skills.shrapnel = false;
      state.skills.frostBullets = false;
      state.skills.berserkerRage = false;
      state.skills.divineIntervention = false;
      state.skills.gravityWell = false;
      state.skills.chainReaction = false;
      state.skills.unstableCore = false;
      state.skills.divineShield = false;
      state.skills.nanoRepair = false;

      // Re-apply all acquired skills
      const currentSkills = [...state.acquiredSkills];
      state.acquiredSkills = []; // Clear them so applySkillStats can push them back
      currentSkills.forEach(skill => {
        applySkillStats(skill, true);
        state.acquiredSkills.push(skill);
      });
      state.skills.armor = Math.min(state.skills.armor, state.skills.maxArmor);
      state.lives = Math.min(state.lives, state.stats.maxHealth);
    };

    const applySkill = (selectedIndex: number) => {
      const skill = state.levelUpOptions[selectedIndex];
      
      applySkillStats(skill);
      
      if (loadout.perks.includes('mass_production') && loadout.plane === 'Interceptor' && skill.rarity !== 'Mythical' && !state.perkState.massProductionUsed[skill.rarity]) {
        state.perkState.massProductionUsed[skill.rarity] = true;
        applySkillStats(skill);
      }
      
      if (state.levelUpSource !== 'VANGUARD') {
        state.skillsToChoose--;
      } else {
        state.skillsToChoose = 0;
      }
      if (state.skillsToChoose > 0) {
        if (loadout.perks.includes('second_opinion')) state.perkState.rerolls++;
        state.levelUpOptions = getSkillOptions(state.level, loadout, state.levelUpSource === 'PHOENIX' ? 1 : 3, undefined, state.perkState, pilotStars);
      } else {
        state.status = state.previousStatus || 'PLAYING';
        state.bullets = state.bullets.filter(b => !b.isEnemy);
      }
    };

    const selectSkill = (selectedIndex: number) => {
      if (state.skillAnimationTimer && state.skillAnimationTimer > 0) return;
      state.selectedSkillIndex = selectedIndex;
      state.skillAnimationTimer = 30; // 0.5 seconds at 60fps
      
      // Spawn some particles around the selected skill box
      const boxY = state.levelUpSource === 'PHOENIX' ? 350 : 280 + selectedIndex * 120;
      for (let i = 0; i < 20; i++) {
        state.particles.push({
          x: 100 + Math.random() * 400,
          y: boxY + Math.random() * 100,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 30,
          maxLife: 30,
          color: '#00ffff',
          size: Math.random() * 4 + 2
        });
      }
    };

    const spawnExplosion = (x: number, y: number, color: string, count: number) => {
      audioManager.playExplosion(count > 20);
      for (let i = 0; i < count; i++) {
        state.particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          life: 30 + Math.random() * 20,
          maxLife: 50,
          color: Math.random() > 0.5 ? color : '#ffffff',
          size: Math.random() * 4 + 2
        });
      }
    };

    const spawnBlast = (x: number, y: number, color: string, maxRadius: number, noShake: boolean = false) => {
      state.blasts.push({
        x, y,
        radius: 0,
        maxRadius,
        color,
        opacity: 0.8
      });
      // Add a secondary, faster ring for more "oomph"
      state.blasts.push({
        x, y,
        radius: 0,
        maxRadius: maxRadius * 0.7,
        color: '#ffffff',
        opacity: 0.5
      });
      if (!noShake) {
        state.screenShake = Math.min(state.screenShake + maxRadius / 8, 20);
      }
      
      // Add some "smoke" particles for the explosion (reduced for performance)
      const smokeCount = state.particles.length > 300 ? 3 : 8;
      for (let i = 0; i < smokeCount; i++) {
        state.particles.push({
          x: x + (Math.random() - 0.5) * 20,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 30 + Math.random() * 20,
          maxLife: 50,
          color: '#444444',
          size: Math.random() * 6 + 4
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      state.keys[e.key] = true;
      if ((state.status === 'GAMEOVER' || state.status === 'VICTORY') && e.key === 'Enter') {
        if (state.particles.length === 0) {
          if (onRunEnd) onRunEnd(state.score, state.intelDropped, state.status === 'VICTORY');
          setScreen('MENU');
        }
      }
      
      if (state.status === 'LEVEL_UP') {
        let selectedIndex = -1;
        if (e.key === '1') selectedIndex = 0;
        if (e.key === '2' && state.levelUpSource !== 'PHOENIX') selectedIndex = 1;
        if (e.key === '3' && state.levelUpSource !== 'PHOENIX') selectedIndex = 2;
        
        if (selectedIndex >= 0 && selectedIndex < state.levelUpOptions.length) {
          selectSkill(selectedIndex);
        }
        
        if ((e.key === 'r' || e.key === 'R') && state.perkState.rerolls > 0) {
          state.perkState.rerolls--;
          state.levelUpOptions = getSkillOptions(state.level, loadout, state.levelUpSource === 'PHOENIX' ? 1 : 3, undefined, state.perkState, pilotStars);
        }
      }
      
      if ((e.key === 'f' || e.key === 'FormationButton') && (state.status === 'PLAYING' || state.status === 'BOSS_FIGHT' || state.status === 'BOSS_WARNING')) {
        if (loadout.plane === 'Hive' && (state.skills.hiveFormationCooldown || 0) <= 0) {
          state.skills.hiveFormation = state.skills.hiveFormation === 'orbit' ? 'phalanx' : 'orbit';
          state.skills.hiveFormationCooldown = 900; // 15 seconds
          audioManager.playSkill(loadout.pilot);
        }
      }
      
      if ((e.key === ' ' || e.key === 'SkillButton') && (state.status === 'PLAYING' || state.status === 'BOSS_FIGHT' || state.status === 'BOSS_WARNING')) {
        if (e.key === 'SkillButton' || e.key === ' ') {
          let activated = false;
          if (loadout.pilot === 'Eva' && state.player.skillCooldown <= 0) {
            state.player.skillActive = loadout.perks.includes('reckless_abandon') ? 240 : 120; // 4s or 2s
            state.player.skillCooldown = getSkillCooldown('Eva', loadout.perks, pilotStars);
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Elara' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Elara', loadout.perks, pilotStars);
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            
            if (pilotStars >= 5) {
              state.skills.elaraPortal = { x: state.player.x, y: state.player.y - 120, timer: 150 }; // Reduced animation timer
              audioManager.playExplosion(); // "thud" sound
              state.screenShake = 15; // screen shake
              
              for (let i = 0; i < 10; i++) {
                state.orbs.push({ x: state.player.x + (Math.random() - 0.5) * 100, y: state.player.y - 120 - Math.random() * 50, type: 'EXP', vy: 1 });
              }
              const pwrTypes: ('PWR_MULTI' | 'PWR_ALLY' | 'PWR_DMG' | 'PWR_ATK_SPD' | 'PWR_MOVE_SPD' | 'PWR_SHIELD' | 'PWR_BOMB' | 'PWR_CRIT' | 'PWR_MAGNET' | 'PWR_FREEZE')[] = ['PWR_MULTI', 'PWR_ALLY', 'PWR_DMG', 'PWR_ATK_SPD', 'PWR_MOVE_SPD', 'PWR_SHIELD', 'PWR_BOMB', 'PWR_CRIT', 'PWR_MAGNET', 'PWR_FREEZE'];
              state.orbs.push({ x: state.player.x - 30, y: state.player.y - 120, type: pwrTypes[Math.floor(Math.random() * pwrTypes.length)], vy: 1 });
              state.orbs.push({ x: state.player.x + 30, y: state.player.y - 120, type: pwrTypes[Math.floor(Math.random() * pwrTypes.length)], vy: 1 });
              state.orbs.push({ x: state.player.x, y: state.player.y - 120, type: 'PWR_SHIELD', vy: 1 });
            } else {
              state.skills.carePackage = { x: state.player.x, y: state.player.y - 120, timer: 60 }; // 1 second delay
            }
            activated = true;
          } else if (loadout.pilot === 'Berto' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Berto', loadout.perks, pilotStars);
            // Shoot blackhole bullet
            state.bullets.push({
              x: state.player.x, y: state.player.y - 20, startX: state.player.x, startY: state.player.y - 20,
              vx: 0, vy: -10, color: '#ff00ff', size: 20, isEnemy: false,
              maxDistance: 600, damage: 0, isBlackHole: true, planeType: loadout.plane
            });
            activated = true;
          } else if (loadout.pilot === 'Sam' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Sam', loadout.perks, pilotStars);
            state.skills.meteorChannelTimer = 15; // 0.25 second delay
            state.skills.meteorTarget = { x: 300, y: 300 };
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Kuduruy' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Kuduruy', loadout.perks, pilotStars);
            state.skills.disintegrateActive = pilotStars >= 5 ? 150 : 60; // 2.5 seconds or 1 second
            // Reset beta shield if applicable
            if (loadout.plane === 'Beta') {
              state.skills.betaShieldActive = true;
              state.skills.betaShieldCooldown = 0;
            }
            // Clear enemy bullets
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Kira' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Kira', loadout.perks, pilotStars);
            state.player.skillActive = 300; // 5 seconds
            state.perkState.shredderKiraExtension = 0;
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Falcon' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Falcon', loadout.perks, pilotStars);
            let dmg = 25;
            if (pilotStars >= 1 && loadout.pilot === 'Falcon' && loadout.plane === 'Genesis') dmg *= (pilotStars >= 3 ? 1.5 : 1.25);
            const count = pilotStars >= 5 ? 24 : 12;
            
            if (pilotStars >= 5) {
              state.skills.falconLaserSights = 30; // 0.5 seconds of laser sights
              state.skills.falconMissilesQueue = { count, dmg, timer: 30 };
            } else {
              for (let i = 0; i < count; i++) {
                const angle = -Math.PI + (Math.PI / (count - 1)) * i;
                state.bullets.push({
                  x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
                  vx: Math.cos(angle) * 8, vy: Math.sin(angle) * 8,
                  color: '#ff8800', size: state.stats.bulletSize * 1.5, isEnemy: false,
                  maxDistance: 1500, damage: dmg, homing: true,
                  planeType: loadout.plane, isFalconSkill: true
                });
              }
            }
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Gale' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Gale', loadout.perks, pilotStars);
            state.skills.tornado.active = true;
            state.skills.tornado.timer = pilotStars >= 5 ? 300 : 180; // 5 seconds or 3 seconds
            state.skills.tornado.collectedBullets = [];
            activated = true;
          } else if (loadout.pilot === 'Torque' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Torque', loadout.perks, pilotStars);
            const copyTimer = (pilotStars >= 5 ? 360 : 300) + (loadout.perks.includes('deterrence') ? 120 : 0);
            state.skills.torqueCopy = {
              x: state.player.x,
              y: state.player.y,
              timer: copyTimer,
              statsMult: pilotStars >= 5 ? 0.9 : 0.8, cooldown: 0, overloadTimer: (pilotStars >= 3 && loadout.plane === 'Interceptor') ? 60 : 0
            };
            if (loadout.plane === 'Hive') {
              state.skills.torqueDrones = [
                { x: state.player.x - 30, y: state.player.y, timer: copyTimer, cooldown: 0 },
                { x: state.player.x + 30, y: state.player.y, timer: copyTimer, cooldown: 0 }
              ];
            }
            if (pilotStars >= 5) {
              state.bullets = state.bullets.filter(b => !b.isEnemy);
            }
            activated = true;
          }
          if (activated) audioManager.playSkill(loadout.pilot);
        }
        state.player.lastSpace = Date.now();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      state.keys[e.key] = false;
    };
    
    const getCanvasCoords = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const canvasAspect = canvas.width / canvas.height;
      const rectAspect = rect.width / rect.height;
      
      let renderWidth = rect.width;
      let renderHeight = rect.height;
      let offsetX = 0;
      let offsetY = 0;

      if (rectAspect > canvasAspect) {
        renderWidth = rect.height * canvasAspect;
        offsetX = (rect.width - renderWidth) / 2;
      } else {
        renderHeight = rect.width / canvasAspect;
        offsetY = (rect.height - renderHeight) / 2;
      }

      const scaleX = canvas.width / renderWidth;
      const scaleY = canvas.height / renderHeight;
      const x = (e.clientX - rect.left - offsetX) * scaleX;
      const y = (e.clientY - rect.top - offsetY) * scaleY;
      
      return { x, y };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (settingsRef.current.controlType !== 'MOUSE_TOUCH') return;
      const { x, y } = getCanvasCoords(e);

      if (e.pointerType === 'touch') {
        if (state.player.pointerDownX !== undefined && state.player.pointerDownY !== undefined && state.player.shipDownX !== undefined && state.player.shipDownY !== undefined) {
          state.player.targetX = state.player.shipDownX + (x - state.player.pointerDownX) * 1.5;
          state.player.targetY = state.player.shipDownY + (y - state.player.pointerDownY) * 1.5;
        }
      } else {
        state.player.targetX = x;
        state.player.targetY = y;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const { x, y } = getCanvasCoords(e);

      // Add touch feedback animation
      state.touchRipples.push({
        x,
        y,
        life: 25,
        maxLife: 25,
        color: '#00ffff'
      });

      if (e.pointerType === 'touch') {
        state.player.pointerDownX = x;
        state.player.pointerDownY = y;
        state.player.shipDownX = state.player.x;
        state.player.shipDownY = state.player.y;
      }

      if (state.status === 'LEVEL_UP') {
        for (let i = 0; i < state.levelUpOptions.length; i++) {
          const boxY = state.levelUpSource === 'PHOENIX' ? 350 : 280 + i * 120;
          if (x >= 100 && x <= 500 && y >= boxY && y <= boxY + 100) {
            selectSkill(i);
            break;
          }
        }
        if (state.perkState.rerolls > 0 && x >= 250 && x <= 350 && y >= 650 && y <= 690) {
          state.perkState.rerolls--;
          state.levelUpOptions = getSkillOptions(state.level, loadout, state.levelUpSource === 'PHOENIX' ? 1 : 3, undefined, state.perkState, pilotStars);
        }
      } else if (state.status === 'GAMEOVER' || state.status === 'VICTORY') {
        if (state.particles.length === 0) {
          if (onRunEnd) onRunEnd(state.score, state.intelDropped, state.status === 'VICTORY');
          setScreen('MENU');
        }
      } else if (state.status === 'PLAYING' || state.status === 'BOSS_FIGHT' || state.status === 'BOSS_WARNING') {
        if (x >= 530 && x <= 590 && y >= 10 && y <= 50) {
          const id = Date.now();
          setLocalRipples(prev => [...prev, { id, x: e.clientX, y: e.clientY }]);
          setTimeout(() => {
            setLocalRipples(prev => prev.filter(r => r.id !== id));
          }, 500);
          setIsPaused(true);
          return;
        }

        if (settingsRef.current.controlType === 'MOUSE_TOUCH') {
          const dx = x - 520;
          const dy = y - 720;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= 40) {
            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'SkillButton' }));
            return;
          }

          if (loadout.plane === 'Hive') {
            const dx2 = x - 420;
            const dy2 = y - 720;
            const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
            if (dist2 <= 30) {
              window.dispatchEvent(new KeyboardEvent('keydown', { key: 'FormationButton' }));
              return;
            }
          }
        }

        const now = Date.now();
        if (now - state.player.lastSpace < 300) {
          let activated = false;
          if (loadout.pilot === 'Eva' && state.player.skillCooldown <= 0) {
            state.player.skillActive = loadout.perks.includes('reckless_abandon') ? 240 : 120; // 4s or 2s
            state.player.skillCooldown = getSkillCooldown('Eva', loadout.perks, pilotStars);
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Elara' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Elara', loadout.perks, pilotStars);
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            
            if (pilotStars >= 5) {
              state.skills.elaraPortal = { x: state.player.x, y: state.player.y - 120, timer: 150 }; // Reduced animation timer
              audioManager.playExplosion(); // "thud" sound
              state.screenShake = 15; // screen shake
              
              for (let i = 0; i < 10; i++) {
                state.orbs.push({ x: state.player.x + (Math.random() - 0.5) * 100, y: state.player.y - 120 - Math.random() * 50, type: 'EXP', vy: 1 });
              }
              const pwrTypes: ('PWR_MULTI' | 'PWR_ALLY' | 'PWR_DMG' | 'PWR_ATK_SPD' | 'PWR_MOVE_SPD' | 'PWR_SHIELD' | 'PWR_BOMB' | 'PWR_CRIT' | 'PWR_MAGNET' | 'PWR_FREEZE')[] = ['PWR_MULTI', 'PWR_ALLY', 'PWR_DMG', 'PWR_ATK_SPD', 'PWR_MOVE_SPD', 'PWR_SHIELD', 'PWR_BOMB', 'PWR_CRIT', 'PWR_MAGNET', 'PWR_FREEZE'];
              state.orbs.push({ x: state.player.x - 30, y: state.player.y - 120, type: pwrTypes[Math.floor(Math.random() * pwrTypes.length)], vy: 1 });
              state.orbs.push({ x: state.player.x + 30, y: state.player.y - 120, type: pwrTypes[Math.floor(Math.random() * pwrTypes.length)], vy: 1 });
              state.orbs.push({ x: state.player.x, y: state.player.y - 120, type: 'PWR_SHIELD', vy: 1 });
            } else {
              state.skills.carePackage = { x: state.player.x, y: state.player.y - 120, timer: 60 }; // 1 second delay
            }
            activated = true;
          } else if (loadout.pilot === 'Berto' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Berto', loadout.perks, pilotStars);
            // Shoot blackhole bullet
            state.bullets.push({
              x: state.player.x, y: state.player.y - 20, startX: state.player.x, startY: state.player.y - 20,
              vx: 0, vy: -10, color: '#ff00ff', size: 20, isEnemy: false,
              maxDistance: 600, damage: 0, isBlackHole: true, planeType: loadout.plane
            });
            activated = true;
          } else if (loadout.pilot === 'Sam' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Sam', loadout.perks, pilotStars);
            state.skills.meteorChannelTimer = 15; // 0.25 second delay
            state.skills.meteorTarget = { x: 300, y: 300 };
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Kuduruy' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Kuduruy', loadout.perks, pilotStars);
            state.skills.disintegrateActive = pilotStars >= 5 ? 150 : 60; // 2.5 seconds or 1 second
            // Reset beta shield if applicable
            if (loadout.plane === 'Beta') {
              state.skills.betaShieldActive = true;
              state.skills.betaShieldCooldown = 0;
            }
            // Clear enemy bullets
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Kira' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Kira', loadout.perks, pilotStars);
            state.player.skillActive = 300; // 5 seconds
            state.perkState.shredderKiraExtension = 0;
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Falcon' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Falcon', loadout.perks, pilotStars);
            let dmg = 25;
            if (pilotStars >= 1 && loadout.pilot === 'Falcon' && loadout.plane === 'Genesis') dmg *= (pilotStars >= 3 ? 1.5 : 1.25);
            const count = pilotStars >= 5 ? 24 : 12;
            
            if (pilotStars >= 5) {
              state.skills.falconLaserSights = 30; // 0.5 seconds of laser sights
              state.skills.falconMissilesQueue = { count, dmg, timer: 30 };
            } else {
              for (let i = 0; i < count; i++) {
                const angle = -Math.PI + (Math.PI / (count - 1)) * i;
                state.bullets.push({
                  x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
                  vx: Math.cos(angle) * 8, vy: Math.sin(angle) * 8,
                  color: '#ff8800', size: state.stats.bulletSize * 1.5, isEnemy: false,
                  maxDistance: 1500, damage: dmg, homing: true,
                  planeType: loadout.plane, isFalconSkill: true
                });
              }
            }
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            activated = true;
          } else if (loadout.pilot === 'Gale' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Gale', loadout.perks, pilotStars);
            state.skills.tornado.active = true;
            state.skills.tornado.timer = pilotStars >= 5 ? 300 : 180; // 5 seconds or 3 seconds
            state.skills.tornado.collectedBullets = [];
            activated = true;
          } else if (loadout.pilot === 'Torque' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Torque', loadout.perks, pilotStars);
            const copyTimer = (pilotStars >= 5 ? 360 : 300) + (loadout.perks.includes('deterrence') ? 120 : 0);
            state.skills.torqueCopy = {
              x: state.player.x,
              y: state.player.y,
              timer: copyTimer,
              statsMult: pilotStars >= 5 ? 0.9 : 0.8, cooldown: 0, overloadTimer: (pilotStars >= 3 && loadout.plane === 'Interceptor') ? 60 : 0
            };
            if (loadout.plane === 'Hive') {
              state.skills.torqueDrones = [
                { x: state.player.x - 30, y: state.player.y, timer: copyTimer, cooldown: 0 },
                { x: state.player.x + 30, y: state.player.y, timer: copyTimer, cooldown: 0 }
              ];
            }
            if (pilotStars >= 5) {
              state.bullets = state.bullets.filter(b => !b.isEnemy);
            }
            activated = true;
          } else if (loadout.pilot === 'Viper' && (state.player.skillCooldown <= 0 || (loadout.plane === 'Interceptor' && state.skills.viperStoredSkills && state.skills.viperStoredSkills > 0))) {
            if (state.player.skillCooldown <= 0) {
              state.player.skillCooldown = getSkillCooldown('Viper', loadout.perks, pilotStars);
            } else if (loadout.plane === 'Interceptor' && state.skills.viperStoredSkills && state.skills.viperStoredSkills > 0) {
              state.skills.viperStoredSkills--;
            }
            
            let bonus = 0;
            if (loadout.plane === 'Genesis' && state.skills.viperGenesisBonus) {
              bonus = state.skills.viperGenesisBonus;
              state.skills.viperGenesisBonus = 0;
            }
            
            const hasAcePilot = (loadout.perks || []).includes('ace_pilot');
            const maxDuration = (hasAcePilot ? 42 : 30) + bonus;
            state.player.skillActive = maxDuration; // 0.7s or 0.5s of immunity + bonus
            state.skills.viperMaxSkillActive = maxDuration;
            state.skills.viperPerfectFlipTimer = hasAcePilot ? 30 : 18; // 0.5s or 0.3s window for perfect flip
            activated = true;
          } else if (loadout.pilot === 'Goldilocks' && state.player.skillCooldown <= 0) {
            state.player.skillCooldown = getSkillCooldown('Goldilocks', loadout.perks, pilotStars);
            const awakened = pilotStars >= 5;
            let duration = awakened ? 120 : 108;
            if (loadout.perks.includes('perfect_timing')) {
              duration += 30; // Add 0.5 seconds
            }
            state.skills.goldilocksZone = { 
              x: state.player.x, 
              y: state.player.y + 150, 
              radius: 350, 
              thickness: 100, 
              timer: duration, 
              awakened 
            };
            activated = true;
          }
          if (activated) audioManager.playSkill(loadout.pilot);
        }
        state.player.lastSpace = now;
      }
      handlePointerMove(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      state.player.pointerDownX = undefined;
      state.player.pointerDownY = undefined;
      state.player.shipDownX = undefined;
      state.player.shipDownY = undefined;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);

    const drawSprite = (name: string, x: number, y: number, scale: number, alpha = 1, hitEffect = false, flashEffect = false) => {
      const cachedCanvas = spriteCache.get(name);
      if (!cachedCanvas) return;
      const width = cachedCanvas.width * scale;
      const height = cachedCanvas.height * scale;
      
      const prevAlpha = ctx.globalAlpha;
      if (alpha !== 1) {
        ctx.globalAlpha = alpha * prevAlpha;
      }
      if (flashEffect) {
        ctx.filter = 'brightness(1000%) drop-shadow(0 0 10px white)';
      } else if (hitEffect) {
        ctx.filter = 'brightness(200%) drop-shadow(0 0 5px white)';
      }
      ctx.drawImage(cachedCanvas, x - width / 2, y - height / 2, width, height);
      if (flashEffect || hitEffect) {
        ctx.filter = 'none';
      }
      if (alpha !== 1) {
        ctx.globalAlpha = prevAlpha;
      }
    };

    const spawnEnemy = (type: 'scout' | 'fighter' | 'heavy' | 'drone' | 'cruiser' | 'stealth' | 'vanguard' | 'sentinel' | 'destroyer', customX?: number, customY?: number) => {
      let hp = 2;
      let vx = 0;
      let vy = 3;
      if (type === 'fighter') { hp = 6; vy = 4; }
      if (type === 'heavy') { hp = 20; vy = 1.5; }
      if (type === 'drone') { hp = 2; vy = 2.5; }
      if (type === 'stealth') { hp = 8; vy = 6; }
      if (type === 'cruiser') { hp = 30; vy = 1.2; }
      if (type === 'vanguard') { hp = 25; vy = 3; }
      if (type === 'sentinel') { hp = 20; vy = 2; }
      if (type === 'destroyer') { hp = 50; vy = 1; }
      
      // Exponential scaling + Endless support
      const endlessMult = isEndless ? (1 + Math.floor(state.endlessTime / 3600) * 0.3) : 1;
      const difficultyMult = (1 + Math.pow(state.stage - 1, 1.3) * 0.3) * endlessMult;
      const speedMult = (1 + Math.pow(state.stage - 1, 1.1) * 0.05) * (isEndless ? 1 + Math.floor(state.endlessTime / 3600) * 0.05 : 1);
      
      // AI Director: Scale HP based on player DPS
      const theoreticalDps = state.stats.damage * state.stats.fireRate * (state.stats.multishot || 1);
      const expectedDps = isEndless ? 50 * (1 + state.endlessTime / 3600) : 50 * Math.pow(state.stage, 1.5);
      const dpsRatio = Math.max(0.8, Math.min(2.0, theoreticalDps / expectedDps));
      const hpDpsMult = Math.max(1, dpsRatio * 0.75); // Up to 50% more HP if overperforming
      
      hp = Math.floor(hp * difficultyMult * hpDpsMult);
      vy = vy * speedMult;

      // Tension relief: slow down enemies if player is on last life
      if (state.lives === 1) {
        vy *= 0.85;
      }
      
      const isPowerup = Math.random() < (loadout.perks.includes('hoarders_luck') ? 0.1 : 0.05);
      const powerupHpMult = loadout.perks.includes('hoarders_luck') ? 1.4 : 2;
      state.enemies.push({
        id: Math.random(),
        x: customX !== undefined ? customX : 50 + Math.random() * 500,
        y: customY !== undefined ? customY : -50,
        type, hp: isPowerup ? hp * powerupHpMult : hp, maxHp: isPowerup ? hp * powerupHpMult : hp, vx, vy, timer: 0, sizeScale: type === 'heavy' || type === 'destroyer' ? 2.5 : (type === 'cruiser' || type === 'sentinel' ? 2.0 : 1.5),
        isPowerup
      });
    };

    const spawnOrb = (x: number, y: number, isPowerup?: boolean) => {
      // 100% chance for EXP orb
      state.orbs.push({ x, y, type: 'EXP', vy: 2 });
      // 1% chance for HP orb (1 up)
      if (Math.random() < state.skills.heartDropChance && !state.perkState.lastStandActive) {
        state.orbs.push({ x: x + 10, y, type: 'HP', vy: 2 });
      }
      
      // 5% chance for a random powerup orb even if not a powerup enemy
      if (isPowerup || Math.random() < 0.05) {
        const roll = Math.random();
        let type: 'PWR_MULTI' | 'PWR_ALLY' | 'PWR_DMG' | 'PWR_ATK_SPD' | 'PWR_MOVE_SPD' | 'PWR_SHIELD' | 'PWR_BOMB' | 'PWR_CRIT' | 'PWR_MAGNET' | 'PWR_FREEZE' | 'PWR_TIME_STOP' | 'PWR_GOD_MODE';
        
        if (roll < 0.5) { // Common (50%)
          const commons: any[] = ['PWR_DMG', 'PWR_ATK_SPD', 'PWR_MOVE_SPD'];
          type = commons[Math.floor(Math.random() * commons.length)];
        } else if (roll < 0.75) { // Uncommon (25%)
          const uncommons: any[] = ['PWR_SHIELD', 'PWR_MAGNET'];
          type = uncommons[Math.floor(Math.random() * uncommons.length)];
        } else if (roll < 0.9) { // Rare (15%)
          const rares: any[] = ['PWR_ALLY', 'PWR_CRIT'];
          type = rares[Math.floor(Math.random() * rares.length)];
        } else if (roll < 0.98) { // Epic (8%)
          const epics: any[] = ['PWR_MULTI', 'PWR_BOMB', 'PWR_FREEZE'];
          type = epics[Math.floor(Math.random() * epics.length)];
        } else { // Mythic (2%)
          const mythics: any[] = ['PWR_TIME_STOP', 'PWR_GOD_MODE'];
          type = mythics[Math.floor(Math.random() * mythics.length)];
        }
        state.orbs.push({ x: x - 10, y, type, vy: 1.5 });
      }
    };

    const fireEnemyBullet = (x: number, y: number, vx: number, vy: number, size = 6, color = '#ff00ff', isLaser = false, isMissile = false, isFire = false, isWiggling = false) => {
      // Determine which boss is firing based on proximity
      let isFromBoss1 = false;
      let isFromBoss2 = false;
      
      if (state.boss) {
        if (Math.abs(x - state.boss.x) < 100 && Math.abs(y - state.boss.y) < 100) {
          isFromBoss1 = true;
        }
        if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && Math.abs(x - state.boss.x2) < 100 && Math.abs(y - state.boss.y2) < 100) {
          isFromBoss2 = true;
        }
        
        // If it's closer to boss2, it's from boss2
        if (isFromBoss1 && isFromBoss2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
          const dist1 = Math.pow(x - state.boss.x, 2) + Math.pow(y - state.boss.y, 2);
          const dist2 = Math.pow(x - state.boss.x2, 2) + Math.pow(y - state.boss.y2, 2);
          if (dist2 < dist1) {
            isFromBoss1 = false;
          } else {
            isFromBoss2 = false;
          }
        }
        
        if (isFromBoss1 && state.boss.hp <= 0) return;
        if (isFromBoss2 && state.boss.hp2 !== undefined && state.boss.hp2 <= 0) return;
      }
      
      if (state.frame % 5 === 0) audioManager.playEnemyShoot(color);
      state.bullets.push({ x, y, startX: x, startY: y, vx, vy, color, size, isEnemy: true, maxDistance: 1000, damage: 1, isLaser, isMissile, isFire, isWiggling, wiggleOffset: Math.random() * Math.PI * 2 });
    };

    const getBossHp = (stageIndex: number, isTwin: boolean) => {
      let baseHp = 1000 + (stageIndex - 1) * 200;
      if (isTwin) {
        baseHp = baseHp * 0.75;
      }
      const multiplier = 1 + (planeLevel * 0.3) + (pilotStars * 0.3);
      return Math.floor(baseHp * multiplier);
    };

    const getBossDebuffMult = (boss: NonNullable<GameState['boss']>, isTwin2: boolean = false) => {
      const hpPercent = isTwin2 && boss.hp2 !== undefined && boss.maxHp2 !== undefined ? boss.hp2 / boss.maxHp2 : boss.hp / boss.maxHp;
      return hpPercent > 0.3 ? 0.6 : 0.2; // 40% reduction above 30%, 80% reduction below
    };

    const getBossCritMult = (boss: NonNullable<GameState['boss']>, isTwin2: boolean = false) => {
      const hpPercent = isTwin2 && boss.hp2 !== undefined && boss.maxHp2 !== undefined ? boss.hp2 / boss.maxHp2 : boss.hp / boss.maxHp;
      return hpPercent > 0.3 ? 0.65 : 0.30; // 35% reduction above 30%, 70% reduction below
    };

    const applyBossDamage = (boss: NonNullable<GameState['boss']>, damage: number, isTwin2: boolean = false): boolean => {
      const currentWorld = Math.ceil(state.stage / 5);
      const drPer2Percent = 1.0 + currentWorld * 0.2;

      if (isTwin2) {
        if (boss.hp2 === undefined || boss.maxHp2 === undefined) return false;
        if (boss.invulnTimer2 && boss.invulnTimer2 > 0) return false;
        
        const hpLostPercent = 1 - (boss.hp2 / boss.maxHp2);
        const dr = Math.floor(hpLostPercent * 100 / 2) * (drPer2Percent / 100);
        let finalDamage = damage * Math.max(0, 1 - dr);
        if (boss.markedTimer2 && boss.markedTimer2 > 0) finalDamage *= 1.3;
        
        boss.hp2 -= finalDamage;
        
        if (boss.hp2 <= boss.maxHp2 * 0.29 && !boss.hasTriggeredInvuln2) {
          boss.hasTriggeredInvuln2 = true;
          boss.invulnTimer2 = 108; // 1.8 seconds
          boss.hp2 = boss.maxHp2 * 0.29;
        }
        return true;
      } else {
        if (boss.invulnTimer && boss.invulnTimer > 0) return false;
        
        const hpLostPercent = 1 - (boss.hp / boss.maxHp);
        const dr = Math.floor(hpLostPercent * 100 / 2) * (drPer2Percent / 100);
        let finalDamage = damage * Math.max(0, 1 - dr);
        if (boss.markedTimer && boss.markedTimer > 0) finalDamage *= 1.3;
        
        boss.hp -= finalDamage;
        
        if (boss.hp <= boss.maxHp * 0.29 && !boss.hasTriggeredInvuln) {
          boss.hasTriggeredInvuln = true;
          boss.invulnTimer = 108; // 1.8 seconds
          boss.hp = boss.maxHp * 0.29;
        }
        return true;
      }
    };

    const update = () => {
      if (state.pendingAnvilForge) {
        const { remove, add } = state.pendingAnvilForge;
        remove.forEach(id => {
          const index = state.acquiredSkills.findIndex(s => s.id === id);
          if (index !== -1) state.acquiredSkills.splice(index, 1);
        });
        state.acquiredSkills.push(add);
        recalculateStats();
        state.pendingAnvilForge = undefined;
      }

      if (state.status === 'LEVEL_UP' && state.skillAnimationTimer !== undefined && state.skillAnimationTimer > 0) {
        state.skillAnimationTimer--;
        if (state.skillAnimationTimer <= 0) {
          applySkill(state.selectedSkillIndex!);
          state.selectedSkillIndex = undefined;
        }
      }

      state.skills.activeLasers = [];
      state.skills.activeTethers = [];
      
      // Cache skill checks for performance
      // Cache skill lookups in a Set for O(1) checks
      const skillIds = new Set((state.acquiredSkills || []).map(s => s.id));
      const hasSoulReaper = skillIds.has('soul_reaper');
      const hasDeathMark = skillIds.has('death_mark');
      const hasOverload = skillIds.has('overload');
      const hasLeechSeed = skillIds.has('leech_seed');
      const hasChainLightning = skillIds.has('chain_lightning');
      const hasExplosiveMunitions = skillIds.has('explosive_munitions');
      const hasBloodThirst = skillIds.has('blood_thirst');
      const hasScavenger = skillIds.has('scavenger');
      const hasBerserkerRage = skillIds.has('berserker_rage');

      // Update Background Elements
      state.clouds.forEach(c => {
        c.y += c.speed;
        if (c.y > 850) { c.y = -100; c.x = Math.random() * 600; }
      });
      state.stars.forEach(s => {
        s.y += s.speed;
        if (s.y > 850) { s.y = -10; s.x = Math.random() * 600; }
      });
      
      if (Math.random() < 0.02) {
        state.shootingStars.push({
          x: Math.random() * 600,
          y: -50,
          length: Math.random() * 100 + 50,
          speed: Math.random() * 15 + 10,
          angle: Math.PI / 4 + (Math.random() - 0.5) * 0.2,
          life: 0,
          maxLife: 60
        });
      }
      state.shootingStars.forEach(ss => {
        ss.x += Math.cos(ss.angle) * ss.speed;
        ss.y += Math.sin(ss.angle) * ss.speed;
        ss.life++;
      });
      state.shootingStars = state.shootingStars.filter(ss => ss.life < ss.maxLife);

      state.nebulas.forEach(n => {
        n.y += n.speed;
        if (n.y - n.radius > 850) { n.y = -n.radius; n.x = Math.random() * 600; }
      });
      state.asteroids.forEach(a => {
        a.y += a.speed;
        a.rot += a.rotSpeed;
        if (a.y - a.size > 850) { a.y = -a.size; a.x = Math.random() * 600; }
      });

      if (state.skills.timeWarpCooldown > 0) state.skills.timeWarpCooldown--;

      // Update Particles
      const nextParticles = [];
      const maxParticles = 400;
      const startIdx = Math.max(0, state.particles.length - maxParticles);
      for (let i = startIdx; i < state.particles.length; i++) {
        const p = state.particles[i];
        p.x += p.vx; p.y += p.vy; p.life--;
        if (p.life > 0) {
          nextParticles.push(p);
        }
      }
      state.particles = nextParticles;

      if (state.status === 'STARTING') {
        state.player.y += (700 - state.player.y) * 0.05;
        
        // Entry effects
        if (loadout.plane === 'Genesis') {
          // Shimmer effect
          if (Math.random() < 0.3) {
            state.particles.push({
              x: state.player.x + (Math.random() - 0.5) * 40,
              y: state.player.y + (Math.random() - 0.5) * 40,
              vx: 0, vy: 1, life: 10, maxLife: 10, color: '#ffffff', size: 2 + Math.random() * 3
            });
            state.particles.push({
              x: state.player.x + (Math.random() - 0.5) * 40,
              y: state.player.y + (Math.random() - 0.5) * 40,
              vx: 0, vy: 1, life: 10, maxLife: 10, color: '#ffd700', size: 2 + Math.random() * 3
            });
          }
        } else if (loadout.plane === 'Interceptor') {
          // Smoke trail
          state.particles.push({
            x: state.player.x + (Math.random() - 0.5) * 10,
            y: state.player.y + 20,
            vx: (Math.random() - 0.5) * 0.5,
            vy: -2 - Math.random() * 2,
            life: 20, maxLife: 20, color: '#333333', size: 4 + Math.random() * 4
          });
        }

        if (state.player.y <= 701) {
          state.player.y = 700;
          if (isBossRush && state.bossRushIndex === 0) {
            audioManager.playLevelUp();
            state.previousStatus = 'BOSS_WARNING';
            state.status = 'LEVEL_UP';
            state.levelUpSource = 'LEVEL';
            state.skillsToChoose = 1;
            if (loadout.perks.includes('second_opinion')) state.perkState.rerolls++;
            state.levelUpOptions = getSkillOptions(state.level, loadout, 3, undefined, state.perkState, pilotStars);
          } else {
            state.status = 'PLAYING';
          }
        }
        if (state.miniGenesis) {
          state.miniGenesis.x = state.player.x - 40;
          state.miniGenesis.y = state.player.y + 20;
        }
        return;
      }

      if (state.status !== 'PLAYING' && state.status !== 'BOSS_FIGHT' && state.status !== 'BOSS_WARNING' && state.status !== 'STAGE_CLEAR') return;

      state.frame++;
      if (state.status === 'PLAYING' && isEndless) state.endlessTime++;

      if (state.skills.timeWarpTimer > 1) {
        // Time warp is now applied on hit
      }

      if (state.skills.disintegrateActive > 0) {
        state.skills.disintegrateActive--;
        
        // Calculate sweep angle for 5-star Kuduruy
        let angle = 0;
        if (pilotStars >= 5 && loadout.pilot === 'Kuduruy') {
          // Sweeps left and right over 2.5 seconds (150 frames)
          // 1.5 full sweeps
          angle = Math.sin((150 - state.skills.disintegrateActive) / 150 * Math.PI * 3) * (Math.PI / 4);
        }
        
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        
        // Massive lasers effect
        const dmgPerFrame = 350 / 60;
        state.enemies.forEach(e => {
          const dx = e.x - state.player.x;
          const dy = e.y - state.player.y;
          // Only hit enemies above the player (or slightly below)
          if (dy < 20) {
            const dist = Math.abs(dx * cosA + dy * sinA);
            if (dist < 60) e.hp -= dmgPerFrame;
          }
        });
        if (state.boss) {
          const dx = state.boss.x - state.player.x;
          const dy = state.boss.y - state.player.y;
          if (dy < 20) {
            const dist = Math.abs(dx * cosA + dy * sinA);
            if (dist < 60 * state.boss.sizeScale) applyBossDamage(state.boss, dmgPerFrame);
          }
          if (state.boss.isTwin && state.boss.x2 !== undefined) {
            const dx2 = state.boss.x2 - state.player.x;
            const dy2 = (state.boss.y2 || state.boss.y) - state.player.y;
            if (dy2 < 20) {
              const dist2 = Math.abs(dx2 * cosA + dy2 * sinA);
              if (dist2 < 60 * (state.boss.sizeScale2 || state.boss.sizeScale)) {
                if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, dmgPerFrame, true);
                else applyBossDamage(state.boss, dmgPerFrame);
              }
            }
          }
        }
        // Clear enemy bullets in laser path
        state.bullets = state.bullets.filter(b => {
          if (!b.isEnemy) return true;
          const dx = b.x - state.player.x;
          const dy = b.y - state.player.y;
          if (dy >= 20) return true;
          const dist = Math.abs(dx * cosA + dy * sinA);
          return dist > 60;
        });
        
        if (loadout.perks.includes('wrath_of_the_ancients') && Math.floor(state.frame) % 5 === 0) {
          state.skills.scorchedTrails.push({ x: state.player.x, y: state.player.y, timer: 300, angle: angle }); // 5 seconds
        }
      }
      
      if (state.skills.scorchedTrails.length > 0) {
        const defaultDmgPerFrame = 70 / 60; // 70 dps (20% of Disintegrate's 350 dps)
        
        // Update timers
        state.skills.scorchedTrails.forEach(trail => trail.timer--);
        
        // Apply damage to enemies
        state.enemies.forEach(e => {
          let totalDmg = 0;
          state.skills.scorchedTrails.forEach(trail => {
            if (trail.isBurnZone && trail.y !== undefined) {
              const dx = e.x - trail.x;
              const dy = e.y - trail.y;
              const r = trail.radius || 80;
              if (dx * dx + dy * dy < r * r) {
                totalDmg += trail.damage || defaultDmgPerFrame;
              }
            } else {
              const trailAngle = trail.angle || 0;
              const cosA = Math.cos(trailAngle);
              const sinA = Math.sin(trailAngle);
              const dx = e.x - trail.x;
              const dy = e.y - (trail.y || 800);
              if (dy < 20) {
                const dist = Math.abs(dx * cosA + dy * sinA);
                if (dist < 60) {
                  totalDmg += trail.damage || defaultDmgPerFrame;
                }
              }
            }
          });
          if (totalDmg > 0) e.hp -= totalDmg;
        });
        
        // Apply damage to boss
        if (state.boss) {
          let bossDmg = 0;
          let twinDmg = 0;
          
          state.skills.scorchedTrails.forEach(trail => {
            const dmg = trail.damage || defaultDmgPerFrame;
            if (trail.isBurnZone && trail.y !== undefined) {
              const dx = state.boss!.x - trail.x;
              const dy = state.boss!.y - trail.y;
              const r = trail.radius || 80;
              const radius = r * state.boss!.sizeScale;
              if (dx * dx + dy * dy < radius * radius) bossDmg += dmg;
              
              if (state.boss!.isTwin && state.boss!.x2 !== undefined && state.boss!.y2 !== undefined) {
                const dx2 = state.boss!.x2 - trail.x;
                const dy2 = state.boss!.y2 - trail.y;
                const radius2 = r * (state.boss!.sizeScale2 || state.boss!.sizeScale);
                if (dx2 * dx2 + dy2 * dy2 < radius2 * radius2) twinDmg += dmg;
              }
            } else {
              const trailAngle = trail.angle || 0;
              const cosA = Math.cos(trailAngle);
              const sinA = Math.sin(trailAngle);
              const dx = state.boss!.x - trail.x;
              const dy = state.boss!.y - (trail.y || 800);
              if (dy < 60 * state.boss!.sizeScale) {
                const dist = Math.abs(dx * cosA + dy * sinA);
                if (dist < 60 * state.boss!.sizeScale) {
                  bossDmg += dmg;
                }
              }
              if (state.boss!.isTwin && state.boss!.x2 !== undefined) {
                const dx2 = state.boss!.x2 - trail.x;
                const dy2 = state.boss!.y2! - (trail.y || 800);
                if (dy2 < 60 * (state.boss!.sizeScale2 || state.boss!.sizeScale)) {
                  const dist2 = Math.abs(dx2 * cosA + dy2 * sinA);
                  if (dist2 < 60 * (state.boss!.sizeScale2 || state.boss!.sizeScale)) {
                    twinDmg += dmg;
                  }
                }
              }
            }
          });
          
          if (bossDmg > 0) applyBossDamage(state.boss, bossDmg);
          if (twinDmg > 0) {
            if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, twinDmg, true);
            else applyBossDamage(state.boss, twinDmg);
          }
        }
        
        state.skills.scorchedTrails = state.skills.scorchedTrails.filter(t => t.timer > 0);
      }

      if (state.skills.betaShieldCooldown > 0) state.skills.betaShieldCooldown--;
      if (state.skills.betaMiniImplosionCooldown > 0) state.skills.betaMiniImplosionCooldown--;
      if (state.skills.bertoGenesisCooldown > 0) state.skills.bertoGenesisCooldown--;
      if (state.skills.kiraVoltCooldown > 0) state.skills.kiraVoltCooldown--;

      if (state.skills.orbitalStrikeTimer > 0) {
        state.skills.orbitalStrikeTimer++;
        if (state.skills.orbitalStrikeTimer > 420) { // 7s
          state.skills.orbitalStrikeTimer = 1;
          state.skills.orbitalStrikeX = state.player.x;
        }
        
        if (state.skills.orbitalStrikeTimer < 30) {
          state.enemies.forEach(e => {
            if (Math.abs(e.x - state.skills.orbitalStrikeX) < 50) {
              let dmg = state.stats.damage * 2;
              if (e.markedTimer && e.markedTimer > 0) dmg *= 1.3;
              e.hp -= dmg;
            }
          });
          if (state.boss) {
            if (Math.abs(state.boss.x - state.skills.orbitalStrikeX) < 50 * state.boss.sizeScale) applyBossDamage(state.boss, state.stats.damage * 2);
            if (state.boss.isTwin && state.boss.x2 !== undefined) {
              if (Math.abs(state.boss.x2 - state.skills.orbitalStrikeX) < 50 * (state.boss.sizeScale2 || state.boss.sizeScale)) {
                if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, state.stats.damage * 2, true);
                else applyBossDamage(state.boss, state.stats.damage * 2);
              }
            }
          }
        }
      }

      if (state.skills.deflectorShield.active && state.skills.deflectorShield.hitsLeft < 5) {
        state.skills.deflectorShield.regenTimer++;
        if (state.skills.deflectorShield.regenTimer >= 1200) { // 20s at 60fps
          state.skills.deflectorShield.hitsLeft = 5;
          state.skills.deflectorShield.regenTimer = 0;
        }
      }

      state.skills.blackHoles.forEach(bh => {
        bh.timer--;
        state.enemies.forEach(e => {
          const dx = bh.x - e.x;
          const dy = bh.y - e.y;
          const distSq = dx * dx + dy * dy;
          const radiusSq = bh.radius * bh.radius;
          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq);
            e.x += (dx / dist) * 4;
            e.y += (dy / dist) * 4;
            e.sizeScale = Math.min(e.sizeScale + 0.02, 2.5); // Make them bigger
            
            // Berto Implosion damage: 300 total over 120 frames = 2.5 per frame
            if (bh.radius === 300) {
              e.hp -= 2.5;
            }
          }
        });
        
        if (state.boss) {
          const dx = bh.x - state.boss.x;
          const dy = bh.y - state.boss.y;
          const distSq = dx * dx + dy * dy;
          const radiusSq = bh.radius * bh.radius;
          if (distSq < radiusSq) {
            applyBossDamage(state.boss, (bh.radius === 300 ? 2.5 : 0.5));
          }
          if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
            const dx2 = bh.x - state.boss.x2;
            const dy2 = bh.y - state.boss.y2;
            const distSq2 = dx2 * dx2 + dy2 * dy2;
            if (distSq2 < radiusSq) {
              if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, (bh.radius === 300 ? 2.5 : 0.5), true);
              else applyBossDamage(state.boss, (bh.radius === 300 ? 2.5 : 0.5));
            }
          }
        }
        
        // Remove enemy bullets that get sucked into the black hole
        state.bullets = state.bullets.filter(b => {
          if (!b.isEnemy) return true;
          const dx = bh.x - b.x;
          const dy = bh.y - b.y;
          const distSq = dx * dx + dy * dy;
          const radiusSq = bh.radius * bh.radius;
          if (distSq < radiusSq) {
            if (loadout.perks.includes('event_horizon')) {
              bh.suckedBullets = (bh.suckedBullets || 0) + 1;
            }
            return false;
          }
          return true;
        });
        
        if (bh.timer <= 0 && loadout.perks.includes('event_horizon') && bh.suckedBullets) {
          const oldBoost = state.perkState.eventHorizonBoost;
          state.perkState.eventHorizonBoost = Math.min(1, state.perkState.eventHorizonBoost + bh.suckedBullets * 0.01);
          const boostDiff = state.perkState.eventHorizonBoost - oldBoost;
          
          if (boostDiff > 0) {
            const addedDamage = state.stats.damage * boostDiff;
            state.stats.damage += addedDamage;
            state.perkState.eventHorizonDamageAdded += addedDamage;
          }
          state.perkState.eventHorizonTimer = 300; // 5 seconds
        }
      });
      state.skills.blackHoles = state.skills.blackHoles.filter(bh => bh.timer > 0);

      if (state.skills.torqueCopy && state.skills.torqueCopy.timer > 0) {
        state.skills.torqueCopy.timer--;
        if (state.skills.torqueCopy.overloadTimer && state.skills.torqueCopy.overloadTimer > 0) {
          state.skills.torqueCopy.overloadTimer--;
        }
        if (loadout.perks.includes('deterrence')) {
          state.bullets.forEach(b => {
            if (b.isEnemy) {
              const dx = b.x - state.skills.torqueCopy!.x;
              const dy = b.y - state.skills.torqueCopy!.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 150) {
                b.vx += (dx / dist) * 0.5;
                b.vy += (dy / dist) * 0.5;
              }
            }
          });
        }
        if (loadout.plane === 'Beta') {
          // Beta Synergy: small implosion aura
          const auraRadius = 100;
          const auraDamage = state.stats.damage * 0.5 / 60; // 50% of base damage per second
          state.enemies.forEach(e => {
            const dx = e.x - state.skills.torqueCopy!.x;
            const dy = e.y - state.skills.torqueCopy!.y;
            if (dx * dx + dy * dy < auraRadius * auraRadius) {
              e.hp -= auraDamage;
            }
          });
          if (state.boss) {
            const dx = state.boss.x - state.skills.torqueCopy!.x;
            const dy = state.boss.y - state.skills.torqueCopy!.y;
            if (dx * dx + dy * dy < auraRadius * auraRadius) {
              applyBossDamage(state.boss, auraDamage);
            }
            if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
              const dx2 = state.boss.x2 - state.skills.torqueCopy!.x;
              const dy2 = state.boss.y2 - state.skills.torqueCopy!.y;
              if (dx2 * dx2 + dy2 * dy2 < auraRadius * auraRadius) {
                if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, auraDamage, true);
                else applyBossDamage(state.boss, auraDamage);
              }
            }
          }
        }
      }

      if (state.skills.tornado.active) {
        state.skills.tornado.timer--;
        const tornadoRadius = 150;
        
        // Collect bullets
        state.bullets = state.bullets.filter(b => {
          const dx = state.player.x - b.x;
          const dy = state.player.y - b.y;
          if (dx * dx + dy * dy < tornadoRadius * tornadoRadius) {
            state.skills.tornado.collectedBullets.push(b);
            return false;
          }
          return true;
        });

        if (state.skills.tornado.timer <= 0) {
          state.skills.tornado.active = false;
          const isCriticalPerk = loadout.pilot === 'Gale' && loadout.perks.includes('eye_of_the_storm');
          
          // Release bullets
          const isGenesisSynergy = pilotStars >= 1 && loadout.pilot === 'Gale' && loadout.plane === 'Genesis';
          state.skills.tornado.collectedBullets.forEach((b, i) => {
            let angle = (Math.PI * 2 / state.skills.tornado.collectedBullets.length) * i;
            if (isGenesisSynergy) {
              // Shoot in a forward cone (e.g., 60 degrees spread)
              const spread = pilotStars >= 3 ? Math.PI / 6 : Math.PI / 3;
              if (state.skills.tornado.collectedBullets.length === 1) {
                angle = -Math.PI / 2;
              } else {
                angle = -Math.PI / 2 - spread / 2 + (spread * (i / (state.skills.tornado.collectedBullets.length - 1)));
              }
            }
            const speed = 10;
            
            let baseDamage = b.isEnemy ? state.stats.damage : b.damage;
            let finalDamage = baseDamage;
            if (isCriticalPerk && !b.isCrit) {
              const currentCritMult = state.skills.critDamageMult * (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5 ? 1.5 : 1.0);
              finalDamage = baseDamage * currentCritMult;
            }
            if (isGenesisSynergy && pilotStars >= 3) {
              finalDamage += baseDamage * state.skills.tornado.collectedBullets.length;
            }

            state.bullets.push({
              ...b,
              x: state.player.x,
              y: state.player.y,
              startX: state.player.x,
              startY: state.player.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              isEnemy: false,
              damage: finalDamage,
              isCrit: isCriticalPerk || b.isCrit,
              color: (isCriticalPerk || b.isCrit) ? '#ffff00' : b.color,
              maxDistance: 1500,
              boomerangTimer: b.isBoomerang ? 0 : undefined,
              orbitCenterX: undefined,
              orbitCenterY: undefined
            });
          });
          state.skills.tornado.collectedBullets = [];
          spawnExplosion(state.player.x, state.player.y, '#00ffcc', 30);
          if (pilotStars >= 5) {
            state.screenShake = 30; // violently shakes the camera
          }
        }
      }

      if (state.player.skillActive > 0) {
        state.player.skillActive--;
        if (state.player.skillActive <= 0) {
          state.player.skillActive = 0;
          state.perkState.silentReaperExtension = 0;
        }
      }
      if (state.skills.viperPerfectFlipTimer && state.skills.viperPerfectFlipTimer > 0) {
        state.skills.viperPerfectFlipTimer--;
      }
      if (state.skills.goldilocksZone && state.skills.goldilocksZone.timer > 0) {
        state.skills.goldilocksZone.timer--;
      }
      
      if (loadout.pilot === 'Goldilocks' && loadout.plane === 'Genesis') {
        if (!state.skills.goldilocksGenesisZone) {
          const radius = pilotStars >= 3 ? 80 : 50;
          const threshold = pilotStars >= 3 ? 36 : 60;
          state.skills.goldilocksGenesisZone = { x: 300, y: 700, timer: 0, radius, threshold, active: true };
        }
        state.skills.goldilocksGenesisZone.active = true;
      } else if (state.skills.goldilocksGenesisZone) {
        state.skills.goldilocksGenesisZone.active = false;
      }

      if (state.skills.goldilocksGenesisZone && state.skills.goldilocksGenesisZone.active) {
        const dx = state.player.x - state.skills.goldilocksGenesisZone.x;
        const dy = state.player.y - state.skills.goldilocksGenesisZone.y;
        if (dx * dx + dy * dy <= state.skills.goldilocksGenesisZone.radius * state.skills.goldilocksGenesisZone.radius) {
          state.skills.goldilocksGenesisZone.timer++;
        } else {
          state.skills.goldilocksGenesisZone.timer = 0;
        }
      }
      
      const inGoldilocksZone = (x: number, y: number) => {
        if (!state.skills.goldilocksZone || state.skills.goldilocksZone.timer <= 0) return false;
        const z = state.skills.goldilocksZone;
        const dist = Math.hypot(x - z.x, y - z.y);
        if (dist < z.radius - z.thickness / 2 || dist > z.radius + z.thickness / 2) return false;
        let angle = Math.atan2(y - z.y, x - z.x);
        if (angle < 0) angle += Math.PI * 2;
        return angle >= Math.PI + 0.1 && angle <= Math.PI * 2 - 0.1;
      };
      if (state.player.skillCooldown > 0) {
        state.player.skillCooldown--;
        if (state.player.skillCooldown <= 0 && loadout.pilot === 'Viper' && loadout.plane === 'Interceptor') {
          if (!state.skills.viperStoredSkills) state.skills.viperStoredSkills = 0;
          if (state.skills.viperStoredSkills < 1) { // Max 2 skills (1 active + 1 stored)
            state.skills.viperStoredSkills++;
            state.player.skillCooldown = getSkillCooldown('Viper', loadout.perks, pilotStars);
          }
        }
      }
      
      if (state.skills.falconLaserSights && state.skills.falconLaserSights > 0) {
        state.skills.falconLaserSights--;
      }
      
      if (state.skills.falconMissilesQueue) {
        state.skills.falconMissilesQueue.timer--;
        if (state.skills.falconMissilesQueue.timer <= 0) {
          const { count, dmg } = state.skills.falconMissilesQueue;
          for (let i = 0; i < count; i++) {
            const angle = -Math.PI + (Math.PI / (count - 1)) * i;
            state.bullets.push({
              x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
              vx: Math.cos(angle) * 8, vy: Math.sin(angle) * 8,
              color: '#ff8800', size: state.stats.bulletSize * 1.5, isEnemy: false,
              maxDistance: 1500, damage: dmg, homing: true,
              planeType: loadout.plane, isFalconSkill: true
            });
          }
          state.skills.falconMissilesQueue = undefined;
        }
      }
      if (state.skills.perfectCatchCooldown > 0) state.skills.perfectCatchCooldown--;

      if (state.perkState.eventHorizonTimer > 0) {
        state.perkState.eventHorizonTimer--;
        if (state.perkState.eventHorizonTimer <= 0) {
          state.stats.damage -= state.perkState.eventHorizonDamageAdded;
          state.perkState.eventHorizonDamageAdded = 0;
          state.perkState.eventHorizonBoost = 0;
        }
      }

      if (state.skills.elaraPortal && state.skills.elaraPortal.timer > 0) {
        state.skills.elaraPortal.timer--;
        if (state.skills.elaraPortal.timer <= 0) {
          state.skills.elaraPortal = undefined;
        }
      }

      if (state.skills.carePackage && state.skills.carePackage.timer > 0) {
        state.skills.carePackage.timer--;
        if (state.skills.carePackage.timer <= 0) {
          spawnExplosion(state.skills.carePackage.x, state.skills.carePackage.y, '#00ffaa', 20);
          for (let i = 0; i < 5; i++) {
            state.orbs.push({ x: state.skills.carePackage.x + (Math.random() - 0.5) * 100, y: state.skills.carePackage.y - 50 - Math.random() * 50, type: 'EXP', vy: 1 });
          }
          const pwrTypes: ('PWR_MULTI' | 'PWR_ALLY' | 'PWR_DMG' | 'PWR_ATK_SPD' | 'PWR_MOVE_SPD' | 'PWR_SHIELD' | 'PWR_BOMB' | 'PWR_CRIT' | 'PWR_MAGNET' | 'PWR_FREEZE')[] = ['PWR_MULTI', 'PWR_ALLY', 'PWR_DMG', 'PWR_ATK_SPD', 'PWR_MOVE_SPD', 'PWR_SHIELD', 'PWR_BOMB', 'PWR_CRIT', 'PWR_MAGNET', 'PWR_FREEZE'];
          const type = pwrTypes[Math.floor(Math.random() * pwrTypes.length)];
          state.orbs.push({ x: state.skills.carePackage.x, y: state.skills.carePackage.y - 80, type, vy: 1 });
          if (loadout.perks.includes('strategic_mastermind')) {
            const type2 = pwrTypes[Math.floor(Math.random() * pwrTypes.length)];
            state.orbs.push({ x: state.skills.carePackage.x + 30, y: state.skills.carePackage.y - 80, type: type2, vy: 1 });
            state.orbs.push({ x: state.skills.carePackage.x - 20, y: state.skills.carePackage.y - 60, type: 'EXP', vy: 1 });
            state.orbs.push({ x: state.skills.carePackage.x + 20, y: state.skills.carePackage.y - 60, type: 'EXP', vy: 1 });
          }
          audioManager.playExplosion();
          state.skills.carePackage = undefined;
        }
      }

      if (state.skills.meteorChannelTimer > 0) {
        state.skills.meteorChannelTimer--;
        if (state.skills.meteorChannelTimer <= 0 && state.skills.meteorTarget) {
          const startY = -80;
          state.bullets.push({
            x: state.skills.meteorTarget.x, y: startY, startX: state.skills.meteorTarget.x, startY: startY,
            vx: 0, vy: 15, color: '#ff4400', size: 80, isEnemy: false,
            maxDistance: state.skills.meteorTarget.y - startY, damage: 200, isMeteor: true, planeType: loadout.plane
          });
          if (pilotStars >= 5) {
            state.skills.meteorQueue = { count: 2, timer: 120 };
          }
        }
      }

      if (state.skills.meteorQueue && state.skills.meteorQueue.count > 0) {
        state.skills.meteorQueue.timer--;
        if (state.skills.meteorQueue.timer <= 0 && state.skills.meteorTarget) {
          const startY = -80;
          state.bullets.push({
            x: state.skills.meteorTarget.x, y: startY, startX: state.skills.meteorTarget.x, startY: startY,
            vx: 0, vy: 15, color: '#ff4400', size: 80, isEnemy: false,
            maxDistance: state.skills.meteorTarget.y - startY, damage: 200, isMeteor: true, planeType: loadout.plane
          });
          state.skills.meteorQueue.count--;
          if (state.skills.meteorQueue.count > 0) {
            state.skills.meteorQueue.timer = 120;
          }
        }
      }

      // Player Movement
      if (state.status !== 'STAGE_CLEAR') {
        let speed = state.stats.moveSpeed;
        if (loadout.plane === 'Beta') {
          let dirX = 0;
          let dirY = 0;
          const isKeyPressed = state.keys['ArrowLeft'] || state.keys['a'] || state.keys['ArrowRight'] || state.keys['d'] || state.keys['ArrowUp'] || state.keys['w'] || state.keys['ArrowDown'] || state.keys['s'];
          if (settingsRef.current.controlType === 'KEYS' || isKeyPressed) {
            if (state.keys['ArrowLeft'] || state.keys['a']) dirX = -1;
            if (state.keys['ArrowRight'] || state.keys['d']) dirX = 1;
            if (state.keys['ArrowUp'] || state.keys['w']) dirY = -1;
            if (state.keys['ArrowDown'] || state.keys['s']) dirY = 1;
          } else {
            const dx = state.player.targetX - state.player.x;
            const dy = state.player.targetY - state.player.y;
            if (Math.abs(dx) > 2) dirX = Math.sign(dx);
            if (Math.abs(dy) > 2) dirY = Math.sign(dy);
          }
          
          if (dirX !== 0 || dirY !== 0) {
            if (dirX === state.player.lastDirX && dirY === state.player.lastDirY) {
              state.player.momentum = Math.min(1, (state.player.momentum || 0) + 0.03);
            } else {
              state.player.momentum = Math.max(0.2, (state.player.momentum || 0) - 0.1);
              state.player.lastDirX = dirX;
              state.player.lastDirY = dirY;
            }
          } else {
            state.player.momentum = Math.max(0, (state.player.momentum || 0) - 0.05);
            // Keep lastDirX and lastDirY for sliding
          }
          
          speed *= (state.player.momentum || 0);
        }

        if (loadout.plane === 'Beta' && state.skills.betaSpeedBoost) {
          speed *= (1 + state.skills.betaSpeedBoost);
        }
        if (loadout.perks.includes('in_flight_departion')) {
          const hpLost = Math.max(0, state.stats.maxHealth - state.lives);
          speed *= (1 + hpLost * 0.15);
        }
        if (loadout.perks.includes('reckless_abandon') && loadout.pilot === 'Eva' && state.player.skillActive > 0) {
          const decay = state.player.skillActive / 240;
          speed *= (1.0 - 0.5 * decay);
        }
        
        state.player.lastX = state.player.x;
        state.player.lastY = state.player.y;

        // Auto-move up if spawned off-screen
        if (state.player.y > 780) {
          state.player.y -= speed;
          state.player.targetY = state.player.y;
        } else {
          const isKeyPressed = state.keys['ArrowLeft'] || state.keys['a'] || state.keys['ArrowRight'] || state.keys['d'] || state.keys['ArrowUp'] || state.keys['w'] || state.keys['ArrowDown'] || state.keys['s'];
          if (settingsRef.current.controlType === 'KEYS' || isKeyPressed) {
            if (loadout.plane === 'Beta') {
              if (state.player.lastDirX === -1 && state.player.x > 20) state.player.x -= speed;
              if (state.player.lastDirX === 1 && state.player.x < 580) state.player.x += speed;
              if (state.player.lastDirY === -1 && state.player.y > 20) state.player.y -= speed;
              if (state.player.lastDirY === 1 && state.player.y < 780) state.player.y += speed;
            } else {
              if ((state.keys['ArrowLeft'] || state.keys['a']) && state.player.x > 20) state.player.x -= speed;
              if ((state.keys['ArrowRight'] || state.keys['d']) && state.player.x < 580) state.player.x += speed;
              if ((state.keys['ArrowUp'] || state.keys['w']) && state.player.y > 20) state.player.y -= speed;
              if ((state.keys['ArrowDown'] || state.keys['s']) && state.player.y < 780) state.player.y += speed;
            }
            state.player.targetX = state.player.x;
            state.player.targetY = state.player.y;
          } else {
            // Mouse/Touch interpolation
            const dx = state.player.targetX - state.player.x;
            const dy = state.player.targetY - state.player.y;
            
            let moveX = dx * 0.2;
            let moveY = dy * 0.2;
            
            if (loadout.plane === 'Beta') {
               const dist = Math.sqrt(moveX*moveX + moveY*moveY);
               if (dist > speed) {
                  moveX = (moveX / dist) * speed;
                  moveY = (moveY / dist) * speed;
               }
            }
            
            state.player.x += moveX;
            state.player.y += moveY;
            
            // Clamp
            if (state.player.x < 20) state.player.x = 20;
            if (state.player.x > 580) state.player.x = 580;
            if (state.player.y < 20) state.player.y = 20;
            if (state.player.y > 780) state.player.y = 780;
          }
        }
      }

      if (planeTalent >= 5 || (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5)) {
        if (!state.player.trail) state.player.trail = [];
        state.player.trail.unshift({ x: state.player.x, y: state.player.y });
        if (state.player.trail.length > 10) state.player.trail.pop();
      }
      
      if (state.player.lastX !== undefined && state.player.lastY !== undefined) {
        const dx = state.player.x - state.player.lastX;
        const dy = state.player.y - state.player.lastY;
        if (dx * dx + dy * dy < 1) {
          state.player.stationaryTimer = (state.player.stationaryTimer || 0) + 1;
        } else {
          state.player.stationaryTimer = 0;
        }
      } else {
        state.player.stationaryTimer = 0;
      }

      const distanceBetween = (p1: {x: number, y: number}, p2: {x: number, y: number}) => {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return Math.sqrt(dx * dx + dy * dy);
      };
      
      const createStaticFire = (x: number, y: number) => {
        state.particles.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + 5,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 20, maxLife: 20, color: '#ffaa00', size: 6 + Math.random() * 4
        });
      };

      const dropNapalm = (currentPos: {x: number, y: number}, lastPos: {x: number, y: number}) => {
        const particleSize = 10;
        let dist = distanceBetween(currentPos, lastPos);
        
        // If the ship moved a lot, drop extra "filler" particles
        if (dist > particleSize / 2) { 
            let steps = Math.ceil(dist / (particleSize / 2));
            for (let i = 0; i < steps; i++) {
                let t = i / steps;
                let spawnX = lastPos.x + (currentPos.x - lastPos.x) * t;
                let spawnY = lastPos.y + (currentPos.y - lastPos.y) * t;
                createStaticFire(spawnX, spawnY);
            }
        } else if (state.frame % 2 === 0) {
            createStaticFire(currentPos.x, currentPos.y);
        }
      };

      if (loadout.plane === 'Phoenix' && state.player.lastX !== undefined && state.player.lastY !== undefined) {
        dropNapalm({x: state.player.x, y: state.player.y}, {x: state.player.lastX, y: state.player.lastY});
      }

      // Mini Genesis Movement & Aims
      if (state.miniGenesis) {
        // Eva Synergy: Active movement and aiming
        if (loadout.pilot === 'Eva') {
          if (state.frame % 5 === 0) {
            let nearestEnemy = null;
            let minDistSq = 160000; // 400 * 400 range for targeting
            for (let j = 0; j < state.enemies.length; j++) {
              const e = state.enemies[j];
              const dx = e.x - state.miniGenesis.x;
              const dy = e.y - state.miniGenesis.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < minDistSq) {
                minDistSq = dSq;
                nearestEnemy = e;
              }
            }

            if (nearestEnemy) {
              state.miniGenesis.targetX = nearestEnemy.x;
              state.miniGenesis.targetY = nearestEnemy.y + 100; // Stay below enemy
            } else {
              state.miniGenesis.targetX = state.player.x - 40;
              state.miniGenesis.targetY = state.player.y + 20;
            }
          }
        } else {
          state.miniGenesis.targetX = state.player.x - 40;
          state.miniGenesis.targetY = state.player.y + 20;
        }

        const tx = state.miniGenesis.targetX ?? (state.player.x - 40);
        const ty = state.miniGenesis.targetY ?? (state.player.y + 20);
        state.miniGenesis.x += (tx - state.miniGenesis.x) * 0.1;
        state.miniGenesis.y += (ty - state.miniGenesis.y) * 0.1;
      }

      // removed

      let totalAllies = state.powerups.allies + state.skills.wingmanAllyCount + (pilotStars >= 1 && loadout.pilot === 'Torque' && loadout.plane === 'Hive' ? 2 : 0) + (pilotStars >= 1 && loadout.pilot === 'Sam' && loadout.plane === 'Phoenix' ? (pilotStars >= 3 ? 3 : 2) : 0);
      if (loadout.perks.includes('hive_mind')) totalAllies += 2;
      const maxAllies = loadout.plane === 'Hive' ? (loadout.perks.includes('hive_mind') ? 10 : 8) : 4;
      totalAllies = Math.min(totalAllies, maxAllies);

      while (state.powerupAllies.length < totalAllies) {
        state.powerupAllies.push({ x: state.player.x, y: state.player.y });
      }
      while (state.powerupAllies.length > totalAllies) {
        state.powerupAllies.pop();
      }

      state.powerupAllies.forEach((ally, i) => {
        let targetX = state.player.x;
        let targetY = state.player.y + 20;

        if (loadout.plane === 'Hive') {
          if (state.skills.hiveFormation === 'phalanx') {
            const row = Math.floor(i / 2) + 1;
            const side = i % 2 === 0 ? -1 : 1;
            targetX = state.player.x + side * row * 30;
            targetY = state.player.y + row * 20;
          } else {
            const angle = (state.frame * 0.05) + (i * Math.PI * 2 / totalAllies);
            const radius = 50 + Math.floor(i / 4) * 20;
            targetX = state.player.x + Math.cos(angle) * radius;
            targetY = state.player.y + Math.sin(angle) * radius;
          }
        } else {
          const angle = (state.frame * 0.05) + (i * Math.PI * 2 / totalAllies);
          const radius = 50;
          targetX = state.player.x + Math.cos(angle) * radius;
          targetY = state.player.y + Math.sin(angle) * radius;
        }

        ally.x += (targetX - ally.x) * 0.1;
        ally.y += (targetY - ally.y) * 0.1;
      });

      // Genesis Spin (Viper Synergy)
      if (state.skills.genesisSpinTimer && state.skills.genesisSpinTimer > 0) {
        state.skills.genesisSpinTimer--;
        if (state.frame % 3 === 0) {
          const numBullets = 8;
          for (let i = 0; i < numBullets; i++) {
            const angle = (Math.PI * 2 / numBullets) * i + (state.frame * 0.1);
            state.bullets.push({
              x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
              vx: Math.cos(angle) * state.stats.bulletSpeed, vy: Math.sin(angle) * state.stats.bulletSpeed,
              color: '#00ffff', size: state.stats.bulletSize, isEnemy: false,
              maxDistance: state.stats.bulletDistance, damage: state.stats.damage * 0.5,
              pierce: state.skills.pierceCount,
              planeType: 'Genesis'
            });
          }
        }
        if (state.skills.genesisSpinTimer <= 0) {
          state.skills.genesisSpin = false;
        }
      }

      // Player Auto-Shooting
      if (state.player.cooldown > 0) state.player.cooldown--;
      if (state.player.burstCooldown > 0) state.player.burstCooldown--;
      if (state.skills.torqueCopy && state.skills.torqueCopy.timer > 0 && state.skills.torqueCopy.cooldown > 0) {
        state.skills.torqueCopy.cooldown--;
      }
      if (state.skills.torqueDrones) {
        state.skills.torqueDrones.forEach(drone => {
          if (drone.timer > 0) {
            drone.timer--;
            if (drone.cooldown > 0) drone.cooldown--;
          }
        });
      }

      const canShoot = state.player.cooldown <= 0 || (state.player.burstLeft > 0 && state.player.burstCooldown <= 0);
      const canCopyShoot = state.skills.torqueCopy && state.skills.torqueCopy.timer > 0 && state.skills.torqueCopy.cooldown <= 0;
      const canDronesShoot = state.skills.torqueDrones && state.skills.torqueDrones.some(d => d.timer > 0 && d.cooldown <= 0);
      
      const isVoltKuduruy = pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Volt';

      if (canShoot || canCopyShoot || canDronesShoot) {
        if (canShoot && state.player.cooldown <= 0 && loadout.plane === 'Volt' && !isVoltKuduruy) {
          state.player.burstLeft = 3;
          state.player.burstCooldown = 0;
          let baseCooldown = state.stats.fireRate;
          if (loadout.perks.includes('in_flight_departion')) {
            const hpLost = Math.max(0, state.stats.maxHealth - state.lives);
            baseCooldown /= (1 + hpLost * 0.15);
          }
          state.player.cooldown = baseCooldown;
        }

        if (loadout.plane !== 'Volt' || isVoltKuduruy || (canShoot && state.player.burstLeft > 0) || canCopyShoot || canDronesShoot) {
          const isOvercharge = loadout.pilot === 'Eva' && state.player.skillActive > 0;
          let effectiveFireRate = state.stats.fireRate;
          if (loadout.perks.includes('in_flight_departion')) {
            const hpLost = Math.max(0, state.stats.maxHealth - state.lives);
            effectiveFireRate /= (1 + hpLost * 0.15);
          }
          if (loadout.pilot === 'Goldilocks' && loadout.plane === 'Beta') {
            const threshold = pilotStars >= 3 ? 36 : 48; // 0.6s or 0.8s
            if (state.player.stationaryTimer && state.player.stationaryTimer >= threshold) {
              const boost = pilotStars >= 3 ? 2.0 : 1.6; // 100% or 60% increase
              effectiveFireRate /= boost;
            }
          }
          let numBullets = Math.min(10, state.stats.multishot);
          let spreadRad = (state.stats.spreadAngle * Math.PI) / 180;

          if (isOvercharge) {
            const decay = pilotStars >= 5 ? 1.0 : state.player.skillActive / 120; // 1.0 down to 0.0
            const overchargeFireRate = Math.max(2, state.stats.fireRate / 3);
            effectiveFireRate = overchargeFireRate + (state.stats.fireRate - overchargeFireRate) * (1 - decay);
            
            const bonusBullets = Math.floor(10 * decay); // Decays from 10 to 0
            numBullets = Math.min(10, state.stats.multishot + bonusBullets);
            
            const overchargeSpread = state.stats.spreadAngle * 2;
            spreadRad = ((state.stats.spreadAngle + (overchargeSpread - state.stats.spreadAngle) * decay) * Math.PI) / 180;
          }
          
          // Genesis Synergy: Kuduruy (Unending Laser)
          if (pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Genesis') {
            effectiveFireRate = 1;
          }
          
          // Volt Synergy: Kuduruy (Tesla Tether)
          if (isVoltKuduruy) {
            effectiveFireRate = 1;
          }

          if (hasBerserkerRage) {
            const lostHp = state.stats.maxHealth - state.lives;
            if (lostHp > 0) {
              effectiveFireRate /= (1 + lostHp * 0.5);
            }
          }
          
          if (loadout.perks.includes('daredevils_thrill') && state.perkState.daredevilTimer > 0) {
            effectiveFireRate *= 0.25; // +300% fire rate
          }

          if (loadout.plane !== 'Shredder') {
            const shooters = [];
            if (canShoot) shooters.push({ x: state.player.x, y: state.player.y, dmgMult: 1, isCopy: false });
            if (canCopyShoot) shooters.push({ x: state.skills.torqueCopy!.x, y: state.skills.torqueCopy!.y, dmgMult: state.skills.torqueCopy!.statsMult, isCopy: true });
            if (state.skills.torqueDrones) {
              state.skills.torqueDrones.forEach(drone => {
                if (drone.timer > 0 && drone.cooldown <= 0) {
                  shooters.push({ x: drone.x, y: drone.y, dmgMult: state.skills.torqueCopy!.statsMult, isCopy: true });
                  drone.cooldown = effectiveFireRate;
                }
              });
            }

            shooters.forEach(shooter => {
              let localNumBullets = numBullets;
              let localSpreadRad = spreadRad;
              const isCopyOvercharge = shooter.isCopy && state.skills.torqueCopy?.overloadTimer && state.skills.torqueCopy.overloadTimer > 0;
              
              if (isCopyOvercharge) {
                localNumBullets = Math.min(10, state.stats.multishot + 10);
                localSpreadRad = (state.stats.spreadAngle * 2 * Math.PI) / 180;
              }

              if (pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Volt') {
                const targets: { entity: any, distSq: number, isBoss?: boolean, isTwin?: boolean }[] = [];
                
                state.enemies.forEach(e => {
                  if (e.y > -50 && e.y < 850 && e.hp > 0) {
                    const dx = e.x - shooter.x;
                    const dy = e.y - shooter.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq <= state.stats.bulletDistance * state.stats.bulletDistance) {
                      targets.push({ entity: e, distSq });
                    }
                  }
                });
                
                if (state.boss && state.boss.y > -200 && (state.boss.hp > 0 || (state.boss.hp2 !== undefined && state.boss.hp2 > 0))) {
                  if (state.boss.hp > 0) {
                    const dx = state.boss.x - shooter.x;
                    const dy = state.boss.y - shooter.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq <= state.stats.bulletDistance * state.stats.bulletDistance) {
                      targets.push({ entity: state.boss, distSq, isBoss: true });
                    }
                  }
                  if (state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                    const dx2 = (state.boss.x2 || state.boss.x) - shooter.x;
                    const dy2 = (state.boss.y2 || state.boss.y) - shooter.y;
                    const distSq2 = dx2 * dx2 + dy2 * dy2;
                    if (distSq2 <= state.stats.bulletDistance * state.stats.bulletDistance) {
                      targets.push({ entity: state.boss, distSq: distSq2, isBoss: true, isTwin: true });
                    }
                  }
                }
                
                targets.sort((a, b) => a.distSq - b.distSq);
                const selectedTargets = targets.slice(0, localNumBullets);
                
                selectedTargets.forEach(target => {
                  const isCrit = Math.random() < state.stats.criticalChance;
                  const currentCritMult = state.skills.critDamageMult * (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5 ? 1.5 : 1.0);
                  let dmg = isCrit ? state.stats.damage * currentCritMult : state.stats.damage;
                  dmg *= shooter.dmgMult;
                  dmg *= (pilotStars >= 3 ? 0.4 : 0.2); // 1/5th damage per frame, doubled at 3 stars
                  
                  const targetX = target.isTwin ? (target.entity.x2 || target.entity.x) : target.entity.x;
                  const targetY = target.isTwin ? (target.entity.y2 || target.entity.y) : target.entity.y;
                  
                  state.skills.activeTethers.push({
                    x1: shooter.x,
                    y1: shooter.y - 20,
                    x2: targetX,
                    y2: targetY,
                    color: '#00ffff'
                  });
                  
                  if (target.isBoss) {
                    let damageApplied = false;
                    if (target.isTwin) {
                      damageApplied = applyBossDamage(target.entity, dmg, true);
                    } else {
                      damageApplied = applyBossDamage(target.entity, dmg);
                    }
                    if (damageApplied) target.entity.hitTimer = 5;
                  } else {
                    target.entity.hp -= dmg;
                    target.entity.hitTimer = 5;
                  }
                  
                  if (isCrit && Math.random() < 0.1) {
                    state.particles.push({ x: targetX, y: targetY - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#ffff00', size: 10, text: 'CRIT!' });
                  }

                  // Chain logic for tether
                  let chainCount = 3;
                  if (loadout.perks.includes('superconductor')) {
                    chainCount += 2;
                  }

                  let currentEnemyId = target.isBoss ? (target.isTwin ? 'boss_2' : 'boss_1') : target.entity;
                  let visited = new Set([currentEnemyId]);
                  let currentDamage = dmg;
                  let curX = targetX;
                  let curY = targetY;

                  for (let c = 0; c < chainCount; c++) {
                    let nextEnemyId: any = null;
                    let nextEnemyEntity: any = null;
                    let nextX = 0;
                    let nextY = 0;
                    let isNextTwin = false;
                    let minDistSq = 22500; // 150 * 150
                    
                    for (let j = 0; j < state.enemies.length; j++) {
                      const e2 = state.enemies[j];
                      if (visited.has(e2)) continue;
                      const dx = e2.x - curX;
                      const dy = e2.y - curY;
                      const dSq = dx * dx + dy * dy;
                      if (dSq < minDistSq) {
                        minDistSq = dSq;
                        nextEnemyId = e2;
                        nextEnemyEntity = e2;
                        nextX = e2.x;
                        nextY = e2.y;
                      }
                    }

                    if (state.boss) {
                      if (state.boss.hp > 0 && !visited.has('boss_1')) {
                        const dx = state.boss.x - curX;
                        const dy = state.boss.y - curY;
                        const dSq = dx * dx + dy * dy;
                        if (dSq < minDistSq) {
                          minDistSq = dSq;
                          nextEnemyId = 'boss_1';
                          nextEnemyEntity = state.boss;
                          nextX = state.boss.x;
                          nextY = state.boss.y;
                          isNextTwin = false;
                        }
                      }
                      if (state.boss.hp2 !== undefined && state.boss.hp2 > 0 && !visited.has('boss_2')) {
                        const bx2 = state.boss.x2 || state.boss.x;
                        const by2 = state.boss.y2 || state.boss.y;
                        const dx = bx2 - curX;
                        const dy = by2 - curY;
                        const dSq = dx * dx + dy * dy;
                        if (dSq < minDistSq) {
                          minDistSq = dSq;
                          nextEnemyId = 'boss_2';
                          nextEnemyEntity = state.boss;
                          nextX = bx2;
                          nextY = by2;
                          isNextTwin = true;
                        }
                      }
                    }

                    if (!nextEnemyId && planeTalent >= 5) {
                      nextEnemyId = currentEnemyId;
                      nextEnemyEntity = currentEnemyId; // If it's a string, it won't be used. If it's an object, it's correct.
                      nextX = curX; // It stays on the same target
                      nextY = curY;
                      isNextTwin = currentEnemyId === 'boss_2';
                    }

                    if (nextEnemyId) {
                      if (loadout.perks.includes('superconductor')) {
                        currentDamage *= 1.1; // 10% increase per jump
                      } else {
                        currentDamage *= 0.7; // 30% decrease per jump
                      }
                      
                      if (nextEnemyId === 'boss_1' || nextEnemyId === 'boss_2' || (planeTalent >= 5 && nextEnemyId === currentEnemyId && (nextEnemyId === 'boss_1' || nextEnemyId === 'boss_2'))) {
                         if (isNextTwin) {
                           state.boss!.hp2! -= currentDamage;
                         } else {
                           state.boss!.hp -= currentDamage;
                         }
                         state.boss!.hitTimer = 5;
                      } else if (nextEnemyEntity) {
                         nextEnemyEntity.hp -= currentDamage;
                         nextEnemyEntity.hitTimer = 5;
                      }
                      
                      state.skills.activeTethers.push({
                        x1: curX,
                        y1: curY,
                        x2: nextX,
                        y2: nextY,
                        color: '#00ffff'
                      });

                      if (nextEnemyId !== currentEnemyId) {
                        visited.add(nextEnemyId);
                      }
                      currentEnemyId = nextEnemyId;
                      curX = nextX;
                      curY = nextY;
                    } else {
                      break;
                    }
                  }
                });
                
                return;
              }

              for (let i = 0; i < localNumBullets; i++) {
                const offset = localNumBullets === 1 ? 0 : i - (localNumBullets - 1) / 2;
                let angle = offset * localSpreadRad;
                
                if (loadout.plane === 'Phoenix') {
                  const sway = Math.sin(state.frame * 0.2) * (state.stats.spreadAngle * Math.PI / 180);
                  angle += sway;
                }

                const vx = Math.sin(angle) * state.stats.bulletSpeed;
                const vy = -Math.cos(angle) * state.stats.bulletSpeed;
                
                let effectiveCritChance = state.stats.criticalChance;
                if (loadout.pilot === 'Kira' && state.player.skillActive > 0) {
                  effectiveCritChance = 1.0;
                }
                
                let isCrit = Math.random() < effectiveCritChance;
                if (loadout.plane === 'Boomerang' && loadout.perks.includes('perfect_catch') && state.skills.perfectCatchReady) {
                  isCrit = true;
                  state.skills.perfectCatchReady = false;
                }
                
                if (state.skills.goldilocksGenesisZone && state.skills.goldilocksGenesisZone.active && state.skills.goldilocksGenesisZone.timer >= state.skills.goldilocksGenesisZone.threshold) {
                  isCrit = true;
                }

                let baseDmg = state.stats.damage;
                
                // Blood Thirst
                if (state.skills.bloodThirstTimer && state.skills.bloodThirstTimer > 0) {
                  baseDmg *= 1.5; // +50% damage
                }

                const currentCritMult = state.skills.critDamageMult * (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5 ? 1.5 : 1.0);
                let dmg = isCrit ? baseDmg * currentCritMult : baseDmg;
                
                // Genesis Synergy: Kuduruy (Unending Laser) - Reduced damage
                if (pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Genesis') {
                  dmg *= (pilotStars >= 3 ? 0.2 : 0.1);
                }

                dmg *= shooter.dmgMult;

                let color = loadout.plane === 'Phoenix' && loadout.pilot === 'Goldilocks' ? '#0088ff' : 
                  isCrit ? (loadout.plane === 'Hive' ? '#000000' : '#ffff00') : (
                  (isOvercharge && pilotStars >= 5) ? '#e0ffff' :
                  loadout.plane === 'Phoenix' ? '#ff4400' : 
                  loadout.plane === 'Volt' ? '#00ffff' : 
                  loadout.plane === 'Interceptor' ? '#ff4444' :
                  loadout.plane === 'Beta' ? '#2ecc71' :
                  loadout.plane === 'Hive' ? '#000000' :
                  loadout.plane === 'Snipe' ? '#00ff00' :
                  (pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Genesis' ? '#ff00ff' : 
                  (planeTalent >= 5 && loadout.plane === 'Genesis' ? '#00ffff' : '#44aaff')) // Genesis default
                );

                // Beta Synergy: Berto (Mini Implosion)
                let isMiniImplosion = false;
                if (pilotStars >= 1 && loadout.pilot === 'Berto' && loadout.plane === 'Beta' && state.skills.bertoNextAttackImplosion && state.skills.bertoNextAttackImplosion > 0) {
                  isMiniImplosion = true;
                  if (i === numBullets - 1) { // Only decrement once per burst
                    state.skills.bertoNextAttackImplosion--;
                  }
                }

                let isHoming = loadout.plane === 'Stalker';
                if (pilotStars >= 1 && isHoming && loadout.pilot === 'Falcon' && loadout.plane === 'Genesis') {
                  dmg *= (pilotStars >= 3 ? 1.5 : 1.25);
                }

                let finalVx = vx;
                let finalVy = vy;
                let finalSize = isMiniImplosion ? state.stats.bulletSize * 1.5 : state.stats.bulletSize;
                
                if (planeTalent >= 5 && loadout.plane === 'Phoenix') {
                  finalVx *= 0.5;
                  finalVy *= 0.5;
                  finalSize *= 2;
                }

                let bulletPierce = state.skills.pierceCount;
                if (loadout.plane === 'Snipe') {
                  if (state.skills.snipeNextCrit) {
                    isCrit = true;
                    dmg = baseDmg * currentCritMult;
                    color = '#ffff00';
                    state.skills.snipeNextCrit = false;
                    if (state.skills.snipeNextCritPierce) {
                      bulletPierce += state.skills.snipeNextCritPierce;
                      state.skills.snipeNextCritPierce = 0;
                    }
                  }
                }

                if (pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Genesis') {
                  state.skills.activeLasers.push({
                    x: shooter.x + offset * 5,
                    y: shooter.y - 20,
                    angle: angle,
                    color: color,
                    width: finalSize * (pilotStars >= 3 ? 3 : 2),
                    damage: dmg,
                    isCrit: isCrit,
                    pierce: state.skills.pierceCount + (pilotStars >= 3 ? 1 : 0),
                    length: 1500
                  });
                  continue;
                }

                if (hasLeechSeed) {
                  state.skills.leechSeedBonus = Math.min(0.80, state.skills.leechSeedBonus + 0.01);
                }

                state.bullets.push({ 
                  x: shooter.x + offset * 5, 
                  y: shooter.y - 20, 
                  startX: shooter.x + offset * 5, 
                  startY: shooter.y - 20,
                  vx: finalVx, vy: finalVy, 
                  color, size: finalSize, isEnemy: false, 
                  maxDistance: isMiniImplosion ? 600 : state.stats.bulletDistance, damage: dmg,
                  pierce: bulletPierce,
                  isPlasma: state.skills.plasmaWave,
                  isFire: loadout.plane === 'Phoenix',
                  isElectric: loadout.plane === 'Volt',
                  isBoomerang: loadout.plane === 'Boomerang',
                  hitEnemies: loadout.plane === 'Boomerang' ? [] : undefined,
                  isBlackHole: isMiniImplosion,
                  isOverchargePlasma: (isOvercharge && pilotStars >= 5) || isCopyOvercharge,
                  opacity: loadout.plane === 'Phoenix' ? 1 : undefined,
                  planeType: loadout.plane,
                  isCrit: isCrit,
                  isLaser: false,
                  homing: isHoming,
                  delayTimer: loadout.plane === 'Hive' ? 30 : 0,
                  isMainLine: i === Math.floor(numBullets / 2)
                });
                
                if (planeTalent >= 5 && loadout.plane === 'Boomerang' && state.skills.boomerangStacks > 0) {
                  for (let j = 0; j < state.skills.boomerangStacks; j++) {
                    const extraAngle = (Math.PI / 6) * (j % 2 === 0 ? 1 : -1) * (Math.floor(j/2) + 1);
                    const extraVx = finalVx * Math.cos(extraAngle) - finalVy * Math.sin(extraAngle);
                    const extraVy = finalVx * Math.sin(extraAngle) + finalVy * Math.cos(extraAngle);
                    state.bullets.push({ 
                      x: shooter.x + offset * 5, 
                      y: shooter.y - 20, 
                      startX: shooter.x + offset * 5, 
                      startY: shooter.y - 20,
                      vx: extraVx, vy: extraVy, 
                      color, size: finalSize * 1.5, isEnemy: false, 
                      maxDistance: state.stats.bulletDistance, damage: dmg * 0.75,
                      pierce: state.skills.pierceCount,
                      isBoomerang: true,
                      hitEnemies: [],
                      planeType: loadout.plane,
                      isCrit: isCrit,
                      homing: isHoming
                    });
                  }
                  state.skills.boomerangStacks = 0;
                }
              }
            });
          }

          if (loadout.plane !== 'Shredder') {
            if (pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Genesis') {
              if (state.frame % 10 === 0) audioManager.playShoot(loadout.plane);
            } else if (pilotStars >= 1 && loadout.pilot === 'Kuduruy' && loadout.plane === 'Volt') {
              if (state.frame % 15 === 0 && state.skills.activeTethers.length > 0) audioManager.playShoot(loadout.plane);
            } else if (loadout.plane === 'Phoenix') {
              // Phoenix sound is occasional woosh
              if (state.frame % 12 === 0) audioManager.playShoot(loadout.plane);
            } else {
              audioManager.playShoot(loadout.plane);
            }
          }

          if (loadout.plane === 'Volt' && !isVoltKuduruy) {
            if (canShoot) {
              state.player.burstLeft--;
              state.player.burstCooldown = 4; // 4 frames between shots in burst
            }
            if (canCopyShoot) {
              state.skills.torqueCopy!.cooldown = 4;
            }
            if (canDronesShoot) {
              state.skills.torqueDrones!.forEach(d => { if (d.timer > 0) d.cooldown = 4; });
            }
          } else {
            if (canShoot) state.player.cooldown = effectiveFireRate;
            if (canCopyShoot) {
              if (state.skills.torqueCopy!.overloadTimer && state.skills.torqueCopy!.overloadTimer > 0) {
                state.skills.torqueCopy!.cooldown = Math.max(2, state.stats.fireRate / 3);
              } else {
                state.skills.torqueCopy!.cooldown = loadout.plane === 'Interceptor' ? effectiveFireRate / 1.5 : effectiveFireRate;
              }
            }
            // Drones cooldown is already set when pushing to shooters
          }
        }

        // Process active lasers damage
        if (state.skills.activeLasers.length > 0) {
          state.skills.activeLasers.forEach(laser => {
            const dx = Math.sin(laser.angle);
            const dy = -Math.cos(laser.angle);
            
            let hitTargets: { entity: any, dist: number, isBoss?: boolean, isTwin?: boolean }[] = [];
            
            state.enemies.forEach(e => {
              const ex = e.x - laser.x;
              const ey = e.y - laser.y;
              const t = ex * dx + ey * dy;
              
              if (t > 0) { // Enemy is in front of the laser
                const cx = t * dx;
                const cy = t * dy;
                const distSq = (ex - cx) * (ex - cx) + (ey - cy) * (ey - cy);
                const hitRadius = (e.type === 'heavy' ? 30 : 20) * e.sizeScale + laser.width;
                
                if (distSq < hitRadius * hitRadius) {
                  hitTargets.push({ entity: e, dist: t });
                }
              }
            });
            
            if (state.boss) {
              const ex = state.boss.x - laser.x;
              const ey = state.boss.y - laser.y;
              const t = ex * dx + ey * dy;
              if (t > 0) {
                const cx = t * dx;
                const cy = t * dy;
                const distSq = (ex - cx) * (ex - cx) + (ey - cy) * (ey - cy);
                const hitRadius = 60 * state.boss.sizeScale + laser.width;
                if (distSq < hitRadius * hitRadius) {
                  hitTargets.push({ entity: state.boss, dist: t, isBoss: true });
                }
              }
              
              if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
                const ex2 = state.boss.x2 - laser.x;
                const ey2 = state.boss.y2 - laser.y;
                const t2 = ex2 * dx + ey2 * dy;
                if (t2 > 0) {
                  const cx2 = t2 * dx;
                  const cy2 = t2 * dy;
                  const distSq2 = (ex2 - cx2) * (ex2 - cx2) + (ey2 - cy2) * (ey2 - cy2);
                  const hitRadius2 = 60 * (state.boss.sizeScale2 || state.boss.sizeScale) + laser.width;
                  if (distSq2 < hitRadius2 * hitRadius2) {
                    hitTargets.push({ entity: state.boss, dist: t2, isBoss: true, isTwin: true });
                  }
                }
              }
            }
            
            hitTargets.sort((a, b) => a.dist - b.dist);
            
            const maxHits = 1 + laser.pierce;
            const actualHits = hitTargets.slice(0, maxHits);
            
            actualHits.forEach(hit => {
              hit.entity.hp -= laser.damage;
              
              // Handle on-hit effects for lasers
              if (laser.isCrit && hasSoulReaper) {
                state.player.cooldown = Math.max(0, state.player.cooldown - 2);
              }
              if (hasLeechSeed && Math.random() < (0.05 + state.skills.leechSeedBonus)) {
                state.lives = Math.min(state.stats.maxHealth, state.lives + 1);
                state.skills.leechSeedBonus = 0; // Reset on heal
              }
              if (hasChainLightning && Math.random() < 0.1) {
                state.skills.chainLightning = true;
              }
            });
            
            if (actualHits.length >= maxHits) {
              laser.length = actualHits[actualHits.length - 1].dist;
            } else {
              laser.length = 1500;
            }
          });
        }

        if (state.skills.wingmanDrones) {
          const dmg = state.stats.damage * 1.5;
          state.bullets.push({ 
            x: state.player.x - 30, y: state.player.y, startX: state.player.x - 30, startY: state.player.y,
            vx: 0, vy: -state.stats.bulletSpeed, color: '#00ff00', size: state.stats.bulletSize, isEnemy: false, 
            maxDistance: state.stats.bulletDistance, damage: dmg,
            pierce: state.skills.pierceCount,
            isPlasma: state.skills.plasmaWave,
            planeType: loadout.plane,
            delayTimer: loadout.plane === 'Hive' ? 30 : 0
          });
          state.bullets.push({ 
            x: state.player.x + 30, y: state.player.y, startX: state.player.x + 30, startY: state.player.y,
            vx: 0, vy: -state.stats.bulletSpeed, color: '#00ff00', size: state.stats.bulletSize, isEnemy: false, 
            maxDistance: state.stats.bulletDistance, damage: dmg,
            pierce: state.skills.pierceCount,
            isPlasma: state.skills.plasmaWave,
            planeType: loadout.plane,
            delayTimer: loadout.plane === 'Hive' ? 30 : 0
          });
        }

        state.powerupAllies.forEach(ally => {
          let allyMultishot = 0;
          if (pilotStars >= 3 && loadout.pilot === 'Torque' && loadout.plane === 'Hive') {
            allyMultishot = Math.min(10, state.stats.multishot);
          }
          const spreadCount = 1 + allyMultishot;
          const spreadAngle = Math.PI / 12;
          const baseAngle = -Math.PI / 2;
          
          for (let i = 0; i < spreadCount; i++) {
            let currentAngle = spreadCount === 1 ? baseAngle : baseAngle - spreadAngle + (i * spreadAngle);
            
            if (planeTalent >= 5 && loadout.plane === 'Snipe') {
              currentAngle = Math.atan2(-ally.y, state.player.x - ally.x);
            }

            const currentVx = Math.cos(currentAngle) * state.stats.bulletSpeed;
            const currentVy = Math.sin(currentAngle) * state.stats.bulletSpeed;
            
            state.bullets.push({ 
              x: ally.x, y: ally.y - 10, startX: ally.x, startY: ally.y - 10,
              vx: currentVx, vy: currentVy, color: '#00ffff', size: state.stats.bulletSize * 0.8, isEnemy: false, 
              maxDistance: state.stats.bulletDistance, damage: state.stats.damage * 0.5,
              pierce: 0,
              planeType: loadout.plane,
              delayTimer: loadout.plane === 'Hive' ? 30 : 0
            });
          }
        });
      }

      // Mini Genesis Auto-Shooting
      if (state.miniGenesis) {
        if (state.miniGenesis.cooldown > 0) state.miniGenesis.cooldown--;
        if (state.miniGenesis.cooldown <= 0) {
          const dmg = state.stats.damage * (pilotStars >= 3 ? 0.30 : 0.15);
          
          let vx = 0;
          let vy = -state.stats.bulletSpeed;
          
          if (state.enemies.length > 0) {
            let nearestEnemy = state.enemies[0];
            let minDistSq = Infinity;
            for (let i = 0; i < state.enemies.length; i++) {
              const e = state.enemies[i];
              const dx = e.x - state.miniGenesis.x;
              const dy = e.y - state.miniGenesis.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < minDistSq) {
                minDistSq = dSq;
                nearestEnemy = e;
              }
            }
            
            const angle = Math.atan2(nearestEnemy.y - state.miniGenesis.y, nearestEnemy.x - state.miniGenesis.x);
            vx = Math.cos(angle) * state.stats.bulletSpeed;
            vy = Math.sin(angle) * state.stats.bulletSpeed;
          }

          const baseAngle = Math.atan2(vy, vx);
          const spreadCount = pilotStars >= 3 ? 3 : 1;
          const spreadAngle = 0.2; // roughly 11.5 degrees
          
          for (let i = 0; i < spreadCount; i++) {
            const currentAngle = spreadCount === 1 ? baseAngle : baseAngle - spreadAngle + (i * spreadAngle);
            const currentVx = Math.cos(currentAngle) * state.stats.bulletSpeed;
            const currentVy = Math.sin(currentAngle) * state.stats.bulletSpeed;
            
            state.bullets.push({ 
              x: state.miniGenesis.x, y: state.miniGenesis.y - 10, startX: state.miniGenesis.x, startY: state.miniGenesis.y - 10,
              vx: currentVx, vy: currentVy, 
              color: '#00ffff', size: state.stats.bulletSize * 0.5, isEnemy: false, 
              maxDistance: state.stats.bulletDistance, damage: dmg,
              pierce: state.skills.pierceCount,
              isPlasma: state.skills.plasmaWave,
              planeType: 'Genesis'
            });
          }
          let effectiveFireRate = state.stats.fireRate;
          if (loadout.perks.includes('in_flight_departion')) {
            const hpLost = Math.max(0, state.stats.maxHealth - state.lives);
            effectiveFireRate /= (1 + hpLost * 0.15);
          }
          state.miniGenesis.cooldown = effectiveFireRate;
        }
      }

      // Player Invulnerability
      if (state.player.invuln > 0) state.player.invuln--;
      
      if (loadout.perks.includes('daredevils_thrill')) {
        if (state.perkState.daredevilTimer > 0) {
          state.perkState.daredevilTimer--;
        }
        if (state.perkState.daredevilCooldown > 0) {
          state.perkState.daredevilCooldown--;
        }
      }
      
      if (loadout.perks.includes('untouchable_arsenal')) {
        state.perkState.untouchableTimer++;
        if (state.perkState.untouchableTimer >= 30 * 60) {
          state.perkState.untouchableTimer = 0;
          state.perkState.untouchableStacks++;
          state.stats.multishot++;
          state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 60, maxLife: 60, color: '#ff00ff', size: 16, text: 'UNTOUCHABLE +1 MULTISHOT' });
        }
      }

      if (loadout.perks.includes('combo_strike') && loadout.pilot === 'Falcon') {
        if (state.perkState.comboStrikeHitThisFrame) {
          state.perkState.comboStrikeHitThisFrame = false;
        } else {
          state.perkState.comboStrikeMeter = Math.max(0, (state.perkState.comboStrikeMeter || 0) - 3.0);
        }
      }

      // Update Bullets
      for (let i = 0; i < state.bullets.length; i++) {
        const b = state.bullets[i];
        if (inGoldilocksZone(b.x, b.y)) {
          if (loadout.perks.includes('perfect_timing') && !b.isEnemy) {
            b.isCrit = true;
          }
          if (state.skills.goldilocksZone?.awakened && b.isEnemy) {
            b.isEnemy = false;
            b.color = '#ffff00'; // Turn friendly
            if (loadout.perks.includes('perfect_timing')) {
              b.isCrit = true;
            }
            
            // Find nearest enemy
            let nearestEnemy = null;
            let minDist = Infinity;
            
            state.enemies.forEach(e => {
              const dist = Math.hypot(e.x - b.x, e.y - b.y);
              if (dist < minDist) {
                minDist = dist;
                nearestEnemy = e;
              }
            });
            
            if (state.boss && state.boss.hp > 0) {
              const dist = Math.hypot(state.boss.x - b.x, state.boss.y - b.y);
              if (dist < minDist) {
                minDist = dist;
                nearestEnemy = state.boss;
              }
              if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                const dist2 = Math.hypot(state.boss.x2 - b.x, state.boss.y2 - b.y);
                if (dist2 < minDist) {
                  minDist = dist2;
                  nearestEnemy = { x: state.boss.x2, y: state.boss.y2 };
                }
              }
            }
            
            const speed = Math.hypot(b.vx, b.vy) || 10;
            if (nearestEnemy) {
              const angle = Math.atan2(nearestEnemy.y - b.y, nearestEnemy.x - b.x);
              b.vx = Math.cos(angle) * speed;
              b.vy = Math.sin(angle) * speed;
            } else {
              b.vx = 0;
              b.vy = -speed;
            }
          }
          continue;
        }
        if (b.delayTimer && b.delayTimer > 0) {
          b.delayTimer--;
          continue;
        }
        if (b.homing && !b.isEnemy) {
          let nearestDistSq = 160000; // 400 * 400 range limit for homing
          let target: {x: number, y: number} | null = null;
          for (let j = 0; j < state.enemies.length; j++) {
            const e = state.enemies[j];
            const dx = e.x - b.x;
            const dy = e.y - b.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < 160000) {
              let priorityMultiplier = 1;
              if (b.isFalconSkill && pilotStars >= 5) {
                const isElite = e.type === 'heavy' || e.type === 'cruiser' || e.type === 'vanguard' || e.type === 'destroyer';
                if (isElite) priorityMultiplier = 0.001;
              }
              if (dSq * priorityMultiplier < nearestDistSq) {
                nearestDistSq = dSq * priorityMultiplier;
                target = e;
              }
            }
          }
          if (state.boss && (state.status === 'BOSS_FIGHT' || isSandbox)) {
            const dx = state.boss.x - b.x;
            const dy = state.boss.y - b.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < 160000) {
              let priorityMultiplier = 1;
              if (b.isFalconSkill && pilotStars >= 5) {
                priorityMultiplier = 0.0001;
              }
              if (dSq * priorityMultiplier < nearestDistSq) {
                nearestDistSq = dSq * priorityMultiplier;
                target = state.boss;
              }
            }
          }
          if (target) {
            const dx = target.x - b.x;
            const dy = target.y - b.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              b.vx += (dx / dist) * 1.5;
              b.vy += (dy / dist) * 1.5;
              const speedSq = b.vx * b.vx + b.vy * b.vy;
              const maxSpeed = state.stats.bulletSpeed * 1.5;
              if (speedSq > maxSpeed * maxSpeed) {
                const speed = Math.sqrt(speedSq);
                b.vx = (b.vx / speed) * maxSpeed;
                b.vy = (b.vy / speed) * maxSpeed;
              }
            }
          } else if (b.planeType === 'Stalker') {
            b.vy -= 0.5;
            b.vx *= 0.95;
          }
        }
        
        if (b.isBoomerang) {
          b.boomerangTimer = (b.boomerangTimer || 0) + 1;
          
          const hasGaleSynergy = pilotStars >= 1 && loadout.pilot === 'Gale' && loadout.plane === 'Boomerang';
          const lingerEnd = hasGaleSynergy ? (pilotStars >= 3 ? 240 : 150) : 100;

          if (b.boomerangTimer >= 60 && b.boomerangTimer < lingerEnd) {
            if (b.boomerangTimer % 5 === 0) {
              b.hitEnemies = []; // Remove tick limit, allow rapid hits
            }
          }

          if (b.boomerangTimer < 60) {
            b.vx *= 0.98;
            b.vy *= 0.98;
          } else if (b.boomerangTimer < lingerEnd) {
            b.vx = 0;
            b.vy = 0;
          } else {
            const dx = state.player.x - b.x;
            const dy = state.player.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (!b.hasMissedPlayer && dist < 100) {
              const dotProduct = b.vx * dx + b.vy * dy;
              if (dotProduct < 0) {
                b.hasMissedPlayer = true;
              }
            }

            if (dist < 40) {
              b.y = -9999; // Destroy when it returns
              if (loadout.perks.includes('perfect_catch') && state.skills.perfectCatchCooldown <= 0) {
                state.skills.perfectCatchReady = true;
                state.skills.perfectCatchCooldown = 36; // 0.6 sec
              }
              if (planeTalent >= 5 && loadout.plane === 'Boomerang') {
                state.skills.boomerangStacks = Math.min(3, (state.skills.boomerangStacks || 0) + 1);
              }
            } else if (b.hasMissedPlayer && hasGaleSynergy) {
              b.missedPlayerTimer = (b.missedPlayerTimer || 0) + 1;
              
              if (b.missedPlayerTimer % 10 === 0) {
                b.hitEnemies = []; // Remove tick limit, allow rapid hits while orbiting
              }

              if (b.missedPlayerTimer < 120) {
                // Orbit the player
                const angle = Math.atan2(-dy, -dx); // Angle from player to boomerang
                const targetRadius = 80;
                const angleOffset = pilotStars >= 3 ? 0.6 : 0.3;
                const targetX = state.player.x + Math.cos(angle + angleOffset) * targetRadius;
                const targetY = state.player.y + Math.sin(angle + angleOffset) * targetRadius;
                
                const dtx = targetX - b.x;
                const dty = targetY - b.y;
                
                b.vx += dtx * 0.1;
                b.vy += dty * 0.1;
                
                const speedSq = b.vx * b.vx + b.vy * b.vy;
                const maxSpeedMult = pilotStars >= 3 ? 3.0 : 1.5;
                const maxSpeed = state.stats.bulletSpeed * maxSpeedMult;
                if (speedSq > maxSpeed * maxSpeed) {
                  const speed = Math.sqrt(speedSq);
                  b.vx = (b.vx / speed) * maxSpeed;
                  b.vy = (b.vy / speed) * maxSpeed;
                }
              } else {
                b.y = -9999; // Disappear after 2 seconds
              }
            } else {
              if (!b.hasMissedPlayer) {
                b.vx += (dx / dist) * 1.5;
                b.vy += (dy / dist) * 1.5;
              }
              const speedSq = b.vx * b.vx + b.vy * b.vy;
              const maxSpeed = state.stats.bulletSpeed * 1.5;
              if (speedSq > maxSpeed * maxSpeed) {
                const speed = Math.sqrt(speedSq);
                b.vx = (b.vx / speed) * maxSpeed;
                b.vy = (b.vy / speed) * maxSpeed;
              }
              if (b.hasMissedPlayer) {
                b.missedPlayerTimer = (b.missedPlayerTimer || 0) + 1;
                if (b.missedPlayerTimer > 60) {
                  b.y = -9999;
                }
              }
            }
          }
        }

        if (state.skills.tornado.active && pilotStars >= 5) {
          const dx = state.player.x - b.x;
          const dy = state.player.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 250000) { // 500 radius
            const dist = Math.sqrt(distSq);
            b.vx += (dx / dist) * 1.5;
            b.vy += (dy / dist) * 1.5;
          }
        }

        b.x += b.vx; b.y += b.vy; 
        
        if (state.skills.elaraPortal && b.isEnemy) {
          const dx = b.x - state.skills.elaraPortal.x;
          const dy = b.y - state.skills.elaraPortal.y;
          const radius = 40 + Math.sin(state.frame * 0.2) * 5; // Portal radius
          if (dx * dx + dy * dy < radius * radius) {
            b.y = -9999; // Remove bullet
            
            // Reflect as homing energy bolt
            state.bullets.push({
              x: state.skills.elaraPortal.x,
              y: state.skills.elaraPortal.y,
              startX: state.skills.elaraPortal.x,
              startY: state.skills.elaraPortal.y,
              vx: (Math.random() - 0.5) * 5,
              vy: -10,
              color: '#00ffff',
              size: 8,
              isEnemy: false,
              maxDistance: 1000,
              damage: state.stats.damage * 2,
              homing: true,
              planeType: loadout.plane
            });
            
            // Visual effect
            for (let i = 0; i < 5; i++) {
              state.particles.push({
                x: b.x, y: b.y,
                vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4,
                life: 10 + Math.random() * 10, maxLife: 20,
                color: '#00ffff', size: 2 + Math.random() * 3
              });
            }
          }
        }
        
        if (planeTalent >= 5 && loadout.plane === 'Phoenix' && !b.isEnemy && b.isMainLine) {
          if (state.frame % 5 === 0) {
            state.skills.scorchedTrails.push({
              x: b.x,
              y: b.y,
              timer: 60, // 1 second linger
              isBurnZone: true,
              radius: b.size * 2,
              damage: (state.stats.damage * 0.2) / 60 // 20% ATK per second
            });
          }
        }

        // Implosion at max distance for black holes and meteors
        if ((b.isBlackHole || b.isMeteor) && !b.isEnemy) {
          const dx = b.x - b.startX;
          const dy = b.y - b.startY;
          if (dx * dx + dy * dy >= b.maxDistance * b.maxDistance) {
            if (b.isMeteor) {
              spawnBlast(b.x, b.y, '#ff4400', 1000); // Screen wide blast visual
              spawnExplosion(b.x, b.y, '#ff4400', 30);
              if (!state.skills.meteorQueue || state.skills.meteorQueue.count === 0) {
                state.skills.meteorTarget = null;
              }
              for (let j = 0; j < state.enemies.length; j++) {
                state.enemies[j].hp -= b.damage; // Affects everyone
              }
              if (state.boss) {
                applyBossDamage(state.boss, b.damage);
                if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
                  if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, b.damage, true);
                  else applyBossDamage(state.boss, b.damage);
                }
              }
              if (pilotStars >= 5) {
                state.skills.scorchedTrails.push({
                  x: b.x,
                  y: b.y,
                  timer: 180, // 3 seconds
                  isBurnZone: true,
                  radius: 100, // crater size
                  damage: (state.stats.damage * 0.5) / 60 // ticking damage
                });
              }
              if (loadout.perks.includes('extinction_event')) {
                for (let k = 0; k < 6; k++) {
                  const angle = (Math.PI * 2 / 6) * k;
                  state.bullets.push({
                    x: b.x, y: b.y, startX: b.x, startY: b.y,
                    vx: Math.cos(angle) * 5, vy: Math.sin(angle) * 5,
                    color: '#ff4400', size: 10, isEnemy: false,
                    maxDistance: 600, damage: b.damage * 0.3, isMeteor: false, planeType: loadout.plane
                  });
                }
              }
            } else {
              const radius = b.size === 20 ? 300 : (b.size === 10 ? 150 : 60);
              let duration = b.size === 20 ? (loadout.pilot === 'Berto' && pilotStars >= 5 ? 180 : 120) : (b.size === 10 ? 90 : 18);
              if (loadout.perks.includes('event_horizon')) duration += 120;
              state.skills.blackHoles.push({ x: b.x, y: b.y, timer: duration, radius });
            }
            b.y = -9999; // Mark for removal
          }
        }
        
        // Phoenix flamethrower expansion
        if (b.isFire && !b.isEnemy) {
          if (b.size < state.stats.bulletSize * 3) {
            b.size += 0.15;
          }
          const speed = Math.hypot(b.vx, b.vy);
          b.opacity = (b.opacity || 1) - (speed / b.maxDistance);
        }
        
        // Beta bullet trail particles
        if (b.planeType === 'Beta' && !b.isEnemy && state.frame % 3 === 0) {
          state.particles.push({
            x: b.x + (Math.random() - 0.5) * 10,
            y: b.y + 10,
            vx: (Math.random() - 0.5) * 2,
            vy: 2 + Math.random() * 2,
            life: 10,
            maxLife: 15,
            color: '#2ecc71',
            size: 2
          });
        }
        // Overcharge Plasma smoke trail particles
        if (b.isOverchargePlasma && !b.isEnemy && state.frame % 2 === 0) {
          state.particles.push({
            x: b.x + (Math.random() - 0.5) * 10,
            y: b.y + 5,
            vx: (Math.random() - 0.5) * 1,
            vy: 1 + Math.random() * 2,
            life: 15,
            maxLife: 15,
            color: '#a0c0ff',
            size: 3 + Math.random() * 3,
            isFire: true
          });
        }
        // Phoenix fire trail particles
        if (b.isFire && !b.isEnemy && state.frame % 2 === 0) {
          state.particles.push({
            x: b.x + (Math.random() - 0.5) * 12,
            y: b.y + 5,
            vx: (Math.random() - 0.5) * 2,
            vy: 1 + Math.random() * 2,
            life: 8,
            maxLife: 8,
            color: Math.random() > 0.3 ? (Math.random() > 0.5 ? '#ff4400' : '#ffa500') : '#ffff00',
            size: 4 + Math.random() * 4,
            isFire: true
          });
        }
      }

      // Shredder Sawblades Logic
      if (loadout.plane === 'Shredder' && state.status !== 'STAGE_CLEAR') {
        let orbitSpeed = (loadout.pilot === 'Kira' && state.player.skillActive > 0) ? 0.15 : 0.1;
        if (pilotStars >= 3 && loadout.pilot === 'Kira' && loadout.plane === 'Shredder') {
          orbitSpeed *= 2;
        }
        let sawScale = 1;
        if (loadout.perks.includes('momentum_saws')) {
          orbitSpeed *= 1.5;
          sawScale = 1 + (state.perkState.sawKills * 0.05); // Up to 2.0x size
        }
        let distance = 80;
        if (planeTalent >= 5) {
          const expansion = Math.min(0.5, Math.floor((state.skills.shredderDamageDealt || 0) / 100) * 0.05);
          distance *= (1 + expansion);
        }
        const numSaws = Math.min(10, state.stats.multishot);
        const saws = [];
        for (let i = 0; i < numSaws; i++) {
          const angle = (state.frame * orbitSpeed) + (i * (Math.PI * 2 / numSaws));
          saws.push({ x: state.player.x + Math.cos(angle) * distance, y: state.player.y + Math.sin(angle) * distance });
        }
        const sawRadius = 25 * sawScale;

        const processSawHit = (target: any, isBoss: boolean, isTwin2: boolean = false) => {
          if (state.frame % 6 === 0) audioManager.playShoot('Shredder');
          let baseDmg = state.stats.damage * 0.3; // scale down for per-frame damage
          if (loadout.perks.includes('momentum_saws')) {
            baseDmg *= 1.5;
            baseDmg *= (1 + (state.perkState.sawKills * 0.05)); // Up to 2.0x damage
          }
          
          let effectiveCritChance = state.stats.criticalChance;
          if (loadout.pilot === 'Kira' && state.player.skillActive > 0) {
            effectiveCritChance = 1.0;
          }
          let isCrit = Math.random() < effectiveCritChance;
          const currentCritMult = state.skills.critDamageMult * (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5 ? 1.5 : 1.0);
          let dmg = isCrit ? baseDmg * currentCritMult : baseDmg;

          if (loadout.perks.includes('surgical_precision')) {
            const isUnder30Percent = isBoss && isTwin2 && state.boss!.hp2 !== undefined && state.boss!.maxHp2 !== undefined ? state.boss!.hp2 / state.boss!.maxHp2 <= 0.3 : target.hp / target.maxHp <= 0.3;
            if (isUnder30Percent) {
              if (isCrit) {
                dmg = baseDmg * (currentCritMult + 0.5);
              } else {
                isCrit = true;
                dmg = baseDmg * currentCritMult;
              }
            }
          }

          let damageApplied = true;
          if (isBoss) {
            if (isCrit) {
              const critMult = getBossCritMult(state.boss!, isTwin2);
              const currentActualCritMult = dmg / baseDmg;
              const bonusDmg = baseDmg * (currentActualCritMult - 1);
              dmg = baseDmg + (bonusDmg * critMult);
            }
            damageApplied = applyBossDamage(state.boss!, dmg, isTwin2);
          } else {
            target.hp -= dmg;
          }
          
          if (damageApplied) {
            if (planeTalent >= 5 && loadout.plane === 'Shredder') {
              state.skills.shredderDamageDealt = (state.skills.shredderDamageDealt || 0) + dmg;
            }

            if (isCrit) {
              if (Math.random() < 0.1) {
                state.particles.push({ x: target.x, y: target.y - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#ffff00', size: 10, text: 'CRIT!' });
              }
              
              // Sam Synergy
              if (pilotStars >= 1 && loadout.pilot === 'Sam' && Math.random() < (pilotStars >= 3 ? 0.2 : 0.1)) {
                for(let i=0; i<6; i++) {
                  const shrapAngle = (Math.PI * 2 / 6) * i + Math.random();
                  state.bullets.push({
                    x: target.x, y: target.y, startX: target.x, startY: target.y,
                    vx: Math.cos(shrapAngle) * 6, vy: Math.sin(shrapAngle) * 6,
                    color: '#aaaaaa', size: 6, isEnemy: false, maxDistance: 150,
                    damage: state.stats.damage * (pilotStars >= 3 ? 0.6 : 0.3), planeType: 'Shredder'
                  });
                }
              }

              // Kira Synergy
              if (pilotStars >= 1 && loadout.pilot === 'Kira' && loadout.plane === 'Shredder' && Math.random() < (pilotStars >= 3 ? 0.4 : 0.2)) {
                if (state.player.skillActive > 0) {
                  if ((state.perkState.shredderKiraExtension || 0) < 180) { // 3 seconds = 180 frames
                    state.player.skillActive += 12; // 0.2s
                    state.perkState.shredderKiraExtension = (state.perkState.shredderKiraExtension || 0) + 12;
                  }
                }
              }
            }
          }

          // Elara Synergy
          if (pilotStars >= 1 && loadout.pilot === 'Elara') {
            state.skills.kineticMeter = (state.skills.kineticMeter || 0) + 1;
            const meterTarget = pilotStars >= 3 ? 90 : 180;
            if (state.skills.kineticMeter >= meterTarget) {
              state.skills.kineticMeter = 0;
              state.player.skillCooldown = Math.max(0, state.player.skillCooldown - 60);
              state.particles.push({ x: state.player.x, y: state.player.y - 20, vx: 0, vy: -1, life: 30, maxLife: 30, color: '#00ffaa', size: 12, text: '-1s CD!' });
            }
          }

          if (Math.random() < 0.3) {
            state.particles.push({ x: target.x + (Math.random()-0.5)*20, y: target.y + (Math.random()-0.5)*20, vx: (Math.random()-0.5)*2, vy: (Math.random()-0.5)*2, life: 10, maxLife: 10, color: '#ffffaa', size: 3 });
          }
        };

        saws.forEach(saw => {
          state.enemies.forEach(e => {
            if (e.y < -100) return;
            const hitDist = (e.type === 'heavy' ? 30 : 20) * e.sizeScale + sawRadius;
            if (Math.abs(saw.x - e.x) < hitDist && Math.abs(saw.y - e.y) < hitDist) {
              processSawHit(e, false);
            }
          });

          if (state.boss) {
            const hitDistX = 60 * state.boss.sizeScale + sawRadius;
            const hitDistY = 50 * state.boss.sizeScale + sawRadius;
            if (Math.abs(saw.x - state.boss.x) < hitDistX && Math.abs(saw.y - state.boss.y) < hitDistY) {
              processSawHit(state.boss, true, false);
            }
            if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
              const hitDistX2 = 60 * (state.boss.sizeScale2 || state.boss.sizeScale) + sawRadius;
              const hitDistY2 = 50 * (state.boss.sizeScale2 || state.boss.sizeScale) + sawRadius;
              if (Math.abs(saw.x - state.boss.x2) < hitDistX2 && Math.abs(saw.y - state.boss.y2) < hitDistY2) {
                processSawHit(state.boss, true, true);
              }
            }
          }
        });
      }

      state.bullets = state.bullets.filter(b => {
        if (b.planeType === 'Stalker' && !b.isEnemy) {
          if (b.life === undefined) b.life = 120; // 2 seconds at 60fps
          b.life--;
          if (b.life <= 0) return false;
        }

        const dx = b.x - b.startX;
        const dy = b.y - b.startY;
        const distSq = dx * dx + dy * dy;
        const inBounds = b.y > -9000 && (b.isBoomerang || distSq < b.maxDistance * b.maxDistance) && (b.isBoomerang || (b.y > -200 && b.y < 1000 && b.x > -200 && b.x < 800)) && (b.opacity === undefined || b.opacity > 0);
        return inBounds;
      });

      // Update Orbs
      state.orbs.forEach(o => {
        o.y += o.vy;
        
        // Collection logic
        const dx = state.player.x - o.x;
        const dy = state.player.y - o.y;
        const distSq = dx * dx + dy * dy;
        
        const hasMagnet = state.powerups.magnetTimer > 0 || (state.skills.tornado.active && pilotStars >= 5);
        if (distSq < (hasMagnet ? 1000000 : state.stats.collectionRadius * state.stats.collectionRadius)) {
          if (distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            // Pull towards player
            const pullSpeed = hasMagnet ? 15 : 8;
            o.x += (dx / dist) * pullSpeed;
            o.y += (dy / dist) * pullSpeed;
          }
        }
        
        if (distSq < 400) {
          o.y = 9999; // mark for deletion
          
          if (o.type === 'EXP') {
            audioManager.playExp();
          } else {
            audioManager.playPowerup();
          }

          if (o.type !== 'EXP' && o.type !== 'HP' && loadout.perks.includes('scavengers_momentum')) {
            state.player.invuln = Math.max(state.player.invuln, 90);
            state.particles.push({ x: state.player.x, y: state.player.y - 45, vx: 0, vy: -2, life: 30, maxLife: 30, color: '#ffffff', size: 12, text: 'INVINCIBLE!' });
          }

          if (o.type === 'EXP') {
            let expGain = hasScavenger ? 12 : 10;
            if (planeTalent >= 3) expGain *= 1.1;
            state.exp += expGain;
            if (state.exp >= state.expNext) {
              state.level++;
              state.exp -= state.expNext;
              state.expNext = Math.floor(state.expNext * 1.5);
              state.previousStatus = state.status;
              state.status = 'LEVEL_UP';
              state.levelUpSource = 'LEVEL';
              state.bullets = state.bullets.filter(b => !b.isEnemy); // Clear enemy bullets on level up
              state.skillsToChoose = (pilotStars >= 1 && loadout.pilot === 'Elara' && loadout.plane === 'Interceptor' && state.level === 2) ? (pilotStars >= 3 ? 3 : 2) : 1;
              if (loadout.perks.includes('second_opinion')) state.perkState.rerolls++;
              const optionsCount = (pilotStars >= 3 && loadout.pilot === 'Elara' && loadout.plane === 'Genesis' && state.level === 2) ? 2 : 3;
              state.levelUpOptions = getSkillOptions(state.level, loadout, optionsCount, undefined, state.perkState, pilotStars);
              state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ffff00', size: 16, text: 'LEVEL UP!' });
            }
          } else if (o.type === 'HP') {
            if (state.lives < state.stats.maxHealth && !state.perkState.lastStandActive) {
              state.lives++;
              state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#00ff00', size: 16, text: '+1 HP' });
            }
          } else if (o.type === 'PWR_MULTI') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.multishot++;
            state.stats.multishot++;
            state.powerups.multishotTimer = 300 * durMult;
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ff00ff', size: 16, text: 'MULTISHOT UP!' });
          } else if (o.type === 'PWR_ALLY') {
            const maxAllies = loadout.plane === 'Hive' ? (loadout.perks.includes('hive_mind') ? 10 : 8) : 2;
            if (state.powerups.allies < maxAllies) {
              state.powerups.allies++;
            }
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#00ffff', size: 16, text: 'ALLY JOINED!' });
          } else if (o.type === 'PWR_DMG') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.damage += 0.5;
            state.stats.damage += 0.5;
            state.powerups.damageTimer = 300 * durMult;
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ff0000', size: 16, text: 'DAMAGE UP!' });
          } else if (o.type === 'PWR_ATK_SPD') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.fireRateMult *= 0.66;
            state.stats.fireRate *= 0.66;
            state.powerups.fireRateTimer = 300 * durMult;
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ffff00', size: 16, text: 'ATK SPD UP!' });
          } else if (o.type === 'PWR_MOVE_SPD') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.moveSpeed += 1.0;
            state.stats.moveSpeed += 1.0;
            state.stats.evasion += 0.2;
            state.powerups.moveSpeedTimer = 300 * durMult;
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#00ff00', size: 16, text: 'MOVE SPD UP!' });
          } else if (o.type === 'PWR_SHIELD') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.player.invuln = 300 * durMult; // 5 seconds
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#00ffff', size: 16, text: 'SHIELD!' });
          } else if (o.type === 'PWR_CRIT') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.crit += 0.3;
            state.stats.criticalChance += 0.3;
            state.powerups.critTimer = 300 * durMult; // 5 seconds
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ffff00', size: 16, text: 'CRIT UP!' });
          } else if (o.type === 'PWR_MAGNET') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.magnetTimer = 600 * durMult; // 10 seconds
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ff00ff', size: 16, text: 'MAGNET!' });
          } else if (o.type === 'PWR_FREEZE') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.freezeTimer = 180 * durMult; // 3 seconds
            state.enemies.forEach(e => e.freezeTimer = 180 * durMult);
            if (state.boss) state.boss.freezeTimer = 180 * durMult * getBossDebuffMult(state.boss);
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#00ffff', size: 16, text: 'FREEZE!' });
          } else if (o.type === 'PWR_TIME_STOP') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.powerups.freezeTimer = 180 * durMult; // 3 seconds
            state.enemies.forEach(e => e.freezeTimer = 180 * durMult);
            if (state.boss) state.boss.freezeTimer = 180 * durMult * getBossDebuffMult(state.boss);
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ffffff', size: 16, text: 'TIME STOP!' });
          } else if (o.type === 'PWR_GOD_MODE') {
            const durMult = loadout.perks.includes('orbital_resonance') ? 1.5 : 1;
            state.player.invuln = 600 * durMult; // 10 seconds
            state.stats.damage *= 2;
            state.powerups.damageTimer = 600 * durMult;
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ffff00', size: 16, text: 'GOD MODE!' });
          } else if (o.type === 'PWR_BOMB') {
            state.bullets = state.bullets.filter(b => !b.isEnemy);
            state.enemies.forEach(e => e.hp -= 50);
            if (state.boss) {
              applyBossDamage(state.boss, 50);
              if (state.boss.isTwin && state.boss.hp2 !== undefined) applyBossDamage(state.boss, 50, true);
            }
            spawnBlast(state.player.x, state.player.y, '#ffffff', 1000);
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ffffff', size: 16, text: 'BOMB!' });
          }
        }
      });
      state.orbs = state.orbs.filter(o => o.y < 850);

      // Update Blasts
      state.blasts.forEach(b => {
        b.radius += b.color === '#ffffff' ? 8 : 5; // Secondary ring is faster
        b.opacity -= 0.04;
      });
      state.blasts = state.blasts.filter(b => b.radius < b.maxRadius && b.opacity > 0);

      state.touchRipples.forEach(r => {
        r.life--;
      });
      state.touchRipples = state.touchRipples.filter(r => r.life > 0);

      // Powerup Timers
      if (state.powerups.multishotTimer > 0) {
        state.powerups.multishotTimer--;
        if (state.powerups.multishotTimer <= 0) {
          state.stats.multishot -= state.powerups.multishot;
          state.powerups.multishot = 0;
        }
      }
      if (state.powerups.damageTimer > 0) {
        state.powerups.damageTimer--;
        if (state.powerups.damageTimer <= 0) {
          state.stats.damage -= state.powerups.damage;
          state.powerups.damage = 0;
        }
      }
      if (state.powerups.fireRateTimer > 0) {
        state.powerups.fireRateTimer--;
        if (state.powerups.fireRateTimer <= 0) {
          state.stats.fireRate /= state.powerups.fireRateMult;
          state.powerups.fireRateMult = 1;
        }
      }
      if (state.powerups.moveSpeedTimer > 0) {
        state.powerups.moveSpeedTimer--;
        if (state.powerups.moveSpeedTimer <= 0) {
          state.stats.moveSpeed -= state.powerups.moveSpeed;
          state.stats.evasion -= 0.2;
          state.powerups.moveSpeed = 0;
        }
      }
      if (state.powerups.critTimer > 0) {
        state.powerups.critTimer--;
        if (state.powerups.critTimer <= 0) {
          state.stats.criticalChance -= state.powerups.crit;
          state.powerups.crit = 0;
        }
      }
      if (state.powerups.magnetTimer > 0) state.powerups.magnetTimer--;
      if (state.powerups.freezeTimer > 0) state.powerups.freezeTimer--;
      if (state.powerups.shieldTimer > 0) state.powerups.shieldTimer--;

      // Gravity Well
      if (state.skills.gravityWell) {
        state.skills.gravityWellTimer++;
        if (state.skills.gravityWellTimer >= 1800) { // 30 seconds
          state.skills.gravityWellTimer = 0;
          state.skills.blackHoles.push({ x: 300, y: 400, timer: 300, radius: 300 });
          state.particles.push({ x: 300, y: 400, vx: 0, vy: 0, life: 60, maxLife: 60, color: '#00ffff', size: 20, text: 'GRAVITY WELL!' });
        }
      }

      // Armor Regeneration
      if ((state.skills as any).armorRegenTimer === undefined) (state.skills as any).armorRegenTimer = 0;
      if (state.skills.armor < state.skills.maxArmor) {
        (state.skills as any).armorRegenTimer++;
        const regenTime = state.skills.nanoRepair ? 1350 : 2700; // 22.5s or 45s
        if ((state.skills as any).armorRegenTimer >= regenTime) {
          state.skills.armor++;
          (state.skills as any).armorRegenTimer = 0;
          state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#aaaaaa', size: 12, text: 'ARMOR REGENERATED' });
        }
      } else {
        (state.skills as any).armorRegenTimer = 0;
      }

      // Timeline
      if (isBossRush || isEndless) {
        if (state.status === 'PLAYING') {
          if (isEndless) {
            // Endless mode: spawn boss every 1 minute
            if (state.frame >= 3600) {
              state.status = 'BOSS_WARNING';
              state.frame = 0;
              state.enemies = [];
              state.bullets = state.bullets.filter(b => !b.isEnemy);
            }
          } else {
            // Boss Rush: spawn boss immediately
            state.status = 'BOSS_WARNING';
            state.frame = 0;
            state.enemies = [];
          }
        } else if (state.status === 'BOSS_WARNING') {
          if (state.frame > 180) {
            state.status = 'BOSS_FIGHT';
            state.frame = 0;
            
            const bossSeq = isEndless ? BOSS_SEQUENCE : (isBossRush && stage === 3 ? [
              'nebula_serpent', 'gravity_core', 'plasma_titan', 'chronos_guard', 'the_singularity'
            ] : (isBossRush && stage === 2 ? [
              'dreadnought', 'corsair', 'corsair', 'void_ray', 'star_eater'
            ] : [
              'standard', 'standard', 'dreadnought', 'annihilator', 'behemoth'
            ]));
            
            const bossType = bossSeq[state.bossRushIndex % bossSeq.length];
            const isTwin = isEndless ? (state.bossRushIndex % 15 === 1 || state.bossRushIndex % 15 === 6 || state.bossRushIndex % 15 === 8) : (isBossRush && stage === 3 ? false : (isBossRush && stage === 2 ? (state.bossRushIndex === 2) : (state.bossRushIndex === 1)));
            const type2 = isBossRush && stage === 2 && state.bossRushIndex === 2 ? 'standard' : undefined;
            
            let stageIndex = state.bossRushIndex + 1;
            if (isEndless) {
              stageIndex = (state.bossRushIndex % 15) + 1;
            }
            let hp = getBossHp(stageIndex, isTwin);
            if (isEndless) {
              // Scale HP based on loops
              const loop = Math.floor(state.bossRushIndex / 15);
              hp = Math.floor(hp * (1 + loop * 0.5));
            }
            
            state.boss = { 
              x: isTwin ? 150 : 300, y: -100, 
              hp: hp, 
              maxHp: hp, 
              timer: 0, 
              sizeScale: bossType === 'the_singularity' ? 6.0 : (bossType === 'plasma_titan' ? 5.5 : (bossType === 'star_eater' ? 5.0 : (bossType === 'gravity_core' ? 4.5 : (bossType === 'behemoth' || bossType === 'void_ray' || bossType === 'chronos_guard' ? 4.0 : (bossType === 'annihilator' || bossType === 'corsair' || bossType === 'nebula_serpent' ? 3.5 : (bossType === 'dreadnought' ? 2.5 : 2.0)))))), 
              type: bossType as any,
              isTwin: isTwin,
              x2: isTwin ? 450 : undefined,
              y2: isTwin ? -100 : undefined,
              hp2: isTwin ? hp : undefined,
              maxHp2: isTwin ? hp : undefined,
              type2: type2 as any,
              sizeScale2: type2 === 'standard' ? 2.0 : undefined
            };
          }
        }
      }
      
      if (state.status === 'PLAYING' && isSandbox) {
        if (state.sandboxMode === 'BOSS') {
          if (!state.boss) {
            state.boss = {
              x: 300, y: 200,
              hp: 999999999, maxHp: 999999999,
              timer: 0, sizeScale: 4.0, type: 'behemoth', isTwin: false
            };
          } else {
            state.boss.x = 300;
            state.boss.y = 200;
            state.boss.hp = 999999999;
          }
          state.enemies = [];
        } else if (state.sandboxMode === 'ENEMY') {
          state.boss = null;
          state.enemies.forEach(e => {
            e.vx = 0;
            e.vy = 0;
            e.hp = 999999999;
          });
        } else if (state.sandboxMode === 'NONE') {
          state.boss = null;
          state.enemies = [];
        }
      }

      if (state.status === 'PLAYING' && !isBossRush && !isSandbox) {
        const f = state.frame;
        
        // Dynamic Director: Calculate theoretical DPS vs Expected DPS
        const theoreticalDps = state.stats.damage * state.stats.fireRate * (state.stats.multishot || 1);
        const expectedDps = isEndless ? 50 * (1 + state.endlessTime / 3600) : 50 * Math.pow(state.stage, 1.5);
        const dpsRatio = Math.max(0.8, Math.min(2.0, theoreticalDps / expectedDps));
        
        // Soft cap function for spawn delays
        const getSpawnDelay = (baseDelay: number, multiplier: number) => {
          const actualDelay = baseDelay / multiplier;
          if (actualDelay < 30) {
            return Math.max(5, Math.floor(30 - Math.log(30 - actualDelay + 1) * 8));
          }
          return Math.floor(actualDelay);
        };

        // Loadout-aware adjustments
        const isAoeBuild = loadout.pilot === 'Kuduruy' || loadout.plane === 'Boomerang';
        const isSpeedBuild = loadout.pilot === 'Falcon' || loadout.plane === 'Interceptor';

        if (isEndless) {
          const et = state.endlessTime;
          let spawnMultiplier = (1 + Math.floor(et / 3600) * 0.2) * dpsRatio;
          if (state.lives === 1) spawnMultiplier *= 0.8; // Tension relief
          
          if (et < 10800) { // 0-3 mins
            if (f % getSpawnDelay(90, spawnMultiplier) === 0) spawnEnemy('scout');
            if (f > 500 && f % getSpawnDelay(140, spawnMultiplier) === 0) spawnEnemy(isSpeedBuild ? 'drone' : 'fighter');
            if (f > 1500 && f % getSpawnDelay(250, spawnMultiplier) === 0) spawnEnemy(isAoeBuild ? 'heavy' : 'heavy');
            if (f > 2000 && f % 600 === 0) {
              for (let i = 0; i < 4; i++) spawnEnemy('scout', 100 + i * 100, -50);
            }
          } else if (et < 21600) { // 3-6 mins
            if (f % getSpawnDelay(100, spawnMultiplier) === 0) {
              const swarmSize = 2 + Math.floor(Math.random() * 2);
              const centerX = 100 + Math.random() * 400;
              for (let i = 0; i < swarmSize; i++) {
                spawnEnemy('drone', centerX + (Math.random() - 0.5) * 80, -50 + (Math.random() - 0.5) * 40);
              }
            }
            if (f > 500 && f % getSpawnDelay(150, spawnMultiplier) === 0) spawnEnemy('stealth');
            if (f > 1500 && f % getSpawnDelay(280, spawnMultiplier) === 0) spawnEnemy(isAoeBuild ? 'destroyer' : 'cruiser');
            if (f > 800 && f % getSpawnDelay(180, spawnMultiplier) === 0) {
              const w1Types: ('scout' | 'fighter' | 'heavy')[] = ['scout', 'fighter', 'heavy'];
              spawnEnemy(w1Types[Math.floor(Math.random() * w1Types.length)]);
            }
          } else { // 6+ mins
            if (f % getSpawnDelay(120, spawnMultiplier) === 0) spawnEnemy(isSpeedBuild ? 'stealth' : 'vanguard');
            if (f > 600 && f % getSpawnDelay(180, spawnMultiplier) === 0) spawnEnemy('sentinel');
            if (f > 1800 && f % getSpawnDelay(300, spawnMultiplier) === 0) spawnEnemy(isAoeBuild ? 'destroyer' : 'destroyer');
            if (f % 120 === 0) {
              const prevTypes: ('scout' | 'fighter' | 'heavy' | 'drone' | 'cruiser' | 'stealth')[] = ['scout', 'fighter', 'heavy', 'drone', 'cruiser', 'stealth'];
              spawnEnemy(prevTypes[Math.floor(Math.random() * prevTypes.length)]);
            }
          }
        } else if (f < 7200) { // 2 minutes (120s * 60fps)
          let spawnMultiplier = (1 + (state.stage - 1) * 0.15) * dpsRatio;
          if (state.lives === 1) spawnMultiplier *= 0.8; // Tension relief
          
          if (state.stage <= 5) {
            // World 1: Outskirts
            if (f % getSpawnDelay(90, spawnMultiplier) === 0) spawnEnemy('scout');
            if (f > 500 && f % getSpawnDelay(140, spawnMultiplier) === 0) spawnEnemy(isSpeedBuild ? 'drone' : 'fighter');
            if (f > 1500 && f % getSpawnDelay(250, spawnMultiplier) === 0) spawnEnemy(isAoeBuild ? 'heavy' : 'heavy');
            
            // Occasional swarm in World 1
            if (f > 2000 && f % 600 === 0) {
              for (let i = 0; i < 4; i++) spawnEnemy('scout', 100 + i * 100, -50);
            }
          } else if (state.stage <= 10) {
            // World 2: Deep Space
            if (f % getSpawnDelay(100, spawnMultiplier) === 0) {
              const swarmSize = 2 + Math.floor(Math.random() * 2);
              const centerX = 100 + Math.random() * 400;
              for (let i = 0; i < swarmSize; i++) {
                spawnEnemy('drone', centerX + (Math.random() - 0.5) * 80, -50 + (Math.random() - 0.5) * 40);
              }
            }
            if (f > 500 && f % getSpawnDelay(150, spawnMultiplier) === 0) spawnEnemy('stealth');
            if (f > 1500 && f % getSpawnDelay(280, spawnMultiplier) === 0) spawnEnemy(isAoeBuild ? 'destroyer' : 'cruiser');
            
            // Blend World 1 enemies occasionally
            if (f > 800 && f % getSpawnDelay(180, spawnMultiplier) === 0) {
              const w1Types: ('scout' | 'fighter' | 'heavy')[] = ['scout', 'fighter', 'heavy'];
              spawnEnemy(w1Types[Math.floor(Math.random() * w1Types.length)]);
            }
          } else {
            // World 3: The Core
            if (f % getSpawnDelay(120, spawnMultiplier) === 0) spawnEnemy(isSpeedBuild ? 'stealth' : 'vanguard');
            if (f > 600 && f % getSpawnDelay(180, spawnMultiplier) === 0) spawnEnemy('sentinel');
            if (f > 1800 && f % getSpawnDelay(300, spawnMultiplier) === 0) spawnEnemy(isAoeBuild ? 'destroyer' : 'destroyer');
            
            // Random mix of World 1 & 2
            if (f % 120 === 0) {
              const prevTypes: ('scout' | 'fighter' | 'heavy' | 'drone' | 'cruiser' | 'stealth')[] = ['scout', 'fighter', 'heavy', 'drone', 'cruiser', 'stealth'];
              spawnEnemy(prevTypes[Math.floor(Math.random() * prevTypes.length)]);
            }
          }
        } else if (f >= 7200) {
          state.status = 'BOSS_WARNING';
          state.frame = 0;
          state.enemies = [];
          state.bullets = state.bullets.filter(b => !b.isEnemy);
        }
      } else if (state.status === 'BOSS_WARNING' && !isBossRush && !isEndless) {
        if (state.frame > 180) {
          audioManager.playBGM('boss');
          state.status = 'BOSS_FIGHT';
          state.frame = 0;
          if (state.stage === 1) {
            const hp = getBossHp(1, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 2.0, type: 'standard' };
          } else if (state.stage === 2) {
            const hp = getBossHp(2, true);
            state.boss = { x: 150, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 2.0, type: 'standard', isTwin: true, x2: 450, y2: -100, hp2: hp, maxHp2: hp };
          } else if (state.stage === 3) {
            const hp = getBossHp(3, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 2.5, type: 'dreadnought' };
          } else if (state.stage === 4) {
            const hp = getBossHp(4, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 3.0, type: 'annihilator' };
          } else if (state.stage === 5) {
            const hp = getBossHp(5, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 4.0, type: 'behemoth' };
          } else if (state.stage === 6) {
            const hp = getBossHp(6, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 3.0, type: 'corsair' };
          } else if (state.stage === 7) {
            const hp = getBossHp(7, true);
            state.boss = { x: 150, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 3.0, type: 'corsair', isTwin: true, x2: 450, y2: -100, hp2: hp, maxHp2: hp };
          } else if (state.stage === 8) {
            const hp = getBossHp(8, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 4.0, type: 'void_ray' };
          } else if (state.stage === 9) {
            const hp = getBossHp(9, true);
            state.boss = { x: 150, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 4.0, type: 'void_ray', isTwin: true, x2: 450, y2: -100, hp2: hp, maxHp2: hp };
          } else if (state.stage === 10) {
            const hp = getBossHp(10, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 5.0, type: 'star_eater' };
          } else if (state.stage === 11) {
            const hp = getBossHp(11, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 3.5, type: 'nebula_serpent' };
          } else if (state.stage === 12) {
            const hp = getBossHp(12, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 4.5, type: 'gravity_core' };
          } else if (state.stage === 13) {
            const hp = getBossHp(13, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 5.5, type: 'plasma_titan' };
          } else if (state.stage === 14) {
            const hp = getBossHp(14, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 4.0, type: 'chronos_guard' };
          } else {
            const hp = getBossHp(15, false);
            state.boss = { x: 300, y: -100, hp: hp, maxHp: hp, timer: 0, sizeScale: 6.0, type: 'the_singularity' };
          }
        }
      } else if (state.status === 'STAGE_CLEAR') {
        state.player.y -= 5; // Fly away
        if (state.frame > 120) {
          let stars = 1;
          const hpPercent = state.lives / state.stats.maxHealth;
          if (hpPercent >= 0.75) stars = 3;
          else if (hpPercent >= 0.30) stars = 2;
          if (onStageClear) onStageClear(state.stage, stars);
          if (state.stage === 15) {
            audioManager.stopBGM();
            state.status = 'VICTORY';
          } else {
            audioManager.playBGM(isEndless ? 'endless' : 'game');
            state.stage++;
            state.status = 'PLAYING';
            state.frame = 0;
            state.player.y = 900; // Reset position
            state.player.x = 300;
            state.player.targetX = 300;
            state.player.targetY = 700;
            state.player.invuln = 120;
          }
        }
      }

      // Marksman Focus Logic
      if (planeTalent >= 5 && loadout.plane === 'Snipe') {
        const markRadius = 15;
        // Player laser
        state.enemies.forEach(e => {
          if (e.y < state.player.y && Math.abs(e.x - state.player.x) < markRadius * e.sizeScale) {
            e.markedTimer = 120;
          }
        });
        if (state.boss) {
          if (state.boss.y < state.player.y && Math.abs(state.boss.x - state.player.x) < markRadius * state.boss.sizeScale) {
            state.boss.markedTimer = 120;
          }
          if (state.boss.isTwin && state.boss.y2 !== undefined && state.boss.x2 !== undefined) {
            if (state.boss.y2 < state.player.y && Math.abs(state.boss.x2 - state.player.x) < markRadius * (state.boss.sizeScale2 || state.boss.sizeScale)) {
              state.boss.markedTimer2 = 120;
            }
          }
        }
        
        // Ally lasers
        state.powerupAllies.forEach(ally => {
          const angle = Math.atan2(-ally.y, state.player.x - ally.x);
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          
          state.enemies.forEach(e => {
            const dx = e.x - ally.x;
            const dy = e.y - ally.y;
            if (dy < 0) {
              const dist = Math.abs(dx * sinA - dy * cosA);
              if (dist < markRadius * e.sizeScale) {
                e.markedTimer = 120;
              }
            }
          });
          
          if (state.boss) {
            const dx = state.boss.x - ally.x;
            const dy = state.boss.y - ally.y;
            if (dy < 0) {
              const dist = Math.abs(dx * sinA - dy * cosA);
              if (dist < markRadius * state.boss.sizeScale) {
                state.boss.markedTimer = 120;
              }
            }
            if (state.boss.isTwin && state.boss.y2 !== undefined && state.boss.x2 !== undefined) {
              const dx2 = state.boss.x2 - ally.x;
              const dy2 = state.boss.y2 - ally.y;
              if (dy2 < 0) {
                const dist = Math.abs(dx2 * sinA - dy2 * cosA);
                if (dist < markRadius * (state.boss.sizeScale2 || state.boss.sizeScale)) {
                  state.boss.markedTimer2 = 120;
                }
              }
            }
          }
        });
      }

      // Enemy Logic
      state.enemies.forEach(e => {
        if (e.markedTimer && e.markedTimer > 0) {
          e.markedTimer--;
        }
        let previousTimer = e.timer;
        if (inGoldilocksZone(e.x, e.y)) {
          if (state.skills.goldilocksZone?.awakened) {
            e.hp -= state.stats.damage * 0.5 / 60; // DoT
          }
          // Do not update timer, x, or y
        } else if (e.freezeTimer && e.freezeTimer > 0) {
          e.freezeTimer--;
          // Do not update timer, x, or y
        } else if (e.slowTimer && e.slowTimer > 0) {
          e.slowTimer--;
          e.timer += 0.5;
          e.y += e.vy * 0.5;
          e.x += e.vx * 0.5;
        } else {
          e.timer++;
          e.y += e.vy;
          e.x += e.vx;
        }
        
        if (e.knockbackTimer && e.knockbackTimer > 0) {
          e.knockbackTimer--;
          // Check collision with other enemies
          state.enemies.forEach(other => {
            if (other.id !== e.id && !other.isPowerup) {
              const dx = other.x - e.x;
              const dy = other.y - e.y;
              const distSq = dx * dx + dy * dy;
              const minDist = (15 * e.sizeScale) + (15 * other.sizeScale);
              if (distSq < minDist * minDist) {
                // Collision!
                const dmg = e.knockbackDamage || 0;
                e.hp -= dmg;
                other.hp -= dmg;
                spawnBlast(e.x + dx/2, e.y + dy/2, '#2ecc71', 30, true);
                e.knockbackTimer = 0; // Stop knockback
              }
            }
          });
          if (e.knockbackTimer === 0) {
            // Restore original velocity (approximate, since we don't store it)
            // For simplicity, just stop the knockback velocity
            e.vx = 0; // Most enemies don't have vx
            // vy is tricky, let's just let the normal movement logic override it next frame
            // Actually, we should probably store original vx/vy or just reset vx to 0 and let vy be recalculated
            e.vx = 0;
            // vy will be recalculated by enemy movement logic
          }
        }
        
        let intTimer = Math.floor(e.timer);
        let timerCrossedInteger = Math.floor(previousTimer) < intTimer;

        if (e.freezeTimer && e.freezeTimer > 0) return; // Skip shooting if frozen

        if (e.type === 'scout') {
          if (e.y < state.player.y) {
            const dx = state.player.x - e.x;
            e.vx = dx * 0.01;
          }
          // World 1 Scout: Occasionally fires a single bullet
          if (timerCrossedInteger && intTimer % 120 === 0) {
            fireEnemyBullet(e.x, e.y, 0, 5, 5, '#4a4a4a');
          }
        } else if (e.type === 'fighter') {
          e.vx = Math.sin(e.timer / 20) * 4;
          // World 1 Fighter: Fires a 3-way spread
          if (timerCrossedInteger && intTimer % 50 === 0) {
            fireEnemyBullet(e.x, e.y, -2, 5, 6, '#4a4a4a');
            fireEnemyBullet(e.x, e.y, 0, 6, 6, '#4a4a4a');
            fireEnemyBullet(e.x, e.y, 2, 5, 6, '#4a4a4a');
          }
        } else if (e.type === 'heavy') {
          // World 1 Heavy: Fires a burst of aimed bullets
          if (timerCrossedInteger && (intTimer % 80 === 0 || intTimer % 80 === 8 || intTimer % 80 === 16)) {
            const dx = state.player.x - e.x;
            const dy = state.player.y - e.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            fireEnemyBullet(e.x, e.y, (dx / dist) * 5, (dy / dist) * 5, 8, '#2ecc71');
          }
        } else if (e.type === 'drone') {
          e.vx = Math.sin(e.timer / 20) * 3;
          // World 2 Drone: Fires aimed bullets
          if (timerCrossedInteger && intTimer % 40 === 0) {
            const dx = state.player.x - e.x;
            const dy = state.player.y - e.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            fireEnemyBullet(e.x, e.y, (dx / dist) * 6, (dy / dist) * 6, 5, '#00ffff');
          }
        } else if (e.type === 'stealth') {
          if (e.timer < 60) {
            e.vy *= 0.92; // Decelerate
            e.vx = (state.player.x - e.x) * 0.02;
          } else if (e.timer < 180) {
            e.vy = 0;
            e.vx = 0;
            if (timerCrossedInteger && intTimer % 40 === 0) {
              const dx = state.player.x - e.x;
              const dy = state.player.y - e.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              fireEnemyBullet(e.x, e.y, (dx / dist) * 7, (dy / dist) * 7, 6, '#ff00ff');
            }
          } else {
            e.vy = 12; // Dash down
            e.vx = 0;
            // World 2 Stealth: Fires a spread when dashing
            if (timerCrossedInteger && intTimer % 5 === 0) {
              fireEnemyBullet(e.x, e.y, -2, -2, 4, '#ff00ff');
              fireEnemyBullet(e.x, e.y, 2, -2, 4, '#ff00ff');
            }
          }
        } else if (e.type === 'cruiser') {
          // World 2 Cruiser: Fires a continuous stream of bullets
          if (timerCrossedInteger && intTimer % 45 === 0) {
            for (let i = -3; i <= 3; i++) {
              fireEnemyBullet(e.x, e.y, i * 1.2, 5, 8, '#ff8800');
            }
          }
        } else if (e.type === 'vanguard') {
          // World 3 Vanguard: Fast, zig-zag, no bullets (risk/reward)
          const speedMult = 1 + (1 - e.hp / e.maxHp) * 0.5; // Up to 1.5x speed (nerfed from 3x)
          const stageSpeedMult = 1 + (state.stage - 1) * 0.05;
          e.vx = Math.cos(e.timer / 20) * (3 * speedMult);
          e.vy = 2.5 * stageSpeedMult * speedMult;
        } else if (e.type === 'sentinel') {
          // World 3 Sentinel: Slows down, fires stream
          if (e.y > 100 && e.y < 300) {
            e.vy *= 0.95;
            if (timerCrossedInteger && intTimer % 25 === 0) {
              const dx = state.player.x - e.x;
              const dy = state.player.y - e.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              fireEnemyBullet(e.x, e.y, (dx / dist) * 6, (dy / dist) * 6, 5, '#e74c3c');
            }
          } else {
            e.vy = 2.5;
          }
        } else if (e.type === 'destroyer') {
          // World 3 Destroyer: Large, slow, homing missiles
          if (timerCrossedInteger && intTimer % 120 === 0) {
            const dx = state.player.x - e.x;
            const dy = state.player.y - e.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            fireEnemyBullet(e.x, e.y, (dx / dist) * 4, (dy / dist) * 4, 10, '#9b59b6', false, true);
          }
          if (timerCrossedInteger && intTimer % 60 === 0) {
            for (let i = 0; i < 8; i++) {
              const angle = (i / 8) * Math.PI * 2;
              fireEnemyBullet(e.x, e.y, Math.cos(angle) * 3, Math.sin(angle) * 3, 6, '#9b59b6');
            }
          }
        }
      });
      state.enemies.forEach(e => {
        if (e.hp <= 0) {
          spawnExplosion(e.x, e.y, '#ffaa00', 15);
          
          let doubleDrops = false;
          if (loadout.pilot === 'Berto' && pilotStars >= 5) {
            for (const bh of state.skills.blackHoles) {
              const dx = e.x - bh.x;
              const dy = e.y - bh.y;
              if (dx * dx + dy * dy <= bh.radius * bh.radius) {
                doubleDrops = true;
                break;
              }
            }
          }

          spawnOrb(e.x, e.y, e.isPowerup);
          if (doubleDrops) {
            spawnOrb(e.x + 10, e.y + 10, e.isPowerup);
          }

          const baseScore = e.type === 'heavy' || e.type === 'cruiser' ? 500 : (e.type === 'fighter' || e.type === 'stealth' ? 200 : 100);
          state.score += doubleDrops ? baseScore * 2 : baseScore;
          
          if (loadout.perks.includes('everlasting_ember') && (e as any).lastHitByFire) {
            state.skills.scorchedTrails.push({ x: e.x, y: e.y, timer: 120, isBurnZone: true } as any);
          }

          if (state.skills.shrapnel) {
            for (let i = 0; i < 3; i++) {
              const angle = (i / 3) * Math.PI * 2 + Math.random();
              state.bullets.push({
                x: e.x, y: e.y, startX: e.x, startY: e.y,
                vx: Math.cos(angle) * 5, vy: Math.sin(angle) * 5,
                color: '#ffaa00', size: 6, isEnemy: false, maxDistance: 500, damage: state.stats.damage * 0.5
              });
            }
          }
          
          if (state.skills.vampiricKills !== undefined && !state.perkState.lastStandActive) {
            state.skills.vampiricKills++;
            if (state.skills.vampiricKills >= 25) {
              state.skills.vampiricKills = 0;
              state.lives++; // Can overheal
              spawnExplosion(state.player.x, state.player.y, '#ff0000', 10); // visual cue for heal
            }
          }

          if (loadout.perks.includes('silent_reaper') && loadout.pilot === 'Kira' && state.player.skillActive > 0) {
            if (state.perkState.silentReaperExtension < 300) { // Max 5 seconds (300 frames)
              state.player.skillActive += 30; // Extend by 0.5s
              state.perkState.silentReaperExtension += 30;
            }
          }

          if (loadout.perks.includes('momentum_saws')) {
            state.perkState.sawKills = Math.min(20, state.perkState.sawKills + 1); // Max +100% (20 kills * 5%)
          }

          if (hasSoulReaper && Math.random() < 0.05 && !state.perkState.lastStandActive) {
            state.lives = Math.min(state.stats.maxHealth, state.lives + 1);
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#00ff00', size: 12, text: '+1 HP' });
          }

          if (state.skills.chainReaction && Math.random() < 0.2) {
            spawnExplosion(e.x, e.y, '#ff4400', 25);
            state.enemies.forEach(other => {
              const dx = other.x - e.x;
              const dy = other.y - e.y;
              if (dx * dx + dy * dy < 10000) other.hp -= state.stats.damage * 2;
            });
            if (state.boss) {
              const dx = state.boss.x - e.x;
              const dy = state.boss.y - e.y;
              if (dx * dx + dy * dy < 10000) applyBossDamage(state.boss, state.stats.damage * 2);
              if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
                const dx2 = state.boss.x2 - e.x;
                const dy2 = state.boss.y2 - e.y;
                if (dx2 * dx2 + dy2 * dy2 < 10000) {
                  if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, state.stats.damage * 2, true);
                  else applyBossDamage(state.boss, state.stats.damage * 2);
                }
              }
            }
          }
        }
      });

      if (isSandbox && state.sandboxMode === 'ENEMY') {
        let frameDamage = 0;
        state.enemies.forEach(e => {
          if (e.hp < e.maxHp) {
            frameDamage += e.maxHp - e.hp;
            e.maxHp = e.hp;
          }
        });
        state.sandboxTotalDamage += frameDamage;
        state.sandboxDamageHistory.push({ frame: state.frame, damage: frameDamage });
        if (state.sandboxDamageHistory.length > 60) {
          state.sandboxDamageHistory.shift();
        }
        state.sandboxDps = state.sandboxDamageHistory.reduce((sum, entry) => sum + entry.damage, 0);
      }

      state.enemies = state.enemies.filter(e => e.y < 850 && e.hp > 0);

      // Boss Logic
      if (state.status === 'BOSS_FIGHT' && state.boss) {
        if (isBossRush && state.frame % 600 === 0) {
          state.enemies.push({
            id: Math.random(),
            x: 50 + Math.random() * 500,
            y: -50,
            type: 'fighter', hp: 12, maxHp: 12, vx: 0, vy: 4, timer: 0, sizeScale: 1.5, isPowerup: true
          });
        }
        
        // Gauntlet 2 Dreadnought summons normal enemies
        if (isBossRush && stage === 2 && state.bossRushIndex === 0 && state.frame % 180 === 0) {
          state.enemies.push({
            id: Math.random(),
            x: 50 + Math.random() * 500,
            y: -50,
            type: 'fighter', hp: 8, maxHp: 8, vx: (Math.random() - 0.5) * 2, vy: 3, timer: 0, sizeScale: 1, isPowerup: false
          });
          if (Math.random() < 0.5) {
            state.enemies.push({
              id: Math.random(),
              x: 50 + Math.random() * 500,
              y: -50,
              type: 'heavy', hp: 20, maxHp: 20, vx: 0, vy: 1.5, timer: 0, sizeScale: 1.2, isPowerup: false
            });
          }
        }

        if (state.boss.markedTimer && state.boss.markedTimer > 0) state.boss.markedTimer--;
        if (state.boss.markedTimer2 && state.boss.markedTimer2 > 0) state.boss.markedTimer2--;

        let previousTimer = state.boss.timer;
        
        let timerInc = 1;
        if (state.boss.hp / state.boss.maxHp <= 0.3 || (state.boss.isTwin && state.boss.hp2 !== undefined && state.boss.maxHp2 !== undefined && state.boss.hp2 / state.boss.maxHp2 <= 0.3)) {
          timerInc = 1.15;
        }
        if ((state.boss.invulnTimer && state.boss.invulnTimer > 0) || (state.boss.invulnTimer2 && state.boss.invulnTimer2 > 0)) {
          timerInc *= 0.1; // -90% fire rate during invuln
        }

        const boss1Stopped = inGoldilocksZone(state.boss.x, state.boss.y);
        const boss2Stopped = state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && inGoldilocksZone(state.boss.x2, state.boss.y2);
        const timeStopped = boss1Stopped || boss2Stopped;

        if (timeStopped) {
          if (state.skills.goldilocksZone?.awakened) {
            if (boss1Stopped) applyBossDamage(state.boss, state.stats.damage * 0.5 / 60);
            if (boss2Stopped && state.boss.isTwin && state.boss.hp2 !== undefined) {
              applyBossDamage(state.boss, state.stats.damage * 0.5 / 60, true);
            }
          }
        } else if (state.boss.freezeTimer && state.boss.freezeTimer > 0) {
          state.boss.freezeTimer--;
        } else if (state.boss.slowTimer && state.boss.slowTimer > 0) {
          state.boss.slowTimer--;
          if (state.boss.timer > 0 || state.boss.y >= 150) state.boss.timer += timerInc * 0.875; // 25% effective slow (12.5% slow instead of 50%)
        } else {
          if (state.boss.timer > 0 || state.boss.y >= 150) state.boss.timer += timerInc;
        }
        
        if (state.boss.invulnTimer && state.boss.invulnTimer > 0) state.boss.invulnTimer--;
        if (state.boss.invulnTimer2 && state.boss.invulnTimer2 > 0) state.boss.invulnTimer2--;
        
        let intTimer = Math.floor(state.boss.timer);
        let timerCrossedInteger = Math.floor(previousTimer) < intTimer;

        if (timeStopped || (state.boss.freezeTimer && state.boss.freezeTimer > 0)) {
          // Skip movement and shooting
        } else if (state.boss.timer === 0) {
          state.boss.y += Math.max(0.5, (150 - state.boss.y) * 0.03);
          if (state.boss.isTwin && state.boss.y2 !== undefined) {
            state.boss.y2 += Math.max(0.5, (150 - state.boss.y2) * 0.03);
          }
          if (state.frame % 10 === 0) {
            state.screenShake = 5; // Screen shake during entry
          }
          if (Math.random() < 0.2) {
            spawnExplosion(state.boss.x + (Math.random() - 0.5) * 100, state.boss.y + (Math.random() - 0.5) * 100, '#ff0000', 5);
            if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
              spawnExplosion(state.boss.x2 + (Math.random() - 0.5) * 100, state.boss.y2 + (Math.random() - 0.5) * 100, '#ff0000', 5);
            }
          }
        }
        else {
          let moveSpeed = state.boss.slowTimer && state.boss.slowTimer > 0 ? 0.875 : 1;
          if (state.lives === 1) moveSpeed *= 0.85; // Tension relief: 15% slower boss bullets on last life
          if (state.boss.timer > 3600) moveSpeed *= 1.25; // Enrage: 25% faster boss bullets after 60 seconds
          
          if (state.boss.type === 'standard') {
            if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
              state.boss.x = 150 + Math.sin(state.boss.timer / 60) * 100;
              state.boss.x2 = 450 + Math.sin(state.boss.timer / 60 + Math.PI) * 100;
            } else {
              state.boss.x = 300 + Math.sin(state.boss.timer / 60) * 200;
            }
            
            if (timerCrossedInteger && intTimer % 120 === 0) {
              for (let i = 0; i < 12; i++) {
                const angle = (i / 12) * Math.PI * 2;
                if (state.boss.hp > 0) fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 4 * moveSpeed, Math.sin(angle) * 4 * moveSpeed, 8, '#ff0000');
                if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                  fireEnemyBullet(state.boss.x2, state.boss.y2, Math.cos(angle) * 4 * moveSpeed, Math.sin(angle) * 4 * moveSpeed, 8, '#ff0000');
                }
              }
            }
            if (timerCrossedInteger && intTimer % 80 === 0) {
              const fireAimed = (bx: number, by: number) => {
                const dx = state.player.x - bx;
                const dy = state.player.y - by;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const vx = (dx / dist) * 6 * moveSpeed;
                const vy = (dy / dist) * 6 * moveSpeed;
                fireEnemyBullet(bx - 30, by + 30, vx, vy, 6, '#ff0000');
                fireEnemyBullet(bx + 30, by + 30, vx, vy, 6, '#ff0000');
              };
              if (state.boss.hp > 0) fireAimed(state.boss.x, state.boss.y);
              if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                fireAimed(state.boss.x2, state.boss.y2);
              }
            }
          } else if (state.boss.type === 'dreadnought') {
            // Dreadnought moves slower but covers more area
            state.boss.x = 300 + Math.sin(state.boss.timer / 80) * 220;
            state.boss.y = 150 + Math.sin(state.boss.timer / 100) * 50;
            
            // Heavy spread shot (Nerfed: fewer bullets, slower interval)
            if (timerCrossedInteger && intTimer % 120 === 0) {
              for (let i = -3; i <= 3; i++) {
                const angle = Math.PI / 2 + (i * 0.2);
                fireEnemyBullet(state.boss.x, state.boss.y + 40, Math.cos(angle) * 5 * moveSpeed, Math.sin(angle) * 5 * moveSpeed, 12, '#ff4400', false, false, true);
                fireEnemyBullet(state.boss.x, state.boss.y + 40, Math.cos(angle) * 3.5 * moveSpeed, Math.sin(angle) * 3.5 * moveSpeed, 8, '#ffaa00', false, false, true);
              }
            }
            
            // Homing missiles (simulated by aiming at player) (Nerfed: slower interval)
            if (timerCrossedInteger && intTimer % 180 < 45 && intTimer % 15 === 0) {
              const dx = state.player.x - state.boss.x;
              const dy = state.player.y - state.boss.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const bx = (dx / dist) * 6 * moveSpeed;
              const by = (dy / dist) * 6 * moveSpeed;
              fireEnemyBullet(state.boss.x + (Math.random() - 0.5) * 80, state.boss.y + 20, bx, by, 10, '#ff00ff', false, true);
            }
            
            // Laser beam warning and fire
            if (timerCrossedInteger && intTimer % 300 < 50 && intTimer % 10 === 0) {
              // Warning lines
              fireEnemyBullet(state.boss.x, state.boss.y + 50, 0, 15 * moveSpeed, 4, '#ffaaaa', true);
              fireEnemyBullet(state.boss.x - 40, state.boss.y + 50, 0, 15 * moveSpeed, 4, '#ffaaaa', true);
              fireEnemyBullet(state.boss.x + 40, state.boss.y + 50, 0, 15 * moveSpeed, 4, '#ffaaaa', true);
            }
            if (timerCrossedInteger && intTimer % 300 === 60) {
              // Actual beam
              for (let i = 0; i < 20; i++) {
                fireEnemyBullet(state.boss.x + (Math.random() - 0.5) * 20, state.boss.y + 50 + i * 30, 0, 12 * moveSpeed, 15, '#ff0000', true);
                fireEnemyBullet(state.boss.x - 40 + (Math.random() - 0.5) * 10, state.boss.y + 50 + i * 30, 0, 12 * moveSpeed, 10, '#ff0000', true);
                fireEnemyBullet(state.boss.x + 40 + (Math.random() - 0.5) * 10, state.boss.y + 50 + i * 30, 0, 12 * moveSpeed, 10, '#ff0000', true);
              }
            }
          } else if (state.boss.type === 'annihilator') {
            // Annihilator moves erratically
            state.boss.x = 300 + Math.sin(state.boss.timer / 50) * 150 + Math.cos(state.boss.timer / 30) * 100;
            state.boss.y = 150 + Math.sin(state.boss.timer / 70) * 80;
            
            // Continuous 4-arm spiral with alternating colors
            if (intTimer % 5 === 0) {
              const angle = (state.boss.timer / 25) * Math.PI * 2;
              const colors = ['#00ffff', '#ff00ff', '#00ffff', '#ff00ff'];
              for (let i = 0; i < 4; i++) {
                const a = angle + (i * Math.PI / 2);
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(a) * 5 * moveSpeed, Math.sin(a) * 5 * moveSpeed, 8, colors[i]);
              }
            }
            
            // Pulsing Ring bursts
            if (timerCrossedInteger && intTimer % 120 === 0) {
              const offset = (state.boss.timer % 100) / 100 * Math.PI;
              for (let i = 0; i < 20; i++) {
                const angle = (i / 20) * Math.PI * 2 + offset;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 4 * moveSpeed, Math.sin(angle) * 4 * moveSpeed, 10, '#ffffff');
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 6 * moveSpeed, Math.sin(angle) * 6 * moveSpeed, 6, '#ffff00');
              }
            }
            
            // Targeted bursts
            if (timerCrossedInteger && intTimer % 75 === 0) {
              const dx = state.player.x - state.boss.x;
              const dy = state.player.y - state.boss.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              for (let i = -2; i <= 2; i++) {
                const angleOffset = i * 0.15;
                const baseAngle = Math.atan2(dy, dx);
                const finalAngle = baseAngle + angleOffset;
                fireEnemyBullet(state.boss.x, state.boss.y + 40, Math.cos(finalAngle) * 9 * moveSpeed, Math.sin(finalAngle) * 9 * moveSpeed, 12, '#ff0000');
              }
            }
          } else if (state.boss.type === 'behemoth') {
            // Behemoth moves very slowly but is massive and has overwhelming firepower
            state.boss.x = 300 + Math.sin(state.boss.timer / 100) * 150;
            state.boss.y = 150 + Math.sin(state.boss.timer / 120) * 50;

            // Massive wall of bullets (Double wave)
            if (timerCrossedInteger && intTimer % 150 === 0) {
              for (let i = 0; i < 36; i++) {
                const angle = (i / 36) * Math.PI * 2;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 4 * moveSpeed, Math.sin(angle) * 4 * moveSpeed, 14, '#ff0000');
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle + 0.1) * 6 * moveSpeed, Math.sin(angle + 0.1) * 6 * moveSpeed, 10, '#ff4400');
              }
            }

            // Wide aimed bursts
            if (timerCrossedInteger && intTimer % 50 === 0) {
              const dx = state.player.x - state.boss.x;
              const dy = state.player.y - state.boss.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              for (let i = -4; i <= 4; i++) {
                const angleOffset = i * 0.15;
                const baseAngle = Math.atan2(dy, dx);
                const finalAngle = baseAngle + angleOffset;
                fireEnemyBullet(state.boss.x, state.boss.y + 60, Math.cos(finalAngle) * 7 * moveSpeed, Math.sin(finalAngle) * 7 * moveSpeed, 12, '#ff00ff');
              }
            }

            // Heavy mortar shots
            if (timerCrossedInteger && intTimer % 20 === 0) {
              const tx = Math.random() * 600;
              const ty = 400 + Math.random() * 400;
              const dx = tx - state.boss.x;
              const dy = ty - state.boss.y;
              const dSq = dx * dx + dy * dy;
              if (dSq > 0.1) {
                const dist = Math.sqrt(dSq);
                fireEnemyBullet(state.boss.x, state.boss.y, (dx / dist) * 6 * moveSpeed, (dy / dist) * 6 * moveSpeed, 18, '#ffff00', false, true);
              }
            }

            // 4-way Spiral attack
            if (timerCrossedInteger && intTimer % 5 === 0) {
              const spiralAngle = (intTimer * 0.1) % (Math.PI * 2);
              for (let i = 0; i < 4; i++) {
                const a = spiralAngle + (i * Math.PI / 2);
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(a) * 5 * moveSpeed, Math.sin(a) * 5 * moveSpeed, 10, '#aa00ff');
              }
            }

            // Gravity pulse (pulls player and adds visual particles)
            if (intTimer % 2 === 0) {
              const dx = state.boss.x - state.player.x;
              const dy = state.boss.y - state.player.y;
              const distSq = dx * dx + dy * dy;
              if (distSq < 250000 && distSq > 0.1) {
                const dist = Math.sqrt(distSq);
                state.player.x += (dx / dist) * 0.8;
                state.player.y += (dy / dist) * 0.8;
              }
              if (Math.random() < 0.3) {
                const angle = Math.random() * Math.PI * 2;
                const r = 300 + Math.random() * 100;
                state.particles.push({
                  x: state.boss.x + Math.cos(angle) * r,
                  y: state.boss.y + Math.sin(angle) * r,
                  vx: -Math.cos(angle) * 5,
                  vy: -Math.sin(angle) * 5,
                  life: 60, maxLife: 60,
                  color: '#aa00ff', size: 4
                });
              }
            }
          } else if (state.boss.type === 'corsair') {
            // Corsair is fast and aggressive
            const xBase = state.boss.isTwin ? 150 : 300;
            state.boss.x = xBase + Math.sin(state.boss.timer / 40) * 200;
            state.boss.y = 100 + Math.sin(state.boss.timer / 60) * 80;
            
            if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
              state.boss.x2 = 450 + Math.sin(state.boss.timer / 40 + Math.PI) * 200;
              state.boss.y2 = 100 + Math.sin(state.boss.timer / 60 + Math.PI) * 80;
            }

            // Rapid fire aimed bursts (Curved)
            if (timerCrossedInteger && intTimer % 30 === 0) {
              const fireCorsairAimed = (bx: number, by: number) => {
                const dx = state.player.x - bx;
                const dy = state.player.y - by;
                const dist = Math.sqrt(dx * dx + dy * dy);
                for (let i = -2; i <= 2; i++) {
                  const angleOffset = i * 0.15;
                  const baseAngle = Math.atan2(dy, dx);
                  const finalAngle = baseAngle + angleOffset;
                  fireEnemyBullet(bx, by, Math.cos(finalAngle) * 9 * moveSpeed, Math.sin(finalAngle) * 9 * moveSpeed, 8, '#00ffff', false, false, false, true);
                }
              };
              if (state.boss.hp > 0) fireCorsairAimed(state.boss.x, state.boss.y);
              if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                fireCorsairAimed(state.boss.x2, state.boss.y2);
              }
            }

            // V-shape spread (Double V)
            if (timerCrossedInteger && intTimer % 45 === 0) {
              const fireCorsairSpread = (bx: number, by: number) => {
                for (let i = 0; i < 7; i++) {
                  const angle = Math.PI / 2 + (i - 3) * 0.2;
                  fireEnemyBullet(bx, by, Math.cos(angle) * 6 * moveSpeed, Math.sin(angle) * 6 * moveSpeed, 12, '#ff00ff');
                  fireEnemyBullet(bx, by, Math.cos(angle) * 4 * moveSpeed, Math.sin(angle) * 4 * moveSpeed, 8, '#ff8800');
                }
              };
              if (state.boss.hp > 0) fireCorsairSpread(state.boss.x, state.boss.y);
              if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                fireCorsairSpread(state.boss.x2, state.boss.y2);
              }
            }

            // Homing fireballs
            if (timerCrossedInteger && intTimer % 90 === 0) {
              const fireCorsairHoming = (bx: number, by: number) => {
                for (let i = 0; i < 4; i++) {
                  const angle = Math.PI / 2 + (i - 1.5) * 0.5;
                  state.bullets.push({
                    x: bx, y: by,
                    startX: bx, startY: by,
                    vx: Math.cos(angle) * 4 * moveSpeed, vy: Math.sin(angle) * 4 * moveSpeed,
                    color: '#ff4400', size: 12, isEnemy: true, maxDistance: 1000, damage: 1, homing: true, isFire: true
                  });
                }
              };
              if (state.boss.hp > 0) fireCorsairHoming(state.boss.x, state.boss.y);
              if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                fireCorsairHoming(state.boss.x2, state.boss.y2);
              }
            }
          } else if (state.boss.type === 'void_ray') {
            // Void Ray sweeps across the screen and fires massive beams
            const xBase = state.boss.isTwin ? 150 : 300;
            state.boss.x = xBase + Math.sin(state.boss.timer / 80) * 250;
            state.boss.y = 120 + Math.cos(state.boss.timer / 50) * 40;

            if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
              state.boss.x2 = 450 + Math.sin(state.boss.timer / 80 + Math.PI) * 250;
              state.boss.y2 = 120 + Math.cos(state.boss.timer / 50 + Math.PI) * 40;
            }

            // Sweeping double laser
            if (timerCrossedInteger && intTimer % 5 === 0) {
              const fireVoidRaySweep = (bx: number, by: number, timerOffset: number) => {
                const sweepAngle1 = Math.PI / 2 + Math.sin((state.boss.timer + timerOffset) / 30) * 1.5;
                const sweepAngle2 = Math.PI / 2 + Math.sin((state.boss.timer + timerOffset + 15) / 30) * 1.5;
                fireEnemyBullet(bx, by, Math.cos(sweepAngle1) * 12 * moveSpeed, Math.sin(sweepAngle1) * 12 * moveSpeed, 15, '#ff00ff', true);
                fireEnemyBullet(bx, by, Math.cos(sweepAngle2) * 12 * moveSpeed, Math.sin(sweepAngle2) * 12 * moveSpeed, 10, '#00ffff', true);
              };
              if (state.boss.hp > 0) fireVoidRaySweep(state.boss.x, state.boss.y, 0);
              if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                fireVoidRaySweep(state.boss.x2, state.boss.y2, 100);
              }
            }

            // Wiggling Ring of energy
            if (timerCrossedInteger && intTimer % 100 === 0) {
              const fireVoidRayRing = (bx: number, by: number) => {
                for (let i = 0; i < 24; i++) {
                  const angle = (i / 24) * Math.PI * 2;
                  fireEnemyBullet(bx, by, Math.cos(angle) * 4 * moveSpeed, Math.sin(angle) * 4 * moveSpeed, 10, '#00ffff', false, false, false, true);
                }
              };
              if (state.boss.hp > 0) fireVoidRayRing(state.boss.x, state.boss.y);
              if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                fireVoidRayRing(state.boss.x2, state.boss.y2);
              }
            }

            // Burst of fast projectiles
            if (timerCrossedInteger && intTimer % 60 === 0) {
              const fireVoidRayBurst = (bx: number, by: number) => {
                for (let i = 0; i < 10; i++) {
                  const angle = Math.PI / 2 + (Math.random() - 0.5) * 2;
                  fireEnemyBullet(bx, by, Math.cos(angle) * 8 * moveSpeed, Math.sin(angle) * 8 * moveSpeed, 6, '#ffffff');
                }
              };
              if (state.boss.hp > 0) fireVoidRayBurst(state.boss.x, state.boss.y);
              if (state.boss.isTwin && !state.boss.type2 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
                fireVoidRayBurst(state.boss.x2, state.boss.y2);
              }
            }
          } else if (state.boss.type === 'star_eater') {
            // Star Eater is the ultimate boss
            state.boss.x = 300 + Math.sin(state.boss.timer / 150) * 100;
            state.boss.y = 150 + Math.sin(state.boss.timer / 100) * 30;

            // 4-way Wiggling spiral
            if (timerCrossedInteger && intTimer % 4 === 0) {
              const spiralAngle1 = (intTimer * 0.08) % (Math.PI * 2);
              const spiralAngle2 = (-intTimer * 0.08) % (Math.PI * 2);
              for (let i = 0; i < 4; i++) {
                const a1 = spiralAngle1 + (i * Math.PI / 2);
                const a2 = spiralAngle2 + (i * Math.PI / 2);
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(a1) * 6 * moveSpeed, Math.sin(a1) * 6 * moveSpeed, 10, '#ff0000', false, false, false, true);
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(a2) * 6 * moveSpeed, Math.sin(a2) * 6 * moveSpeed, 10, '#0000ff', false, false, false, true);
              }
            }

            // Massive aimed burst (Double layer)
            if (timerCrossedInteger && intTimer % 60 === 0) {
              const dx = state.player.x - state.boss.x;
              const dy = state.player.y - state.boss.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              for (let i = -5; i <= 5; i++) {
                const angleOffset = i * 0.08;
                const baseAngle = Math.atan2(dy, dx);
                const finalAngle = baseAngle + angleOffset;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(finalAngle) * 10 * moveSpeed, Math.sin(finalAngle) * 10 * moveSpeed, 12, '#ff00ff');
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(finalAngle) * 6 * moveSpeed, Math.sin(finalAngle) * 6 * moveSpeed, 8, '#ff8800');
              }
            }

            // Random fireballs
            if (timerCrossedInteger && intTimer % 20 === 0) {
              const tx = Math.random() * 600;
              const ty = 300 + Math.random() * 500;
              state.bullets.push({
                x: state.boss.x, y: state.boss.y,
                startX: state.boss.x, startY: state.boss.y,
                vx: (tx - state.boss.x) * 0.02 * moveSpeed, vy: (ty - state.boss.y) * 0.02 * moveSpeed,
                color: '#ffff00', size: 20, isEnemy: true, maxDistance: 1000, damage: 2, isFire: true
              });
            }

            // Gravity pull (stronger)
            if (intTimer % 2 === 0) {
              const dx = state.boss.x - state.player.x;
              const dy = state.boss.y - state.player.y;
              const distSq = dx * dx + dy * dy;
              if (distSq < 250000 && distSq > 0.1) {
                const dist = Math.sqrt(distSq);
                state.player.x += (dx / dist) * 0.8;
                state.player.y += (dy / dist) * 0.8;
              }
            }
          } else if (state.boss.type === 'nebula_serpent') {
            // Nebula Serpent moves in a snake-like pattern
            state.boss.x = 300 + Math.sin(state.boss.timer / 40) * 250;
            state.boss.y = 150 + Math.cos(state.boss.timer / 60) * 80;
            
            // Body segment fire (Double helix)
            if (timerCrossedInteger && intTimer % 10 === 0) {
              const angle = (state.boss.timer / 15) % (Math.PI * 2);
              fireEnemyBullet(state.boss.x + Math.cos(angle) * 60, state.boss.y + Math.sin(angle) * 60, 0, 7 * moveSpeed, 10, '#2ecc71', false, false, false, true);
              fireEnemyBullet(state.boss.x - Math.cos(angle) * 60, state.boss.y - Math.sin(angle) * 60, 0, 7 * moveSpeed, 10, '#27ae60', false, false, false, true);
            }
            
            // Venom spit (aimed, wider)
            if (timerCrossedInteger && intTimer % 45 === 0) {
              const dx = state.player.x - state.boss.x;
              const dy = state.player.y - state.boss.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              for (let i = -3; i <= 3; i++) {
                const finalAngle = Math.atan2(dy, dx) + i * 0.15;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(finalAngle) * 8 * moveSpeed, Math.sin(finalAngle) * 8 * moveSpeed, 12, '#27ae60', false, false, false, true);
              }
            }
          } else if (state.boss.type === 'gravity_core') {
            // Gravity Core pulls player in strongly
            state.boss.x = 300 + Math.sin(state.boss.timer / 100) * 50;
            state.boss.y = 200 + Math.cos(state.boss.timer / 120) * 30;
            
            const dx = state.boss.x - state.player.x;
            const dy = state.boss.y - state.player.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 400000 && distSq > 0.1) {
              const dist = Math.sqrt(distSq);
              state.player.x += (dx / dist) * 1.2;
              state.player.y += (dy / dist) * 1.2;
            }
            if (Math.random() < 0.4) {
              const angle = Math.random() * Math.PI * 2;
              const r = 200 + Math.random() * 200;
              state.particles.push({
                x: state.boss.x + Math.cos(angle) * r,
                y: state.boss.y + Math.sin(angle) * r,
                vx: -Math.cos(angle) * 8,
                vy: -Math.sin(angle) * 8,
                life: 40, maxLife: 40,
                color: '#9b59b6', size: 3
              });
            }
            
            // Rotating beams (6 beams)
            if (timerCrossedInteger && intTimer % 4 === 0) {
              const angle = (state.boss.timer / 40) % (Math.PI * 2);
              for (let i = 0; i < 6; i++) {
                const finalAngle = angle + (i * Math.PI / 3);
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(finalAngle) * 7 * moveSpeed, Math.sin(finalAngle) * 7 * moveSpeed, 12, '#9b59b6', true);
              }
            }
            
            // Gravity pulses (repel then pull) (Slowed down)
            if (timerCrossedInteger && intTimer % 240 === 0) {
              for (let i = 0; i < 24; i++) {
                const angle = (i / 24) * Math.PI * 2;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 2.5 * moveSpeed, Math.sin(angle) * 2.5 * moveSpeed, 15, '#8e44ad');
              }
            }
          } else if (state.boss.type === 'plasma_titan') {
            // Plasma Titan fires massive waves
            state.boss.x = 300 + Math.sin(state.boss.timer / 150) * 200;
            state.boss.y = 150;
            
            // Plasma waves (With safe space allowance)
            if (timerCrossedInteger && intTimer % 80 === 0) {
              const gapIndex = Math.floor(Math.random() * 15) + 2; // Gap in the wall
              for (let i = 0; i < 20; i++) {
                if (i >= gapIndex && i <= gapIndex + 2) continue; // 3-bullet wide gap
                const px = (i / 20) * 600;
                fireEnemyBullet(px, state.boss.y + 50, 0, 6 * moveSpeed, 25, '#e67e22', false, false, true);
              }
            }
            
            // Targeted plasma bursts (3-way)
            if (timerCrossedInteger && intTimer % 30 === 0) {
              const dx = state.player.x - state.boss.x;
              const dy = state.player.y - state.boss.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              for (let i = -1; i <= 1; i++) {
                const finalAngle = Math.atan2(dy, dx) + i * 0.2;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(finalAngle) * 12 * moveSpeed, Math.sin(finalAngle) * 12 * moveSpeed, 20, '#d35400');
              }
            }
          } else if (state.boss.type === 'chronos_guard') {
            // Chronos Guard slows time for player
            state.boss.x = 300 + Math.cos(state.boss.timer / 60) * 200;
            state.boss.y = 150 + Math.sin(state.boss.timer / 40) * 50;
            
            // Time Dilation (slow player)
            state.player.x -= (state.player.x - state.player.lastX) * 0.5;
            state.player.y -= (state.player.y - state.player.lastY) * 0.5;
            
            // Delayed bullets (start slow, then speed up, with wiggling)
            if (timerCrossedInteger && intTimer % 20 === 0) {
              const angle = Math.random() * Math.PI * 2;
              fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 2 * moveSpeed, Math.sin(angle) * 2 * moveSpeed, 10, '#3498db', false, false, false, true);
            }

            // Chronos Blast (Expanding double ring of bullets)
            if (timerCrossedInteger && intTimer % 150 === 0) {
              state.screenShake = 10;
              for (let i = 0; i < 48; i++) {
                const angle = (i / 48) * Math.PI * 2;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 5 * moveSpeed, Math.sin(angle) * 5 * moveSpeed, 12, '#f1c40f', true);
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle + 0.05) * 7 * moveSpeed, Math.sin(angle + 0.05) * 7 * moveSpeed, 8, '#e67e22', true);
              }
            }

            // Time Warp (Teleporting projectiles burst)
            if (timerCrossedInteger && intTimer % 60 === 0) {
              const targetX = state.player.x;
              const targetY = state.player.y - 200;
              for (let i = 0; i < 5; i++) {
                const angle = (i / 5) * Math.PI * 2;
                fireEnemyBullet(targetX, targetY, Math.cos(angle) * 5 * moveSpeed, Math.sin(angle) * 5 * moveSpeed + 10 * moveSpeed, 15, '#9b59b6', false, false, true);
              }
            }
            
            // Time rings
            if (timerCrossedInteger && intTimer % 100 === 0) {
              for (let i = 0; i < 32; i++) {
                const angle = (i / 32) * Math.PI * 2;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 3 * moveSpeed, Math.sin(angle) * 3 * moveSpeed, 12, '#2980b9');
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 6 * moveSpeed, Math.sin(angle) * 6 * moveSpeed, 8, '#3498db');
              }
            }
          } else if (state.boss.type === 'the_singularity') {
            // The Singularity - Final Boss
            state.boss.x = 300 + Math.sin(state.boss.timer / 20) * 10; // Vibrates
            state.boss.y = 300 + Math.cos(state.boss.timer / 20) * 10;
            
            // Extreme gravity
            const dx = state.boss.x - state.player.x;
            const dy = state.boss.y - state.player.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.1) {
              const dist = Math.sqrt(distSq);
              state.player.x += (dx / dist) * 1.5;
              state.player.y += (dy / dist) * 1.5;
            }
            
            // All-out attack (4-way spiral)
            if (intTimer % 2 === 0) {
              const angle = (state.boss.timer / 10) % (Math.PI * 2);
              for (let i = 0; i < 4; i++) {
                const a = angle + (i * Math.PI / 2);
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(a) * 8 * moveSpeed, Math.sin(a) * 8 * moveSpeed, 10, '#ffffff');
              }
            }
            
            if (timerCrossedInteger && intTimer % 60 === 0) {
              for (let i = 0; i < 16; i++) {
                const angle = (i / 16) * Math.PI * 2;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(angle) * 5 * moveSpeed, Math.sin(angle) * 5 * moveSpeed, 15, '#000000', false, false, true);
              }
            }
            
            // Targeted death rays
            if (timerCrossedInteger && intTimer % 40 === 0) {
              const dx = state.player.x - state.boss.x;
              const dy = state.player.y - state.boss.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              for (let i = -4; i <= 4; i++) {
                const finalAngle = Math.atan2(dy, dx) + i * 0.08;
                fireEnemyBullet(state.boss.x, state.boss.y, Math.cos(finalAngle) * 15 * moveSpeed, Math.sin(finalAngle) * 15 * moveSpeed, 12, '#ff0000', true);
              }
            }
          }
          
          if (state.boss.isTwin && state.boss.type2 === 'standard' && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
            let moveSpeed = state.boss.slowTimer && state.boss.slowTimer > 0 ? 0.875 : 1;
            if (state.lives === 1) moveSpeed *= 0.85; // Tension relief: 15% slower boss bullets on last life
            if (state.boss.timer > 3600) moveSpeed *= 1.25; // Enrage: 25% faster boss bullets after 60 seconds
            state.boss.x2 = 450 + Math.sin(state.boss.timer / 60 + Math.PI) * 100;
            state.boss.y2 = 100 + Math.sin(state.boss.timer / 80) * 50;
            
            if (timerCrossedInteger && intTimer % 120 === 0) {
              for (let i = 0; i < 12; i++) {
                const angle = (i / 12) * Math.PI * 2;
                fireEnemyBullet(state.boss.x2, state.boss.y2, Math.cos(angle) * 4 * moveSpeed, Math.sin(angle) * 4 * moveSpeed, 8, '#ff0000');
              }
            }
            if (timerCrossedInteger && intTimer % 80 === 0) {
              const dx = state.player.x - state.boss.x2;
              const dy = state.player.y - state.boss.y2;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const vx = (dx / dist) * 6 * moveSpeed;
              const vy = (dy / dist) * 6 * moveSpeed;
              fireEnemyBullet(state.boss.x2 - 30, state.boss.y2 + 30, vx, vy, 6, '#ff0000');
              fireEnemyBullet(state.boss.x2 + 30, state.boss.y2 + 30, vx, vy, 6, '#ff0000');
            }
          }
        }
      }

      // Collisions
      state.bullets.forEach(b => {
        if (b.isEnemy || b.isMeteor) return;
        
        state.enemies.forEach(e => {
          if (b.y < -1000) return;
          const hitDist = (e.type === 'heavy' ? 30 : 20) * e.sizeScale + (b.isPlasma ? b.size * 3 : 0);
          
          // Quick bounding box check
          if (Math.abs(b.x - e.x) > hitDist || Math.abs(b.y - e.y) > hitDist) return;

          if (b.isBoomerang) {
            if (!b.hitEnemies) b.hitEnemies = [];
            if (b.hitEnemies.includes(e.id)) return;
            b.hasHitEnemy = true;
            b.hitEnemies.push(e.id);
            if (b.boomerangTimer !== undefined && b.boomerangTimer < 60) {
              b.boomerangTimer = 60;
            }
          }

          // Soul Reaper insta-kill chance (1%)
          if (hasSoulReaper && Math.random() < 0.01) {
            e.hp = 0;
            state.particles.push({ x: e.x, y: e.y - 20, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#ff0000', size: 14, text: 'INSTA-KILL!' });
          }

          if (b.isBlackHole) {
            const radius = b.size === 20 ? 300 : (b.size === 10 ? 150 : 60);
            let duration = b.size === 20 ? (loadout.pilot === 'Berto' && pilotStars >= 5 ? 180 : 120) : (b.size === 10 ? 90 : 18);
            if (loadout.perks.includes('event_horizon')) duration += 120;
            state.skills.blackHoles.push({ x: b.x, y: b.y, timer: duration, radius });
            b.y = -9999;
            return;
          }
          
          let finalDmg = b.damage;
          
          if (b.planeType === 'Phoenix') {
            const dist = Math.hypot(b.x - state.player.x, b.y - state.player.y);
            const optimalDist = 275;
            const sweetSpotRadius = 100;
            const distFromOptimal = Math.abs(dist - optimalDist);
            const isSweetSpot = distFromOptimal <= sweetSpotRadius;
            let scale = isSweetSpot ? 1.0 : 0.5;
            
            if (loadout.pilot === 'Goldilocks') {
              scale = 1.0; // Distance logic irrelevant
              if (pilotStars >= 3 && isSweetSpot) {
                scale = 1.5; // Extra 50% damage
              }
            }
            
            finalDmg *= scale;
          }
          
          if (loadout.perks.includes('surgical_precision')) {
            const isUnder30Percent = e.hp / e.maxHp <= 0.3;
            if (isUnder30Percent) {
              const currentCritMult = state.skills.critDamageMult * (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5 ? 1.5 : 1.0);
              if (b.isCrit) {
                const baseDmg = finalDmg / currentCritMult;
                finalDmg = baseDmg * (currentCritMult + 0.5);
              } else {
                finalDmg = finalDmg * currentCritMult;
                if (Math.random() < 0.1) {
                  state.particles.push({ x: e.x, y: e.y - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#ffff00', size: 10, text: 'CRIT!' });
                }
              }
            }
          }
          
          if ((e as any).deathMarked) finalDmg *= 1.2;
          
          if (loadout.perks.includes('combo_strike') && loadout.pilot === 'Falcon') {
            state.perkState.comboStrikeMeter = Math.min(120, (state.perkState.comboStrikeMeter || 0) + 1.5);
            state.perkState.comboStrikeHitThisFrame = true;
            finalDmg *= (1 + (state.perkState.comboStrikeMeter / 100));
          }
          
          if (e.markedTimer && e.markedTimer > 0) finalDmg *= 1.3;
          
          if (loadout.perks.includes('marksman_focus') && loadout.plane === 'Snipe') {
            const dist = Math.hypot(b.x - state.player.x, b.y - state.player.y);
            const maxDist = 600;
            const distPercent = Math.min(1, dist / maxDist);
            const dmgIncrease = 0.01 + (0.24 * distPercent);
            finalDmg *= (1 + dmgIncrease);
          }
          
          if (loadout.plane === 'Beta') {
            const momentumBonus = (1 - state.player.momentum) * 0.45;
            finalDmg *= (1 + momentumBonus);
          }
          
          e.hp -= finalDmg;
          
          if (planeTalent >= 5 && loadout.plane === 'Beta') {
            const kbForce = 10;
            const angle = Math.atan2(b.vy, b.vx);
            e.vx = (e.vx || 0) + Math.cos(angle) * kbForce;
            e.vy = (e.vy || 0) + Math.sin(angle) * kbForce;
            e.knockbackTimer = 15;
            e.knockbackDamage = finalDmg * 0.5;
            spawnBlast(e.x, e.y, '#2ecc71', 20, true);
          }

          if (loadout.perks.includes('seismic_impact') && loadout.plane === 'Beta') {
            spawnBlast(e.x, e.y, '#2ecc71', 250, true);
            state.enemies.forEach(e2 => {
              if (e2 !== e) {
                const dx = e2.x - e.x;
                const dy = e2.y - e.y;
                if (dx * dx + dy * dy < 62500) e2.hp -= finalDmg * 0.5;
              }
            });
            if (state.boss) {
              const dx = state.boss.x - e.x;
              const dy = state.boss.y - e.y;
              if (dx * dx + dy * dy < 62500) {
                if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, finalDmg * 0.5, true);
                else applyBossDamage(state.boss, finalDmg * 0.5);
              }
            }
          }

          if (b.isFire) {
            (e as any).lastHitByFire = true;
          } else {
            (e as any).lastHitByFire = false;
          }

          if (hasDeathMark) (e as any).deathMarked = true;
          
          if (hasOverload && Math.random() < 0.05) {
            spawnBlast(e.x, e.y, '#ffaa00', 60, true);
            state.enemies.forEach(e2 => {
              const dx = e2.x - e.x;
              const dy = e2.y - e.y;
              if (dx * dx + dy * dy < 3600) e2.hp -= b.damage * 0.5;
            });
          }

          if (hasLeechSeed && Math.random() < (0.005 + state.skills.leechSeedBonus) && !state.perkState.lastStandActive) {
            state.lives = Math.min(state.stats.maxHealth, state.lives + 1);
            state.skills.leechSeedBonus = 0; // Reset on heal
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 40, maxLife: 40, color: '#00ff00', size: 12, text: '+1 HP' });
          }

          if (state.skills.timeWarpTimer > 0) {
            e.slowTimer = 60; // 1 second
          }
          if (pilotStars >= 1 && loadout.pilot === 'Kira' && loadout.plane === 'Volt' && state.skills.kiraVoltCooldown <= 0) {
            e.slowTimer = Math.max(e.slowTimer || 0, pilotStars >= 3 ? 12 : 6);
            state.skills.kiraVoltCooldown = pilotStars >= 3 ? 0 : 24; // 0 or 0.4 seconds internal cooldown
          }
          if (state.skills.frostBullets && Math.random() < 0.1 && !e.hasBeenFrozen) {
            e.freezeTimer = 60; // 1 second
            e.hasBeenFrozen = true;
            state.particles.push({ x: e.x, y: e.y - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#00ffff', size: 12, text: 'FROZEN!' });
          }
          
          // Volt chain lightning
          if (b.isElectric || (hasChainLightning && Math.random() < 0.1)) {
            let chainCount = b.isElectric ? 3 : 2;
            if (loadout.perks.includes('superconductor')) chainCount += 2;
            let currentEnemy: any = e;
            let currentIsTwin2 = false;
            let visited = new Set<any>([e]);
            let currentDamage = b.damage;
            for (let i = 0; i < chainCount; i++) {
              let nextEnemy = null;
              let nextIsTwin2 = false;
              let minDistSq = 22500; // 150 * 150
              
              let curX = currentEnemy === state.boss && currentIsTwin2 ? state.boss.x2! : currentEnemy.x;
              let curY = currentEnemy === state.boss && currentIsTwin2 ? state.boss.y2! : currentEnemy.y;

              for (let j = 0; j < state.enemies.length; j++) {
                const e2 = state.enemies[j];
                if (visited.has(e2)) continue;
                const dx = e2.x - curX;
                const dy = e2.y - curY;
                const dSq = dx * dx + dy * dy;
                if (dSq < minDistSq) {
                  minDistSq = dSq;
                  nextEnemy = e2;
                  nextIsTwin2 = false;
                }
              }

              if (state.boss && !visited.has(state.boss)) {
                const dx = state.boss.x - curX;
                const dy = state.boss.y - curY;
                if (dx * dx + dy * dy < minDistSq) {
                  minDistSq = dx * dx + dy * dy;
                  nextEnemy = state.boss;
                  nextIsTwin2 = false;
                }
              }
              
              if (state.boss && state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && !visited.has('boss2' as any)) {
                const dx = state.boss.x2 - curX;
                const dy = state.boss.y2 - curY;
                if (dx * dx + dy * dy < minDistSq) {
                  minDistSq = dx * dx + dy * dy;
                  nextEnemy = state.boss;
                  nextIsTwin2 = true;
                }
              }

              if (!nextEnemy && planeTalent >= 5 && loadout.plane === 'Volt') {
                nextEnemy = currentEnemy;
                nextIsTwin2 = currentIsTwin2;
              }

              if (nextEnemy) {
                if (loadout.perks.includes('superconductor')) {
                  currentDamage *= 1.1; // 10% increase per jump
                } else {
                  currentDamage *= 0.7; // 30% decrease per jump
                }
                
                if (nextEnemy === state.boss) {
                  applyBossDamage(state.boss, currentDamage, nextIsTwin2);
                } else {
                  nextEnemy.hp -= currentDamage;
                }
                
                let targetX = nextEnemy === state.boss && nextIsTwin2 ? state.boss.x2! : nextEnemy.x;
                let targetY = nextEnemy === state.boss && nextIsTwin2 ? state.boss.y2! : nextEnemy.y;
                
                // Draw lightning line (using improved visual)
                let drawX = curX;
                let drawY = curY;
                for (let p = 0; p < 8; p++) {
                  const tx = curX + (targetX - curX) * ((p + 1) / 8);
                  const ty = curY + (targetY - curY) * ((p + 1) / 8);
                  const midX = tx + (Math.random() - 0.5) * 20;
                  const midY = ty + (Math.random() - 0.5) * 20;
                  state.particles.push({
                    x: midX, y: midY,
                    vx: 0, vy: 0, life: 15, maxLife: 15, color: '#00ffff', size: 2,
                    isLightning: true,
                    lx1: drawX, ly1: drawY, lx2: midX, ly2: midY
                  } as any);
                  drawX = midX;
                  drawY = midY;
                }
                if (nextEnemy !== currentEnemy || nextIsTwin2 !== currentIsTwin2) {
                  if (nextEnemy === state.boss && nextIsTwin2) {
                    visited.add('boss2' as any);
                  } else {
                    visited.add(nextEnemy);
                  }
                }
                currentEnemy = nextEnemy;
                currentIsTwin2 = nextIsTwin2;
              } else {
                break;
              }
            }
          }

          if (b.isBoomerang) {
            // Do not destroy
          } else if (b.pierce && b.pierce > 0) {
            b.pierce--;
          } else {
            b.y = -9999;
          }
          spawnExplosion(b.x, b.y, '#ffff00', 3);
          
          if (b.planeType === 'Stalker' && e.hp <= 0 && !b.isChainReaction) {
            let numMissiles = 0;
            if (planeTalent >= 5) numMissiles += 2;
            if (pilotStars >= 1 && b.homing && loadout.pilot === 'Falcon') {
              numMissiles += (pilotStars >= 3 ? 2 : 1);
            }
            for (let i = 0; i < numMissiles; i++) {
              state.bullets.push({
                 x: e.x, y: e.y, startX: e.x, startY: e.y,
                 vx: (Math.random() - 0.5) * 10, vy: -5,
                 color: b.color, size: b.size * 0.7, isEnemy: false,
                 maxDistance: 2000, damage: b.damage * 0.5, homing: true,
                 planeType: loadout.plane,
                 isChainReaction: true,
                 pierce: (pilotStars >= 3 && loadout.pilot === 'Falcon') ? 1 : 0
              });
            }
          }

          if (b.isCrit) {
            state.particles.push({ x: b.x, y: b.y - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#ffff00', size: 12, text: 'CRIT!' });
            if (state.skills.hasBlackHole) {
              state.skills.blackHoles.push({ x: b.x, y: b.y, timer: 120, radius: 60 });
            }
            if (loadout.perks.includes('precision_engineering') && loadout.plane === 'Stalker') {
              state.player.skillCooldown = Math.max(0, state.player.skillCooldown - 12);
            }
          }
          if (pilotStars >= 1 && loadout.pilot === 'Berto' && loadout.plane === 'Genesis' && b.isCrit && state.skills.bertoGenesisCooldown <= 0) {
            state.skills.blackHoles.push({ x: b.x, y: b.y, timer: 120, radius: 60 });
            state.skills.bertoGenesisCooldown = pilotStars >= 3 ? 36 : 72; // 0.6 or 1.2 seconds internal cooldown
          }

          if (pilotStars >= 1 && loadout.pilot === 'Kira' && loadout.plane === 'Genesis' && b.isCrit && (b.ricochetCount || 0) < (pilotStars >= 3 ? 2 : 1)) {
            let nextEnemy = null;
            let minDistSq = 40000; // 200 * 200
            for (let j = 0; j < state.enemies.length; j++) {
              const e2 = state.enemies[j];
              if (e2 === e) continue;
              const dx = e2.x - e.x;
              const dy = e2.y - e.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < minDistSq) {
                minDistSq = dSq;
                nextEnemy = e2;
              }
            }
            if (nextEnemy) {
              const angle = Math.atan2(nextEnemy.y - e.y, nextEnemy.x - e.x);
              state.bullets.push({
                ...b,
                x: e.x, y: e.y,
                vx: Math.cos(angle) * state.stats.bulletSpeed,
                vy: Math.sin(angle) * state.stats.bulletSpeed,
                isRicochet: true,
                ricochetCount: (b.ricochetCount || 0) + 1,
                ricochetFrom: { x: e.x, y: e.y }
              } as any);
            }
          }
          if (hasExplosiveMunitions) {
            spawnBlast(b.x, b.y, '#ff8800', 80, true);
            spawnExplosion(b.x, b.y, '#ff8800', 10);
            state.enemies.forEach(e2 => {
              const dx = e2.x - b.x;
              const dy = e2.y - b.y;
              if (e2 !== e && dx * dx + dy * dy < 3600) {
                e2.hp -= b.damage * 0.5;
              }
            });
            if (state.boss) {
              const dx = state.boss.x - b.x;
              const dy = state.boss.y - b.y;
              const radius = 60 * state.boss.sizeScale;
              if (dx * dx + dy * dy < radius * radius) {
                applyBossDamage(state.boss, b.damage * 0.5);
              }
              if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
                const dx2 = state.boss.x2 - b.x;
                const dy2 = state.boss.y2 - b.y;
                const radius2 = 60 * (state.boss.sizeScale2 || state.boss.sizeScale);
                if (dx2 * dx2 + dy2 * dy2 < radius2 * radius2) {
                  if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, b.damage * 0.5, true);
                  else applyBossDamage(state.boss, b.damage * 0.5);
                }
              }
            }
          }
          state.hits++;
          if (planeTalent >= 5 && loadout.plane === 'Genesis' && state.hits % 20 === 0) {
            const angle1 = Math.atan2(b.vy, b.vx) - Math.PI / 4;
            const angle2 = Math.atan2(b.vy, b.vx) + Math.PI / 4;
            const speed = state.stats.bulletSpeed;
            state.bullets.push({
              x: b.x, y: b.y, startX: b.x, startY: b.y,
              vx: Math.cos(angle1) * speed, vy: Math.sin(angle1) * speed,
              color: '#00ffff', size: state.stats.bulletSize * 0.5, isEnemy: false,
              maxDistance: state.stats.bulletDistance, damage: b.damage * 0.5,
              planeType: 'Genesis'
            });
            state.bullets.push({
              x: b.x, y: b.y, startX: b.x, startY: b.y,
              vx: Math.cos(angle2) * speed, vy: Math.sin(angle2) * speed,
              color: '#00ffff', size: state.stats.bulletSize * 0.5, isEnemy: false,
              maxDistance: state.stats.bulletDistance, damage: b.damage * 0.5,
              planeType: 'Genesis'
            });
          }
          if (state.skills.heatSeekingHits > 0 && state.hits % state.skills.heatSeekingHits === 0) {
            let dmg = state.stats.damage * 2;
            if (pilotStars >= 1 && loadout.pilot === 'Falcon' && loadout.plane === 'Genesis') dmg *= (pilotStars >= 3 ? 1.5 : 1.25);
            state.bullets.push({
              x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
              vx: 0, vy: -8, color: '#ff4400', size: state.stats.bulletSize * 1.5, isEnemy: false,
              maxDistance: 2000, damage: dmg, homing: true,
              planeType: loadout.plane
            });
          }
          if (pilotStars >= 1 && loadout.pilot === 'Eva' && loadout.plane === 'Interceptor' && state.hits % (pilotStars >= 3 ? 15 : 25) === 0) {
            const dmg = state.stats.damage * (pilotStars >= 3 ? 4 : 3);
            state.bullets.push({ 
              x: state.player.x - 20, y: state.player.y, startX: state.player.x - 20, startY: state.player.y,
              vx: -2, vy: -5, 
              color: '#ffaa00', size: state.stats.bulletSize * 2, isEnemy: false, 
              maxDistance: 2000, damage: dmg, homing: true,
              planeType: 'Interceptor'
            });
            state.bullets.push({ 
              x: state.player.x + 20, y: state.player.y, startX: state.player.x + 20, startY: state.player.y,
              vx: 2, vy: -5, 
              color: '#ffaa00', size: state.stats.bulletSize * 2, isEnemy: false, 
              maxDistance: 2000, damage: dmg, homing: true,
              planeType: 'Interceptor'
            });
            if (pilotStars >= 3) {
              state.bullets.push({ 
                x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
                vx: 0, vy: -6, 
                color: '#ffaa00', size: state.stats.bulletSize * 2, isEnemy: false, 
                maxDistance: 2000, damage: dmg, homing: true,
                planeType: 'Interceptor'
              });
            }
          }
        });
        let hitBoss1 = false;
        let hitBoss2 = false;
        const bossHitDistX = 60 * (state.boss?.sizeScale || 1) + (b.isPlasma ? b.size * 3 : 0);
        const bossHitDistY = 50 * (state.boss?.sizeScale || 1) + (b.isPlasma ? b.size * 3 : 0);
        const bossHitDistX2 = 60 * (state.boss?.sizeScale2 || state.boss?.sizeScale || 1) + (b.isPlasma ? b.size * 3 : 0);
        const bossHitDistY2 = 50 * (state.boss?.sizeScale2 || state.boss?.sizeScale || 1) + (b.isPlasma ? b.size * 3 : 0);
        
        if (state.boss && state.boss.hp > 0 && Math.abs(b.x - state.boss.x) < bossHitDistX && Math.abs(b.y - state.boss.y) < bossHitDistY) {
          hitBoss1 = true;
        } else if (state.boss && state.boss.isTwin && state.boss.hp2 !== undefined && state.boss.hp2 > 0 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && Math.abs(b.x - state.boss.x2) < bossHitDistX2 && Math.abs(b.y - state.boss.y2) < bossHitDistY2) {
          hitBoss2 = true;
        }
        
        let hitBoss = hitBoss1 || hitBoss2;

        if (b.isBoomerang && hitBoss) {
          if (!b.hitEnemies) b.hitEnemies = [];
          if (b.hitEnemies.includes(-1)) { // Use -1 for boss
            hitBoss = false;
            hitBoss1 = false;
            hitBoss2 = false;
          } else {
            b.hasHitEnemy = true;
            b.hitEnemies.push(-1);
            if (b.boomerangTimer !== undefined && b.boomerangTimer < 60) {
              b.boomerangTimer = 60;
            }
          }
        }

        if (hitBoss && state.boss) {
          if (b.isBlackHole) {
            const radius = b.size === 20 ? 300 : (b.size === 10 ? 150 : 60);
            let duration = b.size === 20 ? (loadout.pilot === 'Berto' && pilotStars >= 5 ? 180 : 120) : (b.size === 10 ? 90 : 18);
            if (loadout.perks.includes('event_horizon')) duration += 120;
            state.skills.blackHoles.push({ x: b.x, y: b.y, timer: duration, radius });
            b.y = -9999;
            return;
          }
          
          let finalDmg = b.damage;
          let isBossCrit = b.isCrit;
          let currentCritMult = state.skills.critDamageMult * (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5 ? 1.5 : 1.0);
          let baseDmg = isBossCrit ? finalDmg / currentCritMult : finalDmg;
          
          if (loadout.perks.includes('surgical_precision')) {
            const isUnder30Percent = hitBoss2 && state.boss.hp2 !== undefined && state.boss.maxHp2 !== undefined ? state.boss.hp2 / state.boss.maxHp2 <= 0.3 : state.boss.hp / state.boss.maxHp <= 0.3;
            if (isUnder30Percent) {
              if (isBossCrit) {
                currentCritMult += 0.5;
              } else {
                isBossCrit = true;
              }
            }
          }
          
          if (isBossCrit) {
            const critMult = getBossCritMult(state.boss, hitBoss2);
            const bonusDmg = baseDmg * (currentCritMult - 1);
            finalDmg = baseDmg + (bonusDmg * critMult);
          } else {
            finalDmg = baseDmg;
          }
          
          if (b.planeType === 'Phoenix') {
            const dist = Math.hypot(b.x - state.player.x, b.y - state.player.y);
            const optimalDist = 275;
            const sweetSpotRadius = 100;
            const distFromOptimal = Math.abs(dist - optimalDist);
            const isSweetSpot = distFromOptimal <= sweetSpotRadius;
            let scale = isSweetSpot ? 1.0 : 0.5;
            
            if (loadout.pilot === 'Goldilocks') {
              scale = 1.0; // Distance logic irrelevant
              if (pilotStars >= 3 && isSweetSpot) {
                scale = 1.5; // Extra 50% damage
              }
            }
            
            finalDmg *= scale;
          }
          
          if (loadout.perks.includes('combo_strike') && loadout.pilot === 'Falcon') {
            state.perkState.comboStrikeHitThisFrame = true;
            finalDmg *= (1 + (state.perkState.comboStrikeMeter / 100));
          }
          
          if (loadout.perks.includes('marksman_focus') && loadout.plane === 'Snipe') {
            const dist = Math.hypot(b.x - state.player.x, b.y - state.player.y);
            const maxDist = 600;
            const distPercent = Math.min(1, dist / maxDist);
            const dmgIncrease = 0.01 + (0.24 * distPercent);
            finalDmg *= (1 + dmgIncrease);
          }
          
          if (loadout.plane === 'Beta') {
            const momentumBonus = (1 - state.player.momentum) * 0.45;
            finalDmg *= (1 + momentumBonus);
          }
          
          let damageApplied = false;
          if (hitBoss2 && state.boss.hp2 !== undefined) {
            damageApplied = applyBossDamage(state.boss, finalDmg, true);
          } else {
            damageApplied = applyBossDamage(state.boss, finalDmg);
          }
          
          if (damageApplied) {
            if (planeTalent >= 5 && loadout.plane === 'Beta') {
              state.boss.knockbackTimer = 15;
              state.boss.knockbackDamage = finalDmg * 0.5;
              spawnBlast(state.boss.x, state.boss.y, '#2ecc71', 20, true);
            }

            if (loadout.perks.includes('seismic_impact') && loadout.plane === 'Beta') {
              spawnBlast(state.boss.x, state.boss.y, '#2ecc71', 250, true);
              state.enemies.forEach(e2 => {
                const dx = e2.x - state.boss!.x;
                const dy = e2.y - state.boss!.y;
                if (dx * dx + dy * dy < 62500) e2.hp -= finalDmg * 0.5;
              });
            }
            
            if (state.skills.timeWarpTimer > 0) {
              state.boss.slowTimer = 15 * getBossDebuffMult(state.boss, hitBoss2); // 25% of 1 second
            }
            if (pilotStars >= 1 && loadout.pilot === 'Kira' && loadout.plane === 'Volt' && state.skills.kiraVoltCooldown <= 0) {
              state.boss.slowTimer = Math.max(state.boss.slowTimer || 0, (pilotStars >= 3 ? 12 : 6) * getBossDebuffMult(state.boss, hitBoss2));
              state.skills.kiraVoltCooldown = pilotStars >= 3 ? 0 : 24; // 0 or 0.4 seconds internal cooldown
            }
            if (state.skills.frostBullets && Math.random() < 0.1 && !state.boss.hasBeenFrozen) {
              state.boss.freezeTimer = 60 * getBossDebuffMult(state.boss, hitBoss2); // 1 second
              state.boss.hasBeenFrozen = true;
              state.particles.push({ x: state.boss.x, y: state.boss.y - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#00ffff', size: 12, text: 'FROZEN!' });
              if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
                state.particles.push({ x: state.boss.x2, y: state.boss.y2 - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#00ffff', size: 12, text: 'FROZEN!' });
              }
            }
            
            if (b.isElectric || (hasChainLightning && Math.random() < 0.1)) {
              let chainCount = b.isElectric ? 3 : 2;
              if (loadout.perks.includes('superconductor')) chainCount += 2;
              let currentEnemy: any = state.boss;
              let currentIsTwin2 = hitBoss2;
              let visited = new Set<any>([hitBoss2 ? 'boss2' : state.boss]);
              let currentDamage = b.damage;
              for (let i = 0; i < chainCount; i++) {
                let nextEnemy = null;
                let nextIsTwin2 = false;
                let minDistSq = 22500; // 150 * 150
                
                let curX = currentEnemy === state.boss && currentIsTwin2 ? state.boss.x2! : currentEnemy.x;
                let curY = currentEnemy === state.boss && currentIsTwin2 ? state.boss.y2! : currentEnemy.y;

                for (let j = 0; j < state.enemies.length; j++) {
                  const e2 = state.enemies[j];
                  if (visited.has(e2)) continue;
                  const dx = e2.x - curX;
                  const dy = e2.y - curY;
                  const dSq = dx * dx + dy * dy;
                  if (dSq < minDistSq) {
                    minDistSq = dSq;
                    nextEnemy = e2;
                    nextIsTwin2 = false;
                  }
                }

                if (state.boss && !visited.has(state.boss)) {
                  const dx = state.boss.x - curX;
                  const dy = state.boss.y - curY;
                  if (dx * dx + dy * dy < minDistSq) {
                    minDistSq = dx * dx + dy * dy;
                    nextEnemy = state.boss;
                    nextIsTwin2 = false;
                  }
                }
                
                if (state.boss && state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && !visited.has('boss2' as any)) {
                  const dx = state.boss.x2 - curX;
                  const dy = state.boss.y2 - curY;
                  if (dx * dx + dy * dy < minDistSq) {
                    minDistSq = dx * dx + dy * dy;
                    nextEnemy = state.boss;
                    nextIsTwin2 = true;
                  }
                }

                if (!nextEnemy && planeTalent >= 5 && loadout.plane === 'Volt') {
                  nextEnemy = currentEnemy;
                  nextIsTwin2 = currentIsTwin2;
                }

                if (nextEnemy) {
                  if (loadout.perks.includes('superconductor')) {
                    currentDamage *= 1.1; // 10% increase per jump
                  } else {
                    currentDamage *= 0.7; // 30% decrease per jump
                  }
                  
                  if (nextEnemy === state.boss) {
                    applyBossDamage(state.boss, currentDamage, nextIsTwin2);
                  } else {
                    nextEnemy.hp -= currentDamage;
                  }
                  
                  let targetX = nextEnemy === state.boss && nextIsTwin2 ? state.boss.x2! : nextEnemy.x;
                  let targetY = nextEnemy === state.boss && nextIsTwin2 ? state.boss.y2! : nextEnemy.y;
                  
                  // Draw lightning line (using improved visual)
                  let drawX = curX;
                  let drawY = curY;
                  for (let p = 0; p < 8; p++) {
                    const tx = curX + (targetX - curX) * ((p + 1) / 8);
                    const ty = curY + (targetY - curY) * ((p + 1) / 8);
                    const midX = tx + (Math.random() - 0.5) * 20;
                    const midY = ty + (Math.random() - 0.5) * 20;
                    state.particles.push({
                      x: midX, y: midY,
                      vx: 0, vy: 0, life: 15, maxLife: 15, color: '#00ffff', size: 2,
                      isLightning: true,
                      lx1: drawX, ly1: drawY, lx2: midX, ly2: midY
                    } as any);
                    drawX = midX;
                    drawY = midY;
                  }
                  if (nextEnemy !== currentEnemy || nextIsTwin2 !== currentIsTwin2) {
                    if (nextEnemy === state.boss && nextIsTwin2) {
                      visited.add('boss2' as any);
                    } else {
                      visited.add(nextEnemy);
                    }
                  }
                  currentEnemy = nextEnemy;
                  currentIsTwin2 = nextIsTwin2;
                } else {
                  break;
                }
              }
            }
          }

          if (b.isBoomerang) {
            // Do not destroy
          } else if (b.pierce && b.pierce > 0) {
            b.pierce--;
          } else {
            b.y = -9999;
          }
          spawnExplosion(b.x, b.y, '#ff0000', 5);
          
          if (b.planeType === 'Stalker' && state.boss.hp <= 0 && !b.isChainReaction) {
            let numMissiles = 0;
            if (planeTalent >= 5) numMissiles += 2;
            if (pilotStars >= 1 && b.homing && loadout.pilot === 'Falcon') {
              numMissiles += (pilotStars >= 3 ? 2 : 1);
            }
            for (let i = 0; i < numMissiles; i++) {
              state.bullets.push({
                 x: state.boss.x, y: state.boss.y, startX: state.boss.x, startY: state.boss.y,
                 vx: (Math.random() - 0.5) * 10, vy: -5,
                 color: b.color, size: b.size * 0.7, isEnemy: false,
                 maxDistance: 2000, damage: b.damage * 0.5, homing: true,
                 planeType: loadout.plane,
                 isChainReaction: true,
                 pierce: (pilotStars >= 3 && loadout.pilot === 'Falcon') ? 1 : 0
              });
            }
          }

          if (damageApplied && isBossCrit) {
            state.particles.push({ x: b.x, y: b.y - 10, vx: 0, vy: -1, life: 20, maxLife: 20, color: '#ffff00', size: 12, text: 'CRIT!' });
            if (state.skills.hasBlackHole) {
              state.skills.blackHoles.push({ x: b.x, y: b.y, timer: 120, radius: 60 });
            }
            if (loadout.perks.includes('precision_engineering') && loadout.plane === 'Stalker') {
              state.player.skillCooldown = Math.max(0, state.player.skillCooldown - 12);
            }
          }
          if (damageApplied && pilotStars >= 1 && loadout.pilot === 'Berto' && loadout.plane === 'Genesis' && isBossCrit && state.skills.bertoGenesisCooldown <= 0) {
            state.skills.blackHoles.push({ x: b.x, y: b.y, timer: 120, radius: 60 });
            state.skills.bertoGenesisCooldown = pilotStars >= 3 ? 36 : 72; // 0.6 or 1.2 seconds internal cooldown
          }

          if (damageApplied && pilotStars >= 1 && loadout.pilot === 'Kira' && loadout.plane === 'Genesis' && isBossCrit && (b.ricochetCount || 0) < (pilotStars >= 3 ? 2 : 1)) {
            let nextEnemy = null;
            let minDistSq = 40000; // 200 * 200
            for (let j = 0; j < state.enemies.length; j++) {
              const e2 = state.enemies[j];
              const dx = e2.x - state.boss!.x;
              const dy = e2.y - state.boss!.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < minDistSq) {
                minDistSq = dSq;
                nextEnemy = e2;
              }
            }
            if (nextEnemy) {
              const angle = Math.atan2(nextEnemy.y - state.boss!.y, nextEnemy.x - state.boss!.x);
              state.bullets.push({
                ...b,
                x: state.boss!.x, y: state.boss!.y,
                vx: Math.cos(angle) * state.stats.bulletSpeed,
                vy: Math.sin(angle) * state.stats.bulletSpeed,
                isRicochet: true,
                ricochetCount: (b.ricochetCount || 0) + 1
              } as any);
            }
          }
          if (hasExplosiveMunitions) {
            spawnBlast(b.x, b.y, '#ff8800', 100, true);
            spawnExplosion(b.x, b.y, '#ff8800', 10);
            state.enemies.forEach(e2 => {
              const dx = e2.x - b.x;
              const dy = e2.y - b.y;
              if (dx * dx + dy * dy < 3600) {
                e2.hp -= b.damage * 0.5;
              }
            });
          }
          state.hits++;
          if (planeTalent >= 5 && loadout.plane === 'Genesis' && state.hits % 20 === 0) {
            const angle1 = Math.atan2(b.vy, b.vx) - Math.PI / 4;
            const angle2 = Math.atan2(b.vy, b.vx) + Math.PI / 4;
            const speed = state.stats.bulletSpeed;
            state.bullets.push({
              x: b.x, y: b.y, startX: b.x, startY: b.y,
              vx: Math.cos(angle1) * speed, vy: Math.sin(angle1) * speed,
              color: '#00ffff', size: state.stats.bulletSize * 0.5, isEnemy: false,
              maxDistance: state.stats.bulletDistance, damage: b.damage * 0.5,
              planeType: 'Genesis'
            });
            state.bullets.push({
              x: b.x, y: b.y, startX: b.x, startY: b.y,
              vx: Math.cos(angle2) * speed, vy: Math.sin(angle2) * speed,
              color: '#00ffff', size: state.stats.bulletSize * 0.5, isEnemy: false,
              maxDistance: state.stats.bulletDistance, damage: b.damage * 0.5,
              planeType: 'Genesis'
            });
          }
          if (state.skills.heatSeekingHits > 0 && state.hits % state.skills.heatSeekingHits === 0) {
            let dmg = state.stats.damage * 2;
            if (pilotStars >= 1 && loadout.pilot === 'Falcon' && loadout.plane === 'Genesis') dmg *= (pilotStars >= 3 ? 1.5 : 1.25);
            state.bullets.push({
              x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
              vx: 0, vy: -8, color: '#ff4400', size: state.stats.bulletSize * 1.5, isEnemy: false,
              maxDistance: 2000, damage: dmg, homing: true,
              planeType: loadout.plane
            });
          }
          if (pilotStars >= 1 && loadout.pilot === 'Eva' && loadout.plane === 'Interceptor' && state.hits % (pilotStars >= 3 ? 15 : 25) === 0) {
            const dmg = state.stats.damage * (pilotStars >= 3 ? 4 : 3);
            state.bullets.push({ 
              x: state.player.x - 20, y: state.player.y, startX: state.player.x - 20, startY: state.player.y,
              vx: -2, vy: -5, 
              color: '#ffaa00', size: state.stats.bulletSize * 2, isEnemy: false, 
              maxDistance: 2000, damage: dmg, homing: true,
              planeType: 'Interceptor'
            });
            state.bullets.push({ 
              x: state.player.x + 20, y: state.player.y, startX: state.player.x + 20, startY: state.player.y,
              vx: 2, vy: -5, 
              color: '#ffaa00', size: state.stats.bulletSize * 2, isEnemy: false, 
              maxDistance: 2000, damage: dmg, homing: true,
              planeType: 'Interceptor'
            });
            if (pilotStars >= 3) {
              state.bullets.push({ 
                x: state.player.x, y: state.player.y, startX: state.player.x, startY: state.player.y,
                vx: 0, vy: -6, 
                color: '#ffaa00', size: state.stats.bulletSize * 2, isEnemy: false, 
                maxDistance: 2000, damage: dmg, homing: true,
                planeType: 'Interceptor'
              });
            }
          }
        }
      });

      if (state.boss) {
        if (state.boss.hp <= 0 && !state.boss.dead1) {
          state.boss.dead1 = true;
          spawnExplosion(state.boss.x, state.boss.y, '#ffffff', 100);
          audioManager.playExplosion();
        }
        if (state.boss.isTwin && state.boss.hp2 !== undefined && state.boss.hp2 <= 0 && !state.boss.dead2) {
          state.boss.dead2 = true;
          if (state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
            spawnExplosion(state.boss.x2, state.boss.y2, '#ffffff', 100);
            audioManager.playExplosion();
          }
        }
      }

      if (state.boss && state.boss.hp <= 0 && (!state.boss.isTwin || state.boss.hp2 === undefined || state.boss.hp2 <= 0)) {
        let doubleDrops = false;
        if (loadout.pilot === 'Berto' && pilotStars >= 5) {
          for (const bh of state.skills.blackHoles) {
            const dx = state.boss.x - bh.x;
            const dy = state.boss.y - bh.y;
            if (dx * dx + dy * dy <= bh.radius * bh.radius) {
              doubleDrops = true;
              break;
            }
          }
        }

        if (true) {
          const dropAmount = doubleDrops ? 2 : 1;
          const limit = intelLimitRemaining !== undefined ? intelLimitRemaining : Infinity;
          if (state.intelDropped + dropAmount <= limit) {
            state.intelDropped += dropAmount;
            // Optional: spawn a visual indicator for intel drop
            state.particles.push({
              x: state.boss.x, y: state.boss.y,
              vx: 0, vy: -2,
              life: 120, maxLife: 120,
              color: '#00ffff', size: 16,
              text: doubleDrops ? '+2 INTEL' : '+1 INTEL'
            });
            for(let i=0; i<10; i++) {
              state.particles.push({
                x: state.boss.x + (Math.random()-0.5)*40, y: state.boss.y + (Math.random()-0.5)*40,
                vx: (Math.random()-0.5)*4, vy: (Math.random()-0.5)*4,
                life: 60, maxLife: 60, color: '#00ffff', size: 4
              });
            }
          } else if (state.intelDropped < limit) {
            const remaining = limit - state.intelDropped;
            state.intelDropped += remaining;
            state.particles.push({
              x: state.boss.x, y: state.boss.y,
              vx: 0, vy: -2,
              life: 120, maxLife: 120,
              color: '#00ffff', size: 16,
              text: `+${remaining} INTEL`
            });
            for(let i=0; i<10; i++) {
              state.particles.push({
                x: state.boss.x + (Math.random()-0.5)*40, y: state.boss.y + (Math.random()-0.5)*40,
                vx: (Math.random()-0.5)*4, vy: (Math.random()-0.5)*4,
                life: 60, maxLife: 60, color: '#00ffff', size: 4
              });
            }
          }
        }
        state.score += 10000;
        
        state.enemies.forEach(e => {
          spawnExplosion(e.x, e.y, '#ffaa00', 15);
          spawnOrb(e.x, e.y, e.isPowerup);
          state.score += e.type === 'heavy' ? 500 : (e.type === 'fighter' ? 200 : 100);
        });
        state.enemies = [];

        if (isBossRush && state.bossRushIndex !== undefined) {
          state.bossRushIndex++;
          const maxBosses = isBossRush ? 5 : BOSS_SEQUENCE.length;
          if (state.bossRushIndex < maxBosses) {
            state.previousStatus = 'BOSS_WARNING';
            state.status = 'LEVEL_UP';
            state.skillsToChoose = 2;
            if (loadout.perks.includes('second_opinion')) state.perkState.rerolls++;
            state.levelUpOptions = getSkillOptions(state.level, loadout, 3, undefined, state.perkState, pilotStars);
            state.frame = 0;
            state.boss = undefined;
            state.bullets = state.bullets.filter(b => !b.isEnemy);
          } else {
            audioManager.stopBGM();
            state.status = 'VICTORY';
            state.bossRushTime = (Date.now() - (state.bossRushStartTime || 0)) / 1000;
          }
        } else if (isEndless) {
          state.bossRushIndex++;
          state.previousStatus = 'PLAYING';
          state.status = 'LEVEL_UP';
          state.skillsToChoose = 1;
          if (loadout.perks.includes('second_opinion')) state.perkState.rerolls++;
          state.levelUpOptions = getSkillOptions(state.level, loadout, 3, undefined, state.perkState, pilotStars);
          state.frame = 0;
          state.boss = undefined;
          state.bullets = state.bullets.filter(b => !b.isEnemy);
        } else {
          state.status = 'STAGE_CLEAR';
          state.frame = 0;
          state.boss = undefined;
          state.bullets = state.bullets.filter(b => !b.isEnemy);
          state.skills.shredderDamageDealt = 0;
        }
      }

      let hitDetected = false;
      const hitbox = 10 * state.stats.hitboxScale;
      
      for (let i = 0; i < state.bullets.length; i++) {
        const b = state.bullets[i];
        if (!b.isEnemy) continue;
        if (Math.abs(b.x - state.player.x) < hitbox && Math.abs(b.y - state.player.y) < hitbox) {
          hitDetected = true;
          break;
        }
      }
      if (!hitDetected) {
        for (let i = 0; i < state.enemies.length; i++) {
          const e = state.enemies[i];
          const hitDist = (e.type === 'heavy' ? 30 : 20) * state.stats.hitboxScale;
          if (Math.abs(e.x - state.player.x) < hitDist && Math.abs(e.y - state.player.y) < hitDist) {
            hitDetected = true;
            break;
          }
        }
      }
      if (state.boss && state.boss.hp > 0 && Math.abs(state.boss.x - state.player.x) < 60 * state.stats.hitboxScale && Math.abs(state.boss.y - state.player.y) < 50 * state.stats.hitboxScale) hitDetected = true;
      if (state.boss && state.boss.isTwin && state.boss.hp2 !== undefined && state.boss.hp2 > 0 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && Math.abs(state.boss.x2 - state.player.x) < 60 * state.stats.hitboxScale && Math.abs(state.boss.y2 - state.player.y) < 50 * state.stats.hitboxScale) hitDetected = true;
      
      if ((loadout.perks.includes('daredevils_thrill') || (loadout.pilot === 'Viper' && loadout.plane === 'Genesis')) && state.player.invuln <= 0 && state.perkState.daredevilCooldown <= 0) {
        let nearMiss = false;
        for (let i = 0; i < state.bullets.length; i++) {
          const b = state.bullets[i];
          if (!b.isEnemy) continue;
          const dx = b.x - state.player.x;
          const dy = b.y - state.player.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > hitbox * hitbox && distSq < 2025) { // 45 * 45 = 2025
            nearMiss = true;
            break;
          }
        }
        if (nearMiss) {
          if (loadout.perks.includes('daredevils_thrill') && state.perkState.daredevilTimer <= 0) {
            state.perkState.daredevilTimer = 30;
            state.particles.push({ x: state.player.x, y: state.player.y - 30, vx: 0, vy: -2, life: 30, maxLife: 30, color: '#ff8800', size: 14, text: 'DAREDEVIL!' });
          }
          if (loadout.pilot === 'Viper' && loadout.plane === 'Genesis' && state.player.skillActive <= 0) {
            if (!state.skills.viperGenesisBonus) state.skills.viperGenesisBonus = 0;
            if (state.skills.viperGenesisBonus < 30) {
              state.skills.viperGenesisBonus = Math.min(30, state.skills.viperGenesisBonus + 6); // +0.1s up to max 0.5s
              state.particles.push({ x: state.player.x, y: state.player.y - 45, vx: 0, vy: -1, life: 30, maxLife: 30, color: '#00ffff', size: 12, text: `NEAR MISS! +0.1s` });
            }
          }
        }
      }

      if (loadout.pilot === 'Viper' && state.player.skillActive > 0) {
        let hit = false;
        for (let i = 0; i < state.bullets.length; i++) {
          const b = state.bullets[i];
          if (!b.isEnemy) continue;
          if (Math.abs(b.x - state.player.x) < hitbox && Math.abs(b.y - state.player.y) < hitbox) {
            hit = true;
            b.y = -9999;
            break;
          }
        }
        if (!hit) {
          for (let i = 0; i < state.enemies.length; i++) {
            const e = state.enemies[i];
            const hitDist = (e.type === 'heavy' ? 30 : 20) * state.stats.hitboxScale;
            if (Math.abs(e.x - state.player.x) < hitDist && Math.abs(e.y - state.player.y) < hitDist) {
              hit = true;
              break;
            }
          }
        }
        if (state.boss && state.boss.hp > 0 && Math.abs(state.boss.x - state.player.x) < 60 * state.stats.hitboxScale && Math.abs(state.boss.y - state.player.y) < 50 * state.stats.hitboxScale) hit = true;
        if (state.boss && state.boss.isTwin && state.boss.hp2 !== undefined && state.boss.hp2 > 0 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && Math.abs(state.boss.x2 - state.player.x) < 60 * state.stats.hitboxScale && Math.abs(state.boss.y2 - state.player.y) < 50 * state.stats.hitboxScale) hit = true;

        if (hit && state.skills.viperPerfectFlipTimer && state.skills.viperPerfectFlipTimer > 0) {
          audioManager.playPowerup();
          spawnBlast(state.player.x, state.player.y, '#00ff00', 150, true);
          state.particles.push({ x: state.player.x, y: state.player.y - 40, vx: 0, vy: -1, life: 45, maxLife: 45, color: '#00ff00', size: 24, text: 'PERFECT FLIP!' });
          
          if (pilotStars >= 5) {
            state.player.skillCooldown = 0;
          }
          
          if (pilotStars >= 3 && loadout.plane === 'Genesis') {
            state.skills.genesisSpin = true;
            state.skills.genesisSpinTimer = 60;
          }
          if (loadout.plane === 'Snipe') {
            state.skills.snipeNextCrit = true;
            if (pilotStars >= 3) {
              state.skills.snipeNextCritPierce = 3;
            }
          }
          state.skills.viperPerfectFlipTimer = 0;
        }
      }

      if (state.player.invuln <= 0 && state.powerups.shieldTimer <= 0 && !(loadout.pilot === 'Viper' && state.player.skillActive > 0)) {
        let hit = false;
        
        for (let i = 0; i < state.bullets.length; i++) {
          const b = state.bullets[i];
          if (!b.isEnemy) continue;
          if (Math.abs(b.x - state.player.x) < hitbox && Math.abs(b.y - state.player.y) < hitbox) {
            hit = true;
            b.y = -9999;
            break;
          }
        }
        if (!hit) {
          for (let i = 0; i < state.enemies.length; i++) {
            const e = state.enemies[i];
            const hitDist = (e.type === 'heavy' ? 30 : 20) * state.stats.hitboxScale;
            if (Math.abs(e.x - state.player.x) < hitDist && Math.abs(e.y - state.player.y) < hitDist) {
              hit = true;
              break;
            }
          }
        }
        if (state.boss && state.boss.hp > 0 && Math.abs(state.boss.x - state.player.x) < 60 * state.stats.hitboxScale && Math.abs(state.boss.y - state.player.y) < 50 * state.stats.hitboxScale) hit = true;
        if (state.boss && state.boss.isTwin && state.boss.hp2 !== undefined && state.boss.hp2 > 0 && state.boss.x2 !== undefined && state.boss.y2 !== undefined && Math.abs(state.boss.x2 - state.player.x) < 60 * state.stats.hitboxScale && Math.abs(state.boss.y2 - state.player.y) < 50 * state.stats.hitboxScale) hit = true;

        if (hit) {
          if (loadout.perks.includes('daredevils_thrill')) {
            state.perkState.daredevilCooldown = 90;
            state.perkState.daredevilTimer = 0;
          }
          if (pilotStars >= 1 && loadout.pilot === 'Berto' && loadout.plane === 'Beta') {
            state.skills.bertoNextAttackImplosion = (state.skills.bertoNextAttackImplosion || 0) + (pilotStars >= 3 ? 3 : 1);
          }

          if (state.skills.betaShieldActive) {
            state.skills.betaShieldActive = false;
            state.skills.betaShieldCooldown = pilotStars >= 3 ? 480 : 900; // 8s or 15s
            state.player.invuln = 30;
            spawnExplosion(state.player.x, state.player.y, '#00ffff', 10);
            
            // Explosion damage
            const radius = loadout.perks.includes('seismic_impact') ? 300 : 150;
            spawnBlast(state.player.x, state.player.y, '#00ffff', radius, true);
            state.enemies.forEach(e => {
              const dx = e.x - state.player.x;
              const dy = e.y - state.player.y;
              if (dx * dx + dy * dy < radius * radius) {
                e.hp -= state.stats.damage * 5;
                if (loadout.perks.includes('seismic_impact')) {
                  e.freezeTimer = 120; // 2 seconds stun
                }
              }
            });
            if (state.boss) {
              const dx = state.boss.x - state.player.x;
              const dy = state.boss.y - state.player.y;
              if (dx * dx + dy * dy < radius * radius) {
                applyBossDamage(state.boss, state.stats.damage * 5);
                if (loadout.perks.includes('seismic_impact')) {
                  state.boss.freezeTimer = 120 * getBossDebuffMult(state.boss);
                }
              }
              if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
                const dx2 = state.boss.x2 - state.player.x;
                const dy2 = state.boss.y2 - state.player.y;
                if (dx2 * dx2 + dy2 * dy2 < radius * radius) {
                  if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, state.stats.damage * 5, true);
                  else applyBossDamage(state.boss, state.stats.damage * 5);
                  if (loadout.perks.includes('seismic_impact')) {
                    state.boss.freezeTimer = 120 * getBossDebuffMult(state.boss, true);
                  }
                }
              }
            }
            return;
          }

          if (state.skills.divineIntervention && Math.random() < 0.3) {
            state.particles.push({
              x: state.player.x, y: state.player.y - 20,
              vx: 0, vy: -2, life: 30, maxLife: 30, color: '#ffff00', size: 12, text: 'DIVINE!'
            });
            state.player.invuln = 30;
            return;
          }

          if (state.skills.deflectorShield.active && state.skills.deflectorShield.hitsLeft > 0) {
            state.skills.deflectorShield.hitsLeft--;
            state.player.invuln = 30;
            spawnExplosion(state.player.x, state.player.y, '#0088ff', 10);
            state.bullets.filter(b => b.isEnemy).forEach(b => {
              if (Math.abs(b.x - state.player.x) < 100 && Math.abs(b.y - state.player.y) < 100) {
                b.isEnemy = false;
                b.vy = -b.vy;
                b.vx = -b.vx;
                b.color = '#0088ff';
              }
            });
          } else if (Math.random() < state.stats.evasion) {
            state.particles.push({
              x: state.player.x, y: state.player.y - 20,
              vx: 0, vy: -2, life: 30, maxLife: 30, color: '#00ff00', size: 12, text: 'DODGE!'
            });
            state.player.invuln = 30;
            
            if (loadout.pilot === 'Viper' && loadout.plane === 'Interceptor') {
              const cdReduction = pilotStars >= 3 ? 0.75 : 0.25;
              state.player.skillCooldown = Math.max(0, state.player.skillCooldown - (getSkillCooldown('Viper', loadout.perks, pilotStars) * cdReduction));
            }

            if (planeTalent >= 5 && loadout.plane === 'Interceptor') {
              state.bullets = state.bullets.filter(b => {
                if (b.isEnemy) {
                  const dx = b.x - state.player.x;
                  const dy = b.y - state.player.y;
                  return dx * dx + dy * dy > 10000; // 100 radius
                }
                return true;
              });
              state.enemies.forEach(e => {
                const dx = e.x - state.player.x;
                const dy = e.y - state.player.y;
                if (dx * dx + dy * dy <= 10000) {
                  e.hp -= state.stats.damage * 2;
                }
              });
              if (state.boss) {
                const dx = state.boss.x - state.player.x;
                const dy = state.boss.y - state.player.y;
                if (dx * dx + dy * dy <= 10000) {
                  applyBossDamage(state.boss, state.stats.damage * 2);
                }
                if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
                  const dx2 = state.boss.x2 - state.player.x;
                  const dy2 = state.boss.y2 - state.player.y;
                  if (dx2 * dx2 + dy2 * dy2 <= 10000) {
                    if (state.boss.hp2 !== undefined) applyBossDamage(state.boss, state.stats.damage * 2, true);
                    else applyBossDamage(state.boss, state.stats.damage * 2);
                  }
                }
              }
              state.particles.push({
                x: state.player.x, y: state.player.y,
                vx: 0, vy: 0, life: 15, maxLife: 15, color: '#ff4444', size: 100, text: ''
              } as any);
              (state.particles[state.particles.length - 1] as any).isShockwave = true;
            }
          } else {
            audioManager.playHit();
            if (state.skills.armor > 0) {
              state.skills.armor--;
              state.player.invuln = state.skills.divineShield ? 120 : 60;
              spawnExplosion(state.player.x, state.player.y, '#aaaaaa', 20);
            } else {
              if (state.skills.phoenixHearts > 0) {
                state.skills.phoenixHearts--;
                spawnExplosion(state.player.x, state.player.y, '#ff8800', 30);
                state.player.invuln = 180;
                state.previousStatus = state.status;
                state.status = 'LEVEL_UP';
                state.levelUpSource = 'PHOENIX';
                state.bullets = state.bullets.filter(b => !b.isEnemy);
                state.skillsToChoose = 1;
                if (loadout.perks.includes('second_opinion')) state.perkState.rerolls++;
                state.levelUpOptions = getSkillOptions(state.level, loadout, 1, undefined, state.perkState, pilotStars);
              } else {
                spawnExplosion(state.player.x, state.player.y, '#00ffff', 30);
                state.lives -= 1;
                
                if (loadout.plane === 'Beta') {
                  state.skills.betaSpeedBoost = (state.skills.betaSpeedBoost || 0) + 0.1;
                }
                
                if (pilotStars >= 3 && loadout.pilot === 'Berto' && loadout.plane === 'Beta') {
                  state.skills.bertoNextAttackImplosion = (state.skills.bertoNextAttackImplosion || 0) + 5;
                }

                if (loadout.perks.includes('last_stand') && state.lives === 1 && !state.perkState.lastStandActive) {
                  state.perkState.lastStandActive = true;
                  state.stats.multishot += 2;
                  state.particles.push({ x: state.player.x, y: state.player.y - 45, vx: 0, vy: -2, life: 60, maxLife: 60, color: '#ff0000', size: 16, text: 'LAST STAND!' });
                }

                if (loadout.perks.includes('untouchable_arsenal')) {
                  if (state.perkState.untouchableStacks > 0) {
                    state.stats.multishot -= 1;
                    state.perkState.untouchableStacks -= 1;
                  }
                  state.perkState.untouchableTimer = 0;
                }
                if (loadout.perks.includes('momentum_saws')) {
                  state.perkState.sawKills = 0;
                }
                if (loadout.perks.includes('adrenaline_junkie')) {
                  state.orbs.push({ x: state.player.x, y: state.player.y, type: 'PWR_TIME_STOP', vy: 2 });
                }
              }
              
              if (hasBloodThirst) {
                state.skills.bloodThirstTimer = 600; // 10 seconds at 60fps
              }

              if (state.skills.unstableCore) {
                spawnBlast(state.player.x, state.player.y, '#ff4400', 300);
                state.enemies.forEach(e => {
                  const dx = e.x - state.player.x;
                  const dy = e.y - state.player.y;
                  if (dx * dx + dy * dy < 90000) e.hp -= 50;
                });
              }
              
              // Reset powerups
              state.stats.multishot -= state.powerups.multishot;
              state.stats.damage -= state.powerups.damage;
              state.stats.fireRate /= state.powerups.fireRateMult;
              state.stats.moveSpeed -= state.powerups.moveSpeed;
              state.powerups = { multishot: 0, multishotTimer: 0, allies: 0, damage: 0, damageTimer: 0, fireRateMult: 1, fireRateTimer: 0, moveSpeed: 0, moveSpeedTimer: 0, crit: 0, critTimer: 0, magnetTimer: 0, freezeTimer: 0, shieldTimer: 0 };
              state.powerupAllies = [];

              if (state.lives <= 0) {
                if (loadout.plane === 'Phoenix' && !state.skills.phoenixRevived) {
                  state.skills.phoenixRevived = true;
                  if (state.perkState.lastStandActive) {
                    state.perkState.lastStandActive = false;
                    state.stats.multishot -= 2;
                  }
                  state.lives = loadout.perks.includes('everlasting_ember') ? state.stats.maxHealth : Math.ceil(state.stats.maxHealth / 2);
                  state.player.invuln = loadout.perks.includes('everlasting_ember') ? 300 : 120; // 5s or 2s
                  spawnExplosion(state.player.x, state.player.y, '#ff4400', 50);
                  state.player.x = 300;
                  state.player.y = 700;
                } else {
                  audioManager.stopBGM();
                  state.status = 'GAMEOVER';
                }
              } else {
                if (state.status !== 'LEVEL_UP') {
                  state.player.invuln = state.skills.divineShield ? 240 : 120;
                }
                state.player.x = 300;
                state.player.y = 700;
              }
            }
          }
        }
      }

      if (isSandbox && state.status === 'PLAYING') {
        if (state.sandboxMode === 'BOSS' && state.boss) {
          let frameDamage = 0;
          if (state.boss.hp < 999999999) {
            frameDamage += 999999999 - state.boss.hp;
            state.boss.hp = 999999999;
          }
          state.sandboxTotalDamage += frameDamage;
          state.sandboxDamageHistory.push({ frame: state.frame, damage: frameDamage });
          if (state.sandboxDamageHistory.length > 60) {
            state.sandboxDamageHistory.shift();
          }
          state.sandboxDps = state.sandboxDamageHistory.reduce((sum, entry) => sum + entry.damage, 0);
        }
      }
    };

    const draw = () => {
      // Background Rendering Based on Mode/Stage
      if (isEndless) {
        // Endless Mode: Main Menu Background
        const bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
        bgGradient.addColorStop(0, '#05020a');
        bgGradient.addColorStop(1, '#11051f');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Synthwave Grid
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 0, 255, 0.15)';
        ctx.lineWidth = 1;
        const horizonY = 500;
        for (let i = -20; i <= 20; i++) {
          ctx.beginPath();
          ctx.moveTo(300 + i * 30, horizonY);
          ctx.lineTo(300 + i * 150, 800);
          ctx.stroke();
        }
        const speed = 2;
        const offset = (state.frame * speed) % 40;
        for (let i = 0; i < 15; i++) {
          const y = horizonY + Math.pow(i, 1.8) * 2 + (offset * Math.pow(i/15, 2));
          if (y > horizonY && y < 800) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(600, y);
            ctx.stroke();
          }
        }
        const horizonGlow = ctx.createLinearGradient(0, horizonY - 50, 0, horizonY + 50);
        horizonGlow.addColorStop(0, 'rgba(255, 0, 255, 0)');
        horizonGlow.addColorStop(0.5, 'rgba(255, 0, 255, 0.2)');
        horizonGlow.addColorStop(1, 'rgba(255, 0, 255, 0)');
        ctx.fillStyle = horizonGlow;
        ctx.fillRect(0, horizonY - 50, 600, 100);
        ctx.restore();

        // Nebulas
        ctx.globalCompositeOperation = 'screen';
        state.nebulas.forEach(n => {
          const gradient = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
          gradient.addColorStop(0, `rgba(${n.r}, ${n.g}, ${n.b}, 0.15)`);
          gradient.addColorStop(1, `rgba(${n.r}, ${n.g}, ${n.b}, 0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalCompositeOperation = 'source-over';

        // Stars
        state.stars.forEach(star => {
          ctx.fillStyle = star.color;
          ctx.globalAlpha = 0.3 + Math.sin(state.frame * 0.05 + star.x) * 0.3 + 0.4;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        // Planet
        const planetY = (state.frame * 0.1) % 1600 - 400;
        if (planetY > -400 && planetY < 1200) {
          const pGrad = ctx.createRadialGradient(450 - 50, planetY - 50, 0, 450, planetY, 200);
          pGrad.addColorStop(0, '#3a2550');
          pGrad.addColorStop(0.5, '#1a0d26');
          pGrad.addColorStop(1, '#05020a');
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.arc(450, planetY, 200, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.save();
          ctx.translate(450, planetY);
          ctx.rotate(Math.PI / 6);
          ctx.scale(1, 0.3);
          ctx.beginPath();
          ctx.arc(0, 0, 280, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(180, 120, 255, 0.15)';
          ctx.lineWidth = 25;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 320, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(100, 200, 250, 0.08)';
          ctx.lineWidth = 12;
          ctx.stroke();
          ctx.restore();
        }

        // Asteroids
        ctx.fillStyle = '#1a1515';
        ctx.strokeStyle = '#2a2020';
        ctx.lineWidth = 2;
        state.asteroids.forEach(a => {
          ctx.save();
          ctx.translate(a.x, a.y);
          ctx.rotate(a.rot);
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const r = a.size * a.points[i];
            if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
            else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      } else if (stage === 2) {
        // World 2 / Gauntlet 2: Deep Space
        const bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
        bgGradient.addColorStop(0, '#020205');
        bgGradient.addColorStop(1, '#080511');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Nebulas
        ctx.globalCompositeOperation = 'screen';
        state.nebulas.forEach(n => {
          const gradient = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
          gradient.addColorStop(0, `rgba(${n.r}, ${n.g}, ${n.b}, 0.1)`);
          gradient.addColorStop(1, `rgba(${n.r}, ${n.g}, ${n.b}, 0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalCompositeOperation = 'source-over';

        // Stars
        state.stars.forEach(star => {
          ctx.fillStyle = star.color;
          ctx.globalAlpha = 0.3 + Math.sin(state.frame * 0.05 + star.x) * 0.3 + 0.4;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      } else if (stage === 3) {
        // World 3 / Gauntlet 3: The Core
        const bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
        bgGradient.addColorStop(0, '#1a0505');
        bgGradient.addColorStop(1, '#2a0a00');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Lava/Heat haze effect using nebulas
        ctx.globalCompositeOperation = 'screen';
        state.nebulas.forEach(n => {
          const gradient = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
          gradient.addColorStop(0, `rgba(255, ${n.g}, 0, 0.15)`);
          gradient.addColorStop(1, `rgba(255, 0, 0, 0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalCompositeOperation = 'source-over';

        // Embers (using stars)
        state.stars.forEach(star => {
          ctx.fillStyle = '#ffaa00';
          ctx.globalAlpha = 0.5 + Math.sin(state.frame * 0.1 + star.x) * 0.5;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size * 1.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      } else {
        // World 1 / Gauntlet 1 / Default
        ctx.fillStyle = '#1a0b2e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        state.clouds.forEach(c => {
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = c.opacity;
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.size, 0, Math.PI * 2);
          ctx.arc(c.x + c.size * 0.5, c.y - c.size * 0.2, c.size * 0.8, 0, Math.PI * 2);
          ctx.arc(c.x - c.size * 0.5, c.y - c.size * 0.1, c.size * 0.7, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      ctx.save();
      if (state.screenShake > 0) {
        const dx = (Math.random() - 0.5) * state.screenShake;
        const dy = (Math.random() - 0.5) * state.screenShake;
        ctx.translate(dx, dy);
        state.screenShake *= 0.9;
        if (state.screenShake < 0.5) state.screenShake = 0;
      }

      // Draw Scorched Trails (Napalm) underneath everything else
      if (state.skills.scorchedTrails.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        state.skills.scorchedTrails.forEach(trail => {
          const alpha = Math.min(1, trail.timer / 30);
          if (trail.isBurnZone && trail.y !== undefined) {
            const r = trail.radius || 80;
            const grad = ctx.createRadialGradient(trail.x, trail.y, 0, trail.x, trail.y, r);
            grad.addColorStop(0, `rgba(255, 200, 0, ${alpha * 0.4})`);
            grad.addColorStop(0.5, `rgba(255, 50, 0, ${alpha * 0.2})`);
            grad.addColorStop(1, `rgba(255, 0, 0, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(trail.x, trail.y, r, 0, Math.PI * 2);
            ctx.fill();
            
            // Add a darker inner core for the crater look
            ctx.fillStyle = `rgba(50, 0, 0, ${alpha * 0.5})`;
            ctx.beginPath();
            ctx.arc(trail.x, trail.y, r * 0.3, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.save();
            ctx.translate(trail.x, trail.y !== undefined ? trail.y : 800);
            ctx.rotate(trail.angle || 0);
            ctx.fillStyle = `rgba(255, 100, 0, ${alpha * 0.02})`;
            ctx.fillRect(-60, -800, 120, 800); // Draw from top to the plane's Y
            ctx.restore();
          }
        });
        ctx.restore();
      }

      // Draw Blasts
      state.blasts.forEach(b => {
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = b.opacity;
        ctx.lineWidth = b.color === '#ffffff' ? 2 : 6;
        
        // Outer ring
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Inner fill for a "shockwave" look
        if (b.color !== '#ffffff') {
          ctx.fillStyle = b.color;
          ctx.globalAlpha = b.opacity * 0.2;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Inner glow
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = b.opacity * 0.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      ctx.globalAlpha = 1;

      // Draw Touch Ripples
      state.touchRipples.forEach(r => {
        ctx.save();
        const progress = 1 - r.life / r.maxLife;
        const radius = 5 + progress * 35; // Expands from 5 to 40
        
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2 * (r.life / r.maxLife);
        ctx.globalAlpha = r.life / r.maxLife;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Inner dot
        ctx.fillStyle = r.color;
        ctx.globalAlpha = (r.life / r.maxLife) * 0.8;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      state.particles.forEach(p => {
        if ((p as any).isShockwave) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 4;
          ctx.globalAlpha = p.life / p.maxLife;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - p.life / p.maxLife), 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
          return;
        }
        if ((p as any).isLightning) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo((p as any).lx1, (p as any).ly1);
          ctx.lineTo((p as any).lx2, (p as any).ly2);
          ctx.stroke();
          
          // Simpler glow effect instead of shadowBlur
          ctx.globalAlpha = 0.3;
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.globalAlpha = 1;
          return;
        }
        if (p.text) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life / p.maxLife;
          ctx.font = `bold ${p.size || 16}px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(p.text, p.x, p.y);
        } else if (p.isFire) {
          let alpha = p.life / p.maxLife;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha * 0.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life / p.maxLife;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      });
      ctx.globalAlpha = 1;

      const drawBullet = (b: any) => {
        if (b.isPlasma) {
          // Plasma Wave: Large energy pulses
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, b.size * 4, b.size * 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Outer glow (simulated)
          ctx.globalAlpha = 0.3;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, b.size * 5, b.size * 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          
          // Inner core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, b.size * 2, b.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.isBlackHole && !b.isEnemy) {
          // Black Hole Bullet: Dark swirling energy
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(state.frame * 0.2);
          
          // Outer glow (simulated)
          ctx.fillStyle = '#ff00ff';
          ctx.globalAlpha = 0.3;
          ctx.beginPath();
          ctx.arc(0, 0, b.size * 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(0, 0, b.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Swirl effect
          ctx.strokeStyle = '#ff00ff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, b.size * 0.8, 0, Math.PI);
          ctx.stroke();
          
          ctx.restore();
        } else if (b.isEnemy) {
          if (b.isLaser) {
            // Draw enemy laser
            ctx.save();
            ctx.strokeStyle = b.color;
            ctx.lineWidth = b.size;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            // Calculate tail based on velocity
            const tailLength = b.size * 3;
            const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
            const nx = speed > 0 ? b.vx / speed : 0;
            const ny = speed > 0 ? b.vy / speed : 1;
            ctx.lineTo(b.x - nx * tailLength, b.y - ny * tailLength);
            ctx.stroke();
            
            ctx.globalAlpha = 0.5;
            ctx.lineWidth = b.size + 4;
            ctx.strokeStyle = '#ff0000';
            ctx.stroke();
            ctx.restore();
          } else if (b.isMissile) {
            // Enemy Tracking missiles
            ctx.save();
            ctx.translate(b.x, b.y);
            const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2;
            ctx.rotate(angle);
            
            // Missile body
            ctx.fillStyle = b.color;
            ctx.fillRect(-b.size * 0.5, -b.size, b.size, b.size * 2);
            
            // Missile tip
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-b.size * 0.5, -b.size);
            ctx.lineTo(b.size * 0.5, -b.size);
            ctx.lineTo(0, -b.size * 1.5);
            ctx.fill();
            
            // Fins
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.moveTo(-b.size * 0.5, b.size);
            ctx.lineTo(-b.size * 1.5, b.size * 1.5);
            ctx.lineTo(-b.size * 0.5, b.size * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(b.size * 0.5, b.size);
            ctx.lineTo(b.size * 1.5, b.size * 1.5);
            ctx.lineTo(b.size * 0.5, b.size * 2);
            ctx.fill();
            
            // Engine glow
            ctx.fillStyle = '#ffaa00';
            ctx.beginPath();
            ctx.arc(0, b.size * 2, b.size * 0.8, 0, Math.PI);
            ctx.fill();
            
            ctx.restore();
          } else if (b.isFire) {
            // Enemy Fireball
            const opacity = b.opacity !== undefined ? Math.max(0, b.opacity) : 1;
            
            ctx.save();
            ctx.globalAlpha = opacity * 0.7; // Cap max brightness
            
            const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.size * 1.5);
            gradient.addColorStop(0, '#ffffff'); // Core
            gradient.addColorStop(0.3, '#ffff00'); // Yellow
            gradient.addColorStop(0.6, b.color); // Base color
            gradient.addColorStop(1, 'rgba(255, 68, 0, 0)'); // Fading
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * 1.5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
          } else {
            // Enemy bullets: High visibility with white core, red outline, and black border
            ctx.fillStyle = '#ffffff'; // White core
            ctx.fillRect(b.x - b.size/2, b.y - b.size/2, b.size, b.size);
            
            ctx.strokeStyle = b.color === '#ffffff' ? '#ff0000' : b.color; // Usually red/magenta
            ctx.lineWidth = 3;
            ctx.strokeRect(b.x - b.size/2 - 1.5, b.y - b.size/2 - 1.5, b.size + 3, b.size + 3);
            
            // Black outer border for contrast against bright backgrounds
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.strokeRect(b.x - b.size/2 - 3, b.y - b.size/2 - 3, b.size + 6, b.size + 6);
            
            // Red glow (simulated)
            ctx.globalAlpha = 0.5;
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = 4;
            ctx.strokeRect(b.x - b.size/2 - 4, b.y - b.size/2 - 4, b.size + 8, b.size + 8);
            ctx.globalAlpha = 1;
          }
        } else {
          if (b.isRicochet && b.ricochetFrom) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(b.ricochetFrom.x, b.ricochetFrom.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            ctx.restore();
          }

          // Player bullets based on theme
          if (planeTalent >= 4 && !b.isLaser) {
            ctx.save();
            ctx.globalAlpha = 0.4;
            ctx.fillStyle = b.color || '#fff';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          if (b.isOverchargePlasma) {
            // Eva 5-star Overcharge Plasma: Bright cyan energy balls
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.translate(b.x, b.y);
            
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, b.size * 2.5);
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(0.3, '#e0ffff');
            gradient.addColorStop(0.7, '#00ffff');
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, b.size * 2.5, 0, Math.PI * 2);
            ctx.fill();
            
            // Inner bright core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, b.size * 0.8, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
          } else if (b.planeType === 'Hive') {
            // Hive: Triangular projectile
            ctx.fillStyle = b.color;
            ctx.beginPath();
            const angle = Math.atan2(b.vy, b.vx);
            const size = b.size * 1.5;
            ctx.moveTo(b.x + Math.cos(angle) * size, b.y + Math.sin(angle) * size);
            ctx.lineTo(b.x + Math.cos(angle + Math.PI * 0.8) * size, b.y + Math.sin(angle + Math.PI * 0.8) * size);
            ctx.lineTo(b.x + Math.cos(angle - Math.PI * 0.8) * size, b.y + Math.sin(angle - Math.PI * 0.8) * size);
            ctx.closePath();
            ctx.fill();
            
            ctx.strokeStyle = b.isCrit ? '#ffff00' : '#ffffff';
            ctx.lineWidth = b.isCrit ? 2 : 1;
            ctx.stroke();
          } else if (b.planeType === 'Genesis') {
            // Genesis: Glowing energy pulses
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * 1.2, 0, Math.PI * 2);
            ctx.fill();
            
            // Pulse effect
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Inner core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (b.planeType === 'Interceptor') {
            // Interceptor: Sharp needles with trails
            const length = b.size * 5;
            const angle = Math.atan2(b.vy, b.vx);
            
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(angle);
            
            // Needle body
            const gradient = ctx.createLinearGradient(-length/2, 0, length/2, 0);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
            gradient.addColorStop(0.5, b.color);
            gradient.addColorStop(1, '#ffffff');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(-length/2, -b.size/4, length, b.size/2);
            
            // Sharp tip glow
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(length/2 - 2, -b.size/2, 4, b.size);
            
            ctx.restore();
          } else if (b.planeType === 'Beta') {
            if (planeTalent >= 5) {
              ctx.save();
              ctx.translate(b.x, b.y);
              ctx.rotate(state.frame * 0.2);
              ctx.fillStyle = b.color;
              ctx.shadowColor = b.color;
              ctx.shadowBlur = 10;
              ctx.fillRect(-b.size, -b.size, b.size * 2, b.size * 2);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(-b.size * 0.5, -b.size * 0.5, b.size, b.size);
              ctx.restore();
            } else {
              // Beta: Tank shells (Heavy slugs with pointed tips)
              ctx.save();
              ctx.translate(b.x, b.y);
              const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2;
              ctx.rotate(angle);
              
              // Shell body
              ctx.fillStyle = b.isCrit ? '#8a6a00' : '#4a4a4a'; // Dark gold if crit, else dark metallic
              ctx.beginPath();
              ctx.moveTo(-b.size * 0.8, b.size * 1.2);
              ctx.lineTo(b.size * 0.8, b.size * 1.2);
              ctx.lineTo(b.size * 0.8, -b.size * 0.5);
              ctx.lineTo(0, -b.size * 1.5); // Pointed tip
              ctx.lineTo(-b.size * 0.8, -b.size * 0.5);
              ctx.closePath();
              ctx.fill();
              
              if (b.isCrit) {
                ctx.globalAlpha = 0.5;
                ctx.strokeStyle = '#ffff00';
                ctx.lineWidth = b.size * 2;
                ctx.stroke();
                ctx.globalAlpha = 1;
              }
              
              // Band
              ctx.fillStyle = b.isCrit ? '#ffff00' : '#2ecc71';
              ctx.fillRect(-b.size * 0.8, b.size * 0.2, b.size * 1.6, b.size * 0.4);
              
              // Highlight
              ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
              ctx.fillRect(-b.size * 0.4, -b.size * 0.4, b.size * 0.8, b.size * 1.2);
              
              ctx.restore();
            }
          } else if (b.planeType === 'Volt') {
            // Volt: Electricity bolts (Jagged lines)
            ctx.save();
            ctx.strokeStyle = b.isCrit ? '#ffff00' : '#00ffff';
            ctx.lineWidth = b.isCrit ? 4 : 2;
            
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            // Jagged line effect
            for (let j = 0; j < 3; j++) {
              ctx.lineTo(b.x + (Math.random() - 0.5) * (b.isCrit ? 25 : 15), b.y - (j + 1) * (b.isCrit ? 15 : 10));
            }
            ctx.stroke();
            
            // Core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.isCrit ? b.size * 0.8 : b.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
          } else if (b.isMeteor) {
            // Meteor: Massive fireball with trail
            ctx.save();
            ctx.globalAlpha = 0.7; // Make slightly transparent so it doesn't hide everything
            
            // Outer glow
            const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.size);
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(0.2, '#ffff00');
            gradient.addColorStop(0.5, '#ff4400');
            gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
            ctx.fill();
            
            // Core
            ctx.fillStyle = '#442200'; // Dark rock core
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
            
            // Trail
            for (let i = 0; i < 5; i++) {
              const tx = b.x + (Math.random() - 0.5) * 40;
              const ty = b.y - 40 - Math.random() * 60;
              const ts = 10 + Math.random() * 20;
              ctx.fillStyle = `rgba(255, ${100 + Math.random() * 100}, 0, 0.5)`;
              ctx.beginPath();
              ctx.arc(tx, ty, ts, 0, Math.PI * 2);
              ctx.fill();
            }
            
            ctx.restore();
          } else if (b.planeType === 'Phoenix') {
            // Phoenix: Sleek, transparent flame effect
            const opacity = b.opacity !== undefined ? Math.max(0, b.opacity) : 1;
            
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = opacity * 0.4; // Very transparent so it doesn't hide enemies
            
            const angle = Math.atan2(b.vy, b.vx);
            ctx.translate(b.x, b.y);
            ctx.rotate(angle);
            
            // Draw an elongated flame shape instead of a massive circle
            const length = b.isCrit ? b.size * 2.5 : b.size * 2;
            const width = b.isCrit ? b.size * 0.8 : b.size * 0.5;
            
            const dist = Math.hypot(b.x - state.player.x, b.y - state.player.y);
            const optimalDist = 275; // Fixed optimal distance so it's visible on screen
            const sweetSpotRadius = 100;
            const distFromOptimal = Math.abs(dist - optimalDist);
            const isPerfect = distFromOptimal <= sweetSpotRadius;
            
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, length);
            if (isPerfect) {
              gradient.addColorStop(0, '#ffffff');
              gradient.addColorStop(0.2, '#00ffff');
              gradient.addColorStop(0.5, '#0088ff');
              gradient.addColorStop(1, 'rgba(0, 0, 255, 0)');
            } else {
              gradient.addColorStop(0, b.isCrit ? '#ffffff' : '#ffffaa');
              gradient.addColorStop(0.2, '#ffaa00');
              gradient.addColorStop(0.5, '#ff4400');
              gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
            }
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.ellipse(0, 0, length, width, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
          } else if (b.planeType === 'Shredder') {
            // Shredder: Shrapnel bullets (jagged metal pieces)
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(state.frame * 0.2); // spin
            ctx.fillStyle = '#aaaaaa';
            ctx.beginPath();
            ctx.moveTo(-b.size, -b.size);
            ctx.lineTo(b.size, -b.size * 0.5);
            ctx.lineTo(b.size * 0.5, b.size);
            ctx.lineTo(-b.size * 0.5, b.size * 0.5);
            ctx.fill();
            ctx.restore();
          } else if (b.planeType === 'Stalker') {
            // Stalker: Tracking missiles
            ctx.save();
            ctx.translate(b.x, b.y);
            const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2;
            ctx.rotate(angle);
            
            const isAwakened = planeTalent >= 5;
            
            // Missile body
            ctx.fillStyle = isAwakened ? '#222' : '#444444';
            ctx.fillRect(-b.size * 0.5, -b.size, b.size, b.size * 2);
            
            // Missile tip
            ctx.fillStyle = isAwakened ? '#888' : '#ff4400';
            ctx.beginPath();
            ctx.moveTo(-b.size * 0.5, -b.size);
            ctx.lineTo(b.size * 0.5, -b.size);
            ctx.lineTo(0, -b.size * 1.5);
            ctx.fill();
            
            // Fins
            ctx.fillStyle = isAwakened ? '#111' : '#888888';
            ctx.beginPath();
            ctx.moveTo(-b.size * 0.5, b.size);
            ctx.lineTo(-b.size * 1.2, b.size * 1.5);
            ctx.lineTo(-b.size * 0.5, b.size * 0.5);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(b.size * 0.5, b.size);
            ctx.lineTo(b.size * 1.2, b.size * 1.5);
            ctx.lineTo(b.size * 0.5, b.size * 0.5);
            ctx.fill();
            
            // Engine glow
            ctx.fillStyle = isAwakened ? '#555' : '#00ffff';
            ctx.beginPath();
            ctx.arc(0, b.size, b.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
            
            // Add smoke trail if awakened
            if (isAwakened && state.frame % 2 === 0) {
              state.particles.push({
                x: b.x - Math.cos(angle - Math.PI/2) * b.size,
                y: b.y - Math.sin(angle - Math.PI/2) * b.size,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                life: 30,
                maxLife: 30,
                color: '#333333',
                size: b.size * 1.5
              });
            }
            
            ctx.restore();
          } else if (b.isBoomerang) {
            ctx.save();
            ctx.translate(b.x, b.y);
            
            const isAwakened = planeTalent >= 5 && loadout.plane === 'Boomerang';
            
            // Rotate based on time
            ctx.rotate(state.frame * (isAwakened ? 0.6 : 0.4));
            
            // Draw a wider traditional boomerang
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.moveTo(-b.size * 1.8, -b.size * 0.5);
            ctx.quadraticCurveTo(0, b.size * 1.5, b.size * 1.8, -b.size * 0.5);
            ctx.quadraticCurveTo(0, b.size * 0.5, -b.size * 1.8, -b.size * 0.5);
            ctx.fill();
            
            // Add a glowing edge
            ctx.strokeStyle = isAwakened ? '#ff00ff' : '#00ffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            ctx.restore();
          } else if (b.planeType === 'Snipe') {
            // High-velocity tracer for Snipe
            const angle = Math.atan2(b.vy, b.vx);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(angle);
            
            // Tracer tail
            const gradient = ctx.createLinearGradient(-b.size * 4, 0, b.size, 0);
            gradient.addColorStop(0, 'rgba(0, 255, 0, 0)');
            gradient.addColorStop(0.5, b.color);
            gradient.addColorStop(1, '#ffffff');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(b.size, 0);
            ctx.lineTo(-b.size * 4, -b.size * 0.3);
            ctx.lineTo(-b.size * 4, b.size * 0.3);
            ctx.fill();
            
            // Bright core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(b.size * 0.5, 0, b.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
          } else {
            // Default fallback
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x - b.size/2, b.y - b.size/2, b.size, b.size);
          }
        }
      };

      // Draw player bullets first
      state.bullets.filter(b => !b.isEnemy).forEach(drawBullet);

      state.orbs.forEach(o => {
        if (state.skills.tornado.active && pilotStars >= 5) {
          ctx.strokeStyle = 'rgba(0, 255, 100, 0.3)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(o.x, o.y);
          ctx.lineTo(state.player.x, state.player.y);
          ctx.stroke();
        }
        if (o.type === 'EXP') {
          ctx.fillStyle = '#00ffff';
          ctx.beginPath();
          ctx.arc(o.x, o.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (o.type === 'HP') {
          ctx.fillStyle = '#ff0000';
          ctx.font = '16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('♥', o.x, o.y);
        } else if (o.type.startsWith('PWR_')) {
          ctx.save();
          ctx.fillStyle = o.type === 'PWR_MULTI' ? '#ff00ff' : 
                        o.type === 'PWR_ALLY' ? '#00ffff' : 
                        o.type === 'PWR_DMG' ? '#ff0000' : 
                        o.type === 'PWR_ATK_SPD' ? '#ffff00' : 
                        o.type === 'PWR_MOVE_SPD' ? '#00ff00' : 
                        o.type === 'PWR_SHIELD' ? '#0088ff' :
                        o.type === 'PWR_BOMB' ? '#ffffff' :
                        o.type === 'PWR_CRIT' ? '#ff4400' :
                        o.type === 'PWR_MAGNET' ? '#8800ff' :
                        o.type === 'PWR_FREEZE' ? '#00ffff' :
                        o.type === 'PWR_TIME_STOP' ? '#ffffff' : '#00ff00';
          ctx.beginPath();
          ctx.arc(o.x, o.y, 8 + Math.sin(state.frame * 0.2) * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const symbol = o.type === 'PWR_MULTI' ? 'M' : 
                         o.type === 'PWR_ALLY' ? 'A' : 
                         o.type === 'PWR_DMG' ? 'D' : 
                         o.type === 'PWR_ATK_SPD' ? 'S' : 
                         o.type === 'PWR_MOVE_SPD' ? 'V' : 
                         o.type === 'PWR_SHIELD' ? '🛡' :
                         o.type === 'PWR_BOMB' ? 'B' :
                         o.type === 'PWR_CRIT' ? 'C' :
                         o.type === 'PWR_MAGNET' ? 'U' :
                         o.type === 'PWR_FREEZE' ? 'F' :
                         o.type === 'PWR_TIME_STOP' ? 'T' : 'V';
          ctx.fillText(symbol, o.x, o.y);
          ctx.restore();
        }
      });

      state.enemies.forEach(e => {
        if (e.lastHp === undefined) e.lastHp = e.hp;
        if (e.hp < e.lastHp) {
          e.hitTimer = 3;
          e.lastHp = e.hp;
        }
        if (e.hitTimer && e.hitTimer > 0) {
          e.hitTimer--;
        }

        ctx.save();
        if (e.freezeTimer && e.freezeTimer > 0) {
          // ctx.filter is expensive, using simple alpha/color overlay instead
          ctx.globalAlpha = 0.7;
        } else if (e.slowTimer && e.slowTimer > 0) {
          ctx.globalAlpha = 0.8;
        }
        
        ctx.translate(e.x, e.y);
        
        let bankAngle = 0;
        let scaleX = 1;
        if (Math.abs(e.vx) > 0.5) {
          bankAngle = (e.vx / 3) * (Math.PI / 180); // Increased sensitivity
          bankAngle = Math.max(-30 * Math.PI / 180, Math.min(30 * Math.PI / 180, bankAngle));
          scaleX = 1 - Math.abs(bankAngle) * 0.4;
        }
        ctx.rotate(bankAngle);
        ctx.scale(scaleX, 1);
        
        // Draw enemy thruster
        if (!e.freezeTimer || e.freezeTimer <= 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const exhaustFlicker = Math.random() * 0.4 + 0.6;
          const exhaustLength = (e.type === 'heavy' ? 25 : 15) * exhaustFlicker * e.sizeScale;
          const yOffset = -8 * e.sizeScale;
          const width = 4 * e.sizeScale;
          
          // Outer glow (simplified)
          ctx.fillStyle = 'rgba(255, 100, 0, 0.3)';
          ctx.beginPath();
          ctx.moveTo(-width * 1.5, yOffset);
          ctx.lineTo(width * 1.5, yOffset);
          ctx.lineTo(0, yOffset - exhaustLength * 1.2);
          ctx.fill();

          // Main flame (simplified)
          ctx.fillStyle = 'rgba(255, 150, 0, 0.7)';
          ctx.beginPath();
          ctx.moveTo(-width, yOffset);
          ctx.lineTo(width, yOffset);
          ctx.lineTo(0, yOffset - exhaustLength);
          ctx.fill();

          // Core (simplified)
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-width * 0.3, yOffset);
          ctx.lineTo(width * 0.3, yOffset);
          ctx.lineTo(0, yOffset - exhaustLength * 0.4);
          ctx.fill();
          
          ctx.restore();
        }

        const isHit = (e.hitTimer && e.hitTimer > 0) ? true : false;
        if (e.isPowerup) {
          ctx.globalAlpha = 0.8 + Math.sin(state.frame * 0.1) * 0.2;
          drawSprite(e.type, 0, 0, 4 * e.sizeScale, 1, isHit);
        } else {
          drawSprite(e.type, 0, 0, 4 * e.sizeScale, 1, isHit);
          if (e.markedTimer && e.markedTimer > 0) {
            ctx.save();
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.5 + Math.sin(state.frame * 0.2) * 0.5;
            const size = 20 * e.sizeScale;
            ctx.beginPath();
            ctx.moveTo(-size, -size);
            ctx.lineTo(-size/2, -size);
            ctx.moveTo(-size, -size);
            ctx.lineTo(-size, -size/2);
            
            ctx.moveTo(size, -size);
            ctx.lineTo(size/2, -size);
            ctx.moveTo(size, -size);
            ctx.lineTo(size, -size/2);
            
            ctx.moveTo(-size, size);
            ctx.lineTo(-size/2, size);
            ctx.moveTo(-size, size);
            ctx.lineTo(-size, size/2);
            
            ctx.moveTo(size, size);
            ctx.lineTo(size/2, size);
            ctx.moveTo(size, size);
            ctx.lineTo(size, size/2);
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      });

      if (state.boss && (state.status === 'BOSS_FIGHT' || isSandbox)) {
        if (state.boss.lastHp === undefined) state.boss.lastHp = state.boss.hp;
        if (state.boss.hp < state.boss.lastHp) {
          state.boss.hitTimer = 3;
          state.boss.lastHp = state.boss.hp;
        }
        if (state.boss.hitTimer && state.boss.hitTimer > 0) {
          state.boss.hitTimer--;
        }

        if (state.boss.isTwin && state.boss.hp2 !== undefined) {
          if (state.boss.lastHp2 === undefined) state.boss.lastHp2 = state.boss.hp2;
          if (state.boss.hp2 < state.boss.lastHp2) {
            state.boss.hitTimer2 = 3;
            state.boss.lastHp2 = state.boss.hp2;
          }
          if (state.boss.hitTimer2 && state.boss.hitTimer2 > 0) {
            state.boss.hitTimer2--;
          }
        }

        ctx.save();
        if (state.boss.freezeTimer && state.boss.freezeTimer > 0) {
          ctx.globalAlpha = 0.7;
        } else if (state.boss.slowTimer && state.boss.slowTimer > 0) {
          ctx.globalAlpha = 0.8;
        }
        const getBossSpriteName = (type: string) => {
          switch (type) {
            case 'dreadnought': return 'dreadnought';
            case 'annihilator': return 'annihilator';
            case 'behemoth': return 'behemoth';
            case 'corsair': return 'corsair';
            case 'void_ray': return 'void_ray';
            case 'star_eater': return 'star_eater';
            case 'nebula_serpent': return 'nebula_serpent';
            case 'gravity_core': return 'gravity_core';
            case 'plasma_titan': return 'plasma_titan';
            case 'chronos_guard': return 'chronos_guard';
            case 'the_singularity': return 'the_singularity';
            default: return 'boss';
          }
        };
        
        const drawBossWithThrusters = (x: number, y: number, isTwin: boolean = false) => {
          ctx.save();
          ctx.translate(x, y);
          
          const bossType = isTwin && state.boss!.type2 ? state.boss!.type2 : state.boss!.type;
          const bossSizeScale = isTwin && state.boss!.sizeScale2 ? state.boss!.sizeScale2 : state.boss!.sizeScale;
          const bossSpriteName = getBossSpriteName(bossType);
          
          // Calculate boss velocity for tilting
          const t = state.boss!.timer;
          // The twin boss moves in opposite direction horizontally
          const vx = (isTwin ? -1 : 1) * 4 * Math.cos(t * 0.02);
          
          let bankAngle = 0;
          let scaleX = 1;
          if (Math.abs(vx) > 0.5) {
            bankAngle = (vx / 3) * (Math.PI / 180);
            bankAngle = Math.max(-30 * Math.PI / 180, Math.min(30 * Math.PI / 180, bankAngle));
            scaleX = 1 - Math.abs(bankAngle) * 0.4;
          }
          ctx.rotate(bankAngle);
          ctx.scale(scaleX, 1);
          
          if (!state.boss!.freezeTimer || state.boss!.freezeTimer <= 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            const exhaustFlicker = Math.random() * 0.4 + 0.6;
            const exhaustLength = 50 * exhaustFlicker * bossSizeScale;
            const yOffset = -15 * bossSizeScale;
            
            const drawBossThruster = (xOff: number, yOff: number, w: number) => {
              // Simplified thruster for performance
              ctx.fillStyle = 'rgba(255, 100, 0, 0.6)';
              ctx.beginPath();
              ctx.moveTo(xOff - w * 1.5, yOff);
              ctx.lineTo(xOff + w * 1.5, yOff);
              ctx.lineTo(xOff, yOff - exhaustLength * 1.2);
              ctx.fill();

              ctx.fillStyle = 'rgba(255, 200, 0, 0.9)';
              ctx.beginPath();
              ctx.moveTo(xOff - w, yOff);
              ctx.lineTo(xOff + w, yOff);
              ctx.lineTo(xOff, yOff - exhaustLength);
              ctx.fill();
            };

            drawBossThruster(-10 * bossSizeScale, yOffset, 4 * bossSizeScale);
            drawBossThruster(10 * bossSizeScale, yOffset, 4 * bossSizeScale);
            
            ctx.restore();
          }
          
          const isHit = isTwin ? (state.boss!.hitTimer2 && state.boss!.hitTimer2 > 0) : (state.boss!.hitTimer && state.boss!.hitTimer > 0);
          const isInvuln = isTwin ? (state.boss!.invulnTimer2 && state.boss!.invulnTimer2 > 0) : (state.boss!.invulnTimer && state.boss!.invulnTimer > 0);
          
          if (isInvuln) {
            ctx.save();
            // Calm before the storm effect: rapid flashing and a bright shield
            const flashIntensity = Math.abs(Math.sin(state.frame * 0.8));
            ctx.globalAlpha = 0.5 + flashIntensity * 0.5;
            
            ctx.beginPath();
            ctx.arc(0, 0, 75 * bossSizeScale + Math.sin(state.frame * 0.2) * 5, 0, Math.PI * 2);
            
            // Inner glow
            const gradient = ctx.createRadialGradient(0, 0, 50 * bossSizeScale, 0, 0, 80 * bossSizeScale);
            gradient.addColorStop(0, `rgba(255, 255, 255, ${0.4 + flashIntensity * 0.4})`);
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Outer shell
            ctx.strokeStyle = `rgba(0, 255, 255, ${0.8 + flashIntensity * 0.2})`;
            ctx.lineWidth = 4 + flashIntensity * 2;
            ctx.stroke();
            
            // Core flash
            if (state.frame % 4 < 2) {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
              ctx.globalCompositeOperation = 'lighter';
              ctx.beginPath();
              ctx.arc(0, 0, 60 * bossSizeScale, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
          
          drawSprite(bossSpriteName, 0, 0, 6 * bossSizeScale, 1, isHit ? true : false);
          
          const markedTimer = isTwin ? state.boss!.markedTimer2 : state.boss!.markedTimer;
          if (markedTimer && markedTimer > 0) {
            ctx.save();
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 4;
            ctx.globalAlpha = 0.5 + Math.sin(state.frame * 0.2) * 0.5;
            const size = 40 * bossSizeScale;
            ctx.beginPath();
            ctx.moveTo(-size, -size);
            ctx.lineTo(-size/2, -size);
            ctx.moveTo(-size, -size);
            ctx.lineTo(-size, -size/2);
            
            ctx.moveTo(size, -size);
            ctx.lineTo(size/2, -size);
            ctx.moveTo(size, -size);
            ctx.lineTo(size, -size/2);
            
            ctx.moveTo(-size, size);
            ctx.lineTo(-size/2, size);
            ctx.moveTo(-size, size);
            ctx.lineTo(-size, size/2);
            
            ctx.moveTo(size, size);
            ctx.lineTo(size/2, size);
            ctx.moveTo(size, size);
            ctx.lineTo(size, size/2);
            ctx.stroke();
            ctx.restore();
          }
          
          ctx.restore();
        };

        if (state.boss.hp > 0) {
          drawBossWithThrusters(state.boss.x, state.boss.y);
        }
        if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined && state.boss.hp2 !== undefined && state.boss.hp2 > 0) {
          drawBossWithThrusters(state.boss.x2, state.boss.y2, true);
        }
        ctx.restore();
      }

      // Draw Elara Portal
      if (state.skills.elaraPortal) {
        ctx.save();
        const { x, y, timer } = state.skills.elaraPortal;
        const radius = 40 + Math.sin(state.frame * 0.2) * 5;
        
        // Portal background
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#000000';
        ctx.fill();
        
        // Golden rim
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 6 + Math.sin(state.frame * 0.5) * 2;
        ctx.stroke();
        
        // Inner swirling effect
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.8, state.frame * 0.1, state.frame * 0.1 + Math.PI);
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.restore();
      }

      // Draw Care Package
      if (state.skills.carePackage) {
        ctx.save();
        const { x, y, timer } = state.skills.carePackage;
        // Draw a box that falls in or just shakes
        const yOffset = Math.sin(state.frame * 0.5) * 5;
        ctx.translate(x, y + yOffset);
        
        // Box background
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-20, -20, 40, 40);
        
        // Box border
        ctx.strokeStyle = '#D2691E';
        ctx.lineWidth = 3;
        ctx.strokeRect(-20, -20, 40, 40);
        
        // Box straps
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(-5, -20, 10, 40);
        ctx.fillRect(-20, -5, 40, 10);
        
        // Medical cross
        ctx.fillStyle = '#00ffaa';
        ctx.fillRect(-2, -10, 4, 20);
        ctx.fillRect(-10, -2, 20, 4);
        
        ctx.restore();
      }

      // Draw Meteor Target
      if (state.skills.meteorTarget && (state.skills.meteorChannelTimer > 0 || state.bullets.some(b => b.isMeteor) || (state.skills.meteorQueue && state.skills.meteorQueue.count > 0))) {
        ctx.save();
        const { x, y } = state.skills.meteorTarget;
        const pulse = Math.sin(state.frame * 0.2) * 10;
        
        ctx.strokeStyle = '#ff4400';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6 + Math.sin(state.frame * 0.1) * 0.4;
        
        // Draw outer ring
        ctx.beginPath();
        ctx.arc(x, y, 150 + pulse, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw inner crosshairs
        ctx.beginPath();
        ctx.moveTo(x - 170 - pulse, y);
        ctx.lineTo(x - 130 - pulse, y);
        ctx.moveTo(x + 130 + pulse, y);
        ctx.lineTo(x + 170 + pulse, y);
        ctx.moveTo(x, y - 170 - pulse);
        ctx.lineTo(x, y - 130 - pulse);
        ctx.moveTo(x, y + 130 + pulse);
        ctx.lineTo(x, y + 170 + pulse);
        ctx.stroke();
        
        // Draw center dot
        ctx.fillStyle = '#ff4400';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      }

      // Draw Active Lasers (Kuduruy + Genesis)
      if (state.skills.activeLasers.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        state.skills.activeLasers.forEach(laser => {
          // Calculate end point (top of screen or off-screen)
          const length = laser.length || 1500;
          const endX = laser.x + Math.sin(laser.angle) * length;
          const endY = laser.y - Math.cos(laser.angle) * length;
          
          // Outer glow
          ctx.strokeStyle = laser.color;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = laser.width * 2;
          ctx.beginPath();
          ctx.moveTo(laser.x, laser.y);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          
          // Inner core
          ctx.globalAlpha = 1;
          ctx.lineWidth = laser.width;
          ctx.strokeStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(laser.x, laser.y);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        });
        ctx.restore();
      }

      // Draw Active Tethers (Kuduruy + Volt)
      if (state.skills.activeTethers.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        state.skills.activeTethers.forEach(tether => {
          ctx.strokeStyle = tether.color;
          ctx.globalAlpha = 0.6 + Math.random() * 0.4;
          ctx.lineWidth = 2 + Math.random() * 2;
          ctx.shadowColor = tether.color;
          ctx.shadowBlur = 10;
          
          ctx.beginPath();
          ctx.moveTo(tether.x1, tether.y1);
          
          // Draw jagged lightning line
          const segments = 5;
          const dx = (tether.x2 - tether.x1) / segments;
          const dy = (tether.y2 - tether.y1) / segments;
          
          for (let i = 1; i < segments; i++) {
            const nx = tether.x1 + dx * i + (Math.random() - 0.5) * 20;
            const ny = tether.y1 + dy * i + (Math.random() - 0.5) * 20;
            ctx.lineTo(nx, ny);
          }
          
          ctx.lineTo(tether.x2, tether.y2);
          ctx.stroke();
          
          // Inner core
          ctx.globalAlpha = 1;
          ctx.lineWidth = 1;
          ctx.strokeStyle = '#ffffff';
          ctx.shadowBlur = 0;
          ctx.stroke();
        });
        ctx.restore();
      }

      // Draw Disintegrate Lasers
      if (state.skills.disintegrateActive > 0) {
        ctx.save();
        const alpha = Math.min(1, state.skills.disintegrateActive / 10);
        
        let angle = 0;
        let is5Star = pilotStars >= 5 && loadout.pilot === 'Kuduruy';
        if (is5Star) {
          angle = Math.sin((150 - state.skills.disintegrateActive) / 150 * Math.PI * 3) * (Math.PI / 4);
        }
        
        ctx.translate(state.player.x, state.player.y);
        ctx.rotate(angle);
        
        const gradient = ctx.createLinearGradient(-60, 0, 60, 0);
        if (is5Star) {
          // Yellow to white-hot core
          gradient.addColorStop(0, 'rgba(255, 150, 0, 0)');
          gradient.addColorStop(0.2, `rgba(255, 200, 0, ${alpha * 0.9})`);
          gradient.addColorStop(0.5, `rgba(255, 255, 255, ${alpha})`);
          gradient.addColorStop(0.8, `rgba(255, 200, 0, ${alpha * 0.9})`);
          gradient.addColorStop(1, 'rgba(255, 150, 0, 0)');
        } else {
          // Default red to white
          gradient.addColorStop(0, 'rgba(255, 0, 0, 0)');
          gradient.addColorStop(0.2, `rgba(255, 0, 0, ${alpha * 0.8})`);
          gradient.addColorStop(0.5, `rgba(255, 255, 255, ${alpha})`);
          gradient.addColorStop(0.8, `rgba(255, 0, 0, ${alpha * 0.8})`);
          gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        }
        
        ctx.fillStyle = gradient;
        // Draw upwards (negative y)
        ctx.fillRect(-60, -state.player.y - 500, 120, state.player.y + 500);
        
        // Core beams
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fillRect(-40, -state.player.y - 500, 5, state.player.y + 500);
        ctx.fillRect(35, -state.player.y - 500, 5, state.player.y + 500);
        if (is5Star) {
          // Extra thick core for 5-star
          ctx.fillRect(-10, -state.player.y - 500, 20, state.player.y + 500);
        }
        ctx.restore();
        
        // Fiery burn vignette for 5-star
        if (is5Star) {
          ctx.save();
          const vignette = ctx.createRadialGradient(
            canvas.width / 2, canvas.height / 2, canvas.height * 0.3,
            canvas.width / 2, canvas.height / 2, canvas.height * 0.8
          );
          vignette.addColorStop(0, 'rgba(255, 100, 0, 0)');
          vignette.addColorStop(1, `rgba(255, 50, 0, ${alpha * 0.4})`);
          ctx.fillStyle = vignette;
          ctx.globalCompositeOperation = 'screen';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.restore();
        }
      }

      if (state.skills.orbitalStrikeTimer > 0 && state.skills.orbitalStrikeTimer < 30) {
        const alpha = 1 - state.skills.orbitalStrikeTimer / 30;
        ctx.fillStyle = `rgba(0, 255, 255, ${alpha * 0.5})`;
        ctx.fillRect(state.skills.orbitalStrikeX - 50, 0, 100, 800);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fillRect(state.skills.orbitalStrikeX - 20, 0, 40, 800);
      }

      if (state.skills.falconLaserSights && state.skills.falconLaserSights > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 0, 0, ${state.skills.falconLaserSights / 30})`;
        ctx.lineWidth = 1;
        
        state.enemies.forEach(e => {
          const isElite = e.type === 'heavy' || e.type === 'cruiser' || e.type === 'vanguard' || e.type === 'destroyer';
          if (isElite || Math.random() > 0.7) {
            ctx.beginPath();
            ctx.moveTo(state.player.x, state.player.y);
            ctx.lineTo(e.x, e.y);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.arc(e.x, e.y, 10, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
        if (state.boss && (state.status === 'BOSS_FIGHT' || isSandbox)) {
          ctx.beginPath();
          ctx.moveTo(state.player.x, state.player.y);
          ctx.lineTo(state.boss.x, state.boss.y);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(state.boss.x, state.boss.y, 20, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (state.skills.tornado.active) {
        ctx.save();
        ctx.translate(state.player.x, state.player.y);
        ctx.rotate(state.frame * 0.2);
        const radius = 150;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 255, 204, ${0.3 + Math.sin(state.frame * 0.1) * 0.2})`;
        ctx.lineWidth = 5;
        ctx.stroke();
        
        // Draw swirling lines
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, radius * (0.2 + (i * 0.2)), i + state.frame * 0.1, i + state.frame * 0.1 + Math.PI);
          ctx.strokeStyle = `rgba(255, 255, 255, 0.5)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        
        if (pilotStars >= 5) {
          ctx.fillStyle = `rgba(0, 255, 100, ${0.1 + Math.sin(state.frame * 0.1) * 0.1})`;
          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Draw collected bullets
        state.skills.tornado.collectedBullets.forEach((b, i) => {
          const angle = (Math.PI * 2 / state.skills.tornado.collectedBullets.length) * i + state.frame * 0.1;
          const dist = radius * 0.5 + Math.sin(state.frame * 0.05 + i) * 20;
          ctx.fillStyle = b.color || '#fff';
          ctx.beginPath();
          ctx.arc(Math.cos(angle) * dist, Math.sin(angle) * dist, b.size || 5, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.restore();
      }

      state.skills.blackHoles.forEach(bh => {
        const visualRadius = (bh.radius * 0.8) + Math.sin(bh.timer * 0.2) * 10;
        const gradient = ctx.createRadialGradient(bh.x, bh.y, 0, bh.x, bh.y, visualRadius);
        gradient.addColorStop(0, '#000000');
        gradient.addColorStop(0.8, '#1a0033');
        gradient.addColorStop(1, 'rgba(170, 0, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(bh.x, bh.y, visualRadius, 0, Math.PI * 2);
        ctx.fill();
        
        if (loadout.pilot === 'Berto' && pilotStars >= 5) {
          // 5-star upgrade: Deep purple event horizon
          ctx.strokeStyle = `rgba(128, 0, 255, ${0.8 + Math.sin(bh.timer * 0.3) * 0.2})`;
          ctx.lineWidth = 6 + Math.sin(bh.timer * 0.5) * 3;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, visualRadius * 0.9, 0, Math.PI * 2);
          ctx.stroke();
          
          // Inner distortion ring
          ctx.strokeStyle = `rgba(200, 100, 255, ${0.5 + Math.sin(bh.timer * 0.2) * 0.3})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, visualRadius * 0.6 + Math.cos(bh.timer * 0.4) * 10, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = `rgba(170, 0, 255, ${0.5 + Math.sin(bh.timer * 0.1) * 0.5})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, visualRadius * 0.8, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Implosion threads
        state.enemies.forEach(e => {
          const dx = bh.x - e.x;
          const dy = bh.y - e.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < bh.radius * bh.radius) {
            const dist = Math.sqrt(distSq);
            ctx.strokeStyle = `rgba(170, 0, 255, ${Math.max(0, 1 - dist / bh.radius)})`;
            ctx.lineWidth = 1 + Math.random() * 2;
            ctx.beginPath();
            ctx.moveTo(e.x, e.y);
            ctx.lineTo(bh.x + (Math.random() - 0.5) * 20, bh.y + (Math.random() - 0.5) * 20);
            ctx.stroke();
          }
        });
      });

      if (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(0, 0, 600, 800);
        ctx.restore();
      }

      // Draw enemy bullets on top of grayscale filter
      state.bullets.filter(b => b.isEnemy).forEach(drawBullet);

      if (state.status !== 'GAMEOVER' && (state.player.invuln === 0 || Math.floor(Date.now() / 100) % 2 === 0)) {
        const showTrail = (planeTalent >= 5) || (loadout.pilot === 'Kira' && state.player.skillActive > 0 && pilotStars >= 5);
        if (showTrail && state.player.trail && state.player.trail.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          state.player.trail.forEach((pos, index) => {
            const alpha = 1 - (index / state.player.trail!.length);
            ctx.globalAlpha = alpha * 0.5;
            drawSprite(planeSpriteName, pos.x, pos.y, 4);
          });
          ctx.restore();
        }

        if (state.skills.wingmanDrones) {
          drawSprite(planeSpriteName, state.player.x - 30, state.player.y, 1.5);
          drawSprite(planeSpriteName, state.player.x + 30, state.player.y, 1.5);
        }
        
        ctx.save();
        ctx.translate(state.player.x, state.player.y);
        
        if (state.skills.deflectorShield.active && state.skills.deflectorShield.hitsLeft > 0) {
          ctx.strokeStyle = `rgba(0, 136, 255, ${0.5 + Math.sin(Date.now() / 200) * 0.2})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 30, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        if (state.skills.armor > 0) {
          ctx.strokeStyle = `rgba(170, 170, 170, ${0.5 + Math.sin(Date.now() / 200) * 0.2})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3 + (Date.now() / 1000); // Slowly rotating hexagon
            const px = Math.cos(angle) * 35;
            const py = Math.sin(angle) * 35;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }

        if (state.skills.betaShieldActive) {
          ctx.save();
          const angle = (state.frame * 0.1) % (Math.PI * 2);
          ctx.strokeStyle = '#00ffff';
          ctx.lineWidth = 3;
          
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.arc(0, 0, 40, 0, Math.PI / 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 40, Math.PI, Math.PI * 1.5);
          ctx.stroke();
          ctx.restore();
        }

        if (state.powerups.shieldTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#0088ff';
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.4 + Math.sin(state.frame * 0.1) * 0.2;
          ctx.beginPath();
          ctx.arc(0, 0, 45, 0, Math.PI * 2);
          ctx.stroke();
          
          // Inner glow
          const gradient = ctx.createRadialGradient(0, 0, 35, 0, 0, 50);
          gradient.addColorStop(0, 'rgba(0, 136, 255, 0)');
          gradient.addColorStop(1, 'rgba(0, 136, 255, 0.3)');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(0, 0, 50, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (loadout.plane === 'Volt' && loadout.pilot === 'Kuduruy' && pilotStars >= 1) {
          ctx.save();
          const tetherDist = state.stats.bulletDistance;
          ctx.beginPath();
          ctx.arc(0, 0, tetherDist, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
          ctx.lineWidth = 4;
          ctx.setLineDash([15, 15]);
          ctx.lineDashOffset = state.frame; // Animate the dash (opposite direction)
          ctx.stroke();
          
          // Inner/outer faint glow
          ctx.beginPath();
          ctx.arc(0, 0, tetherDist, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
          ctx.lineWidth = 20;
          ctx.setLineDash([]);
          ctx.stroke();
          ctx.restore();
        }

        const dx = state.player.lastX !== undefined ? state.player.x - state.player.lastX : 0;
        const dy = state.player.lastY !== undefined ? state.player.y - state.player.lastY : 0;
        let bankAngle = 0;
        let scaleX = 1;
        let isViperRolling = loadout.pilot === 'Viper' && state.player.skillActive > 0;
        
        if (Math.abs(dx) > 0.1 && !isViperRolling) {
          // Increased tilt sensitivity and added smoothing
          bankAngle = (dx * 4) * (Math.PI / 180);
          bankAngle = Math.max(-35 * Math.PI / 180, Math.min(35 * Math.PI / 180, bankAngle));
          scaleX = 1 - Math.abs(bankAngle) * 0.4;
        }
        
        let rollOffsetX = 0;
        if (isViperRolling) {
          const maxDuration = state.skills.viperMaxSkillActive || 30;
          const p = 1 - (state.player.skillActive / maxDuration);
          // Squash and stretch: scaleX goes 1 -> 0 -> -1 -> 0 -> 1
          scaleX = Math.cos(p * Math.PI * 2);
          // Add a slight curve to the movement trajectory
          rollOffsetX = Math.sin(p * Math.PI) * 40;
        }

        ctx.rotate(bankAngle);
        ctx.scale(scaleX, 1);
        
        // Add slight engine vibration
        const vibration = (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) ? Math.sin(state.frame * 0.5) * 1 : 0;
        ctx.translate(rollOffsetX, vibration);
        
        // Draw engine exhaust
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const exhaustFlicker = Math.random() * 0.4 + 0.6;
        const exhaustLength = (20 * exhaustFlicker + (Math.abs(dy) > 1 ? 10 : 0));
        
        const drawThruster = (xOffset: number, yOffset: number, color1: string, color2: string, width: number = 6, lengthMult: number = 1) => {
          const length = exhaustLength * lengthMult;
          
          // Outer glow (simplified)
          ctx.fillStyle = color1.replace('0.8', '0.3');
          ctx.beginPath();
          ctx.moveTo(xOffset - width * 2, yOffset);
          ctx.lineTo(xOffset + width * 2, yOffset);
          ctx.lineTo(xOffset, yOffset + length * 1.5);
          ctx.fill();

          // Main flame (simplified)
          ctx.fillStyle = color2;
          ctx.beginPath();
          ctx.moveTo(xOffset - width, yOffset);
          ctx.lineTo(xOffset + width, yOffset);
          ctx.lineTo(xOffset, yOffset + length);
          ctx.fill();

          // Core (simplified)
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(xOffset - width * 0.3, yOffset);
          ctx.lineTo(xOffset + width * 0.3, yOffset);
          ctx.lineTo(xOffset, yOffset + length * 0.4);
          ctx.fill();
        };

        if (loadout.plane === 'Genesis') {
          drawThruster(0, 15, 'rgba(0, 255, 255, 0.8)', 'rgba(0, 100, 255, 0.5)', 8, 1.2);
        } else if (loadout.plane === 'Interceptor') {
          drawThruster(-8, 12, 'rgba(255, 100, 0, 0.8)', 'rgba(255, 0, 0, 0.5)', 5, 1.1);
          drawThruster(8, 12, 'rgba(255, 100, 0, 0.8)', 'rgba(255, 0, 0, 0.5)', 5, 1.1);
        } else if (loadout.plane === 'Beta') {
          drawThruster(-12, 10, 'rgba(0, 255, 0, 0.8)', 'rgba(0, 100, 0, 0.5)', 6, 0.9);
          drawThruster(12, 10, 'rgba(0, 255, 0, 0.8)', 'rgba(0, 100, 0, 0.5)', 6, 0.9);
          drawThruster(0, 12, 'rgba(0, 255, 0, 0.6)', 'rgba(0, 100, 0, 0.4)', 4, 0.7);
        } else if (loadout.plane === 'Phoenix') {
          drawThruster(0, 15, 'rgba(255, 200, 0, 0.8)', 'rgba(255, 100, 0, 0.5)', 10, 1.5);
        } else if (loadout.plane === 'Volt') {
          drawThruster(-6, 15, 'rgba(255, 255, 255, 0.8)', 'rgba(0, 255, 255, 0.5)', 4, 1.3);
          drawThruster(6, 15, 'rgba(255, 255, 255, 0.8)', 'rgba(0, 255, 255, 0.5)', 4, 1.3);
        } else if (loadout.plane === 'Shredder') {
          drawThruster(-10, 15, 'rgba(255, 50, 0, 0.8)', 'rgba(200, 0, 0, 0.5)', 6, 1.1);
          drawThruster(10, 15, 'rgba(255, 50, 0, 0.8)', 'rgba(200, 0, 0, 0.5)', 6, 1.1);
        } else if (loadout.plane === 'Stalker') {
          drawThruster(-6, 15, 'rgba(255, 150, 0, 0.8)', 'rgba(255, 50, 0, 0.5)', 5, 1.2);
          drawThruster(6, 15, 'rgba(255, 150, 0, 0.8)', 'rgba(255, 50, 0, 0.5)', 5, 1.2);
        } else if (loadout.plane === 'Boomerang') {
          drawThruster(-8, 15, 'rgba(155, 89, 182, 0.8)', 'rgba(46, 204, 113, 0.5)', 5, 1.1);
          drawThruster(8, 15, 'rgba(155, 89, 182, 0.8)', 'rgba(46, 204, 113, 0.5)', 5, 1.1);
        } else if (loadout.plane === 'Hive') {
          drawThruster(-5, 12, 'rgba(255, 255, 0, 0.8)', 'rgba(255, 150, 0, 0.5)', 4, 1.0);
          drawThruster(5, 12, 'rgba(255, 255, 0, 0.8)', 'rgba(255, 150, 0, 0.5)', 4, 1.0);
        } else {
          drawThruster(0, 15, 'rgba(0, 255, 255, 0.8)', 'rgba(0, 100, 255, 0.5)');
        }
        
        ctx.restore();

        drawSprite(planeSpriteName, 0, 0, 4, 1, false, isViperRolling);
        
        if (planeTalent >= 5 && loadout.plane === 'Genesis') {
          ctx.save();
          const offset = Math.sin(state.frame * 0.1) * 5;
          ctx.fillStyle = '#00ffff';
          ctx.beginPath();
          ctx.moveTo(-30, 10 + offset);
          ctx.lineTo(-25, 20 + offset);
          ctx.lineTo(-35, 20 + offset);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(30, 10 + offset);
          ctx.lineTo(35, 20 + offset);
          ctx.lineTo(25, 20 + offset);
          ctx.fill();
          ctx.restore();
        }

        if (planeTalent >= 5 && loadout.plane === 'Beta') {
          ctx.save();
          ctx.fillStyle = '#2ecc71';
          ctx.beginPath();
          ctx.moveTo(-15, -10);
          ctx.lineTo(-25, -30);
          ctx.lineTo(-5, -15);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(15, -10);
          ctx.lineTo(25, -30);
          ctx.lineTo(5, -15);
          ctx.fill();
          ctx.restore();
        }

        if (planeTalent >= 5 && loadout.plane === 'Phoenix') {
          ctx.save();
          const flicker = 0.8 + Math.random() * 0.4;
          ctx.fillStyle = `rgba(255, 100, 0, ${flicker})`;
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(-20, 15, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(20, 15, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (planeTalent >= 5 && loadout.plane === 'Volt') {
          ctx.save();
          const pulse = Math.sin(state.frame * 0.2) * 2;
          ctx.strokeStyle = '#00ffff';
          ctx.lineWidth = 2 + pulse;
          ctx.shadowColor = '#00ffff';
          ctx.shadowBlur = 10;
          
          // Left coil
          ctx.beginPath();
          ctx.moveTo(-25, 5);
          ctx.lineTo(-25, -10 - pulse);
          ctx.moveTo(-28, -5);
          ctx.lineTo(-22, -5);
          ctx.moveTo(-27, -10 - pulse);
          ctx.lineTo(-23, -10 - pulse);
          ctx.stroke();

          // Right coil
          ctx.beginPath();
          ctx.moveTo(25, 5);
          ctx.lineTo(25, -10 - pulse);
          ctx.moveTo(22, -5);
          ctx.lineTo(28, -5);
          ctx.moveTo(23, -10 - pulse);
          ctx.lineTo(27, -10 - pulse);
          ctx.stroke();
          
          // Occasional spark
          if (Math.random() < 0.1) {
            ctx.beginPath();
            ctx.moveTo(-25, -10 - pulse);
            ctx.lineTo(-25 + (Math.random() - 0.5) * 10, -15 - Math.random() * 10);
            ctx.moveTo(25, -10 - pulse);
            ctx.lineTo(25 + (Math.random() - 0.5) * 10, -15 - Math.random() * 10);
            ctx.stroke();
          }
          ctx.restore();
        }

        if (planeTalent >= 5 && loadout.plane === 'Shredder') {
          ctx.save();
          ctx.fillStyle = '#b87333'; // Copper/rust color
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.translate(0, 0);
          ctx.rotate(state.frame * 0.1);
          ctx.fillStyle = '#555';
          for(let i=0; i<6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.fillRect(8, -2, 6, 4);
          }
          ctx.fillStyle = '#222';
          ctx.beginPath();
          ctx.arc(0, 0, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        
        if (planeTalent >= 5 && loadout.plane === 'Stalker') {
          ctx.save();
          ctx.fillStyle = '#1a1a1a';
          ctx.beginPath();
          ctx.moveTo(0, -25);
          ctx.lineTo(35, 20);
          ctx.lineTo(0, 10);
          ctx.lineTo(-35, 20);
          ctx.closePath();
          ctx.fill();
          
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          ctx.fillStyle = '#0a0a0a';
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(10, 5);
          ctx.lineTo(-10, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        if (planeTalent >= 5 && loadout.plane === 'Boomerang') {
          ctx.save();
          const stacks = state.skills.boomerangStacks || 0;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, 15 + i * 5, 0, Math.PI * 2);
            if (i < stacks) {
              ctx.strokeStyle = '#ff00ff';
              ctx.lineWidth = 2;
              ctx.shadowColor = '#ff00ff';
              ctx.shadowBlur = 10;
            } else {
              ctx.strokeStyle = 'rgba(255, 0, 255, 0.2)';
              ctx.lineWidth = 1;
              ctx.shadowBlur = 0;
            }
            ctx.stroke();
          }
          ctx.restore();
        }
        
        // Draw hitbox
        ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Draw Shredder Sawblades
        if (loadout.plane === 'Shredder' && state.status !== 'STAGE_CLEAR') {
          let orbitSpeed = (loadout.pilot === 'Kira' && state.player.skillActive > 0) ? 0.15 : 0.1;
          if (pilotStars >= 3 && loadout.pilot === 'Kira' && loadout.plane === 'Shredder') {
            orbitSpeed *= 2;
          }
          let sawScale = 1;
          if (loadout.perks.includes('momentum_saws')) {
            orbitSpeed *= 1.5;
            sawScale = 1 + (state.perkState.sawKills * 0.05);
          }
          let distance = 80;
          let isExpanded = false;
          if (planeTalent >= 5) {
            const expansion = Math.min(0.5, Math.floor((state.skills.shredderDamageDealt || 0) / 100) * 0.05);
            distance *= (1 + expansion);
            if (expansion > 0) isExpanded = true;
          }
          const numSaws = Math.min(10, state.stats.multishot);
          const saws = [];
          for (let i = 0; i < numSaws; i++) {
            const angle = (state.frame * orbitSpeed) + (i * (Math.PI * 2 / numSaws));
            saws.push({ x: state.player.x + Math.cos(angle) * distance, y: state.player.y + Math.sin(angle) * distance });
          }
          
          ctx.save();
          saws.forEach(saw => {
            ctx.save();
            ctx.translate(saw.x, saw.y);
            ctx.rotate(state.frame * 0.5); // spin fast
            ctx.scale(sawScale, sawScale);
            
            if (isExpanded) {
              ctx.shadowColor = '#ff0000';
              ctx.shadowBlur = 15;
            }
            
            // draw sawblade body
            ctx.fillStyle = isExpanded ? '#ff4400' : '#888';
            ctx.beginPath();
            ctx.arc(0, 0, 20, 0, Math.PI * 2);
            ctx.fill();
            
            // draw teeth
            ctx.fillStyle = isExpanded ? '#ffaa00' : '#ccc';
            for(let i=0; i<8; i++) {
              ctx.rotate(Math.PI / 4);
              ctx.beginPath();
              ctx.moveTo(18, -5);
              ctx.lineTo(25, 0);
              ctx.lineTo(18, 5);
              ctx.fill();
            }
            
            // draw center
            ctx.fillStyle = isExpanded ? '#ffff00' : '#00ffff';
            ctx.beginPath();
            ctx.arc(0, 0, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
          });
          ctx.restore();
        }
      }

        if (state.miniGenesis) {
          drawSprite('player', state.miniGenesis.x, state.miniGenesis.y, 2);
        }

        state.powerupAllies.forEach(ally => {
          drawSprite(planeSpriteName, ally.x, ally.y, 1.5);
          ctx.save();
          ctx.globalAlpha = 0.5 + Math.sin(state.frame * 0.2) * 0.3;
          ctx.fillStyle = loadout.plane === 'Hive' ? '#ffff00' : 
                          loadout.plane === 'Phoenix' ? '#ff4400' : 
                          loadout.plane === 'Volt' ? '#00ffff' : 
                          loadout.plane === 'Interceptor' ? '#ff4444' :
                          loadout.plane === 'Beta' ? '#2ecc71' :
                          loadout.plane === 'Boomerang' ? '#9b59b6' :
                          loadout.plane === 'Snipe' ? '#00ff00' :
                          '#00ffff';
          ctx.beginPath();
          ctx.arc(ally.x, ally.y, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          
          if (planeTalent >= 5 && loadout.plane === 'Snipe') {
            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ally.x, ally.y - 10);
            ctx.lineTo(state.player.x, 0);
            ctx.stroke();
            ctx.restore();
          }
        });

        if (planeTalent >= 5 && loadout.plane === 'Snipe') {
          ctx.save();
          ctx.globalAlpha = 0.3;
          ctx.strokeStyle = '#00ff00';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(state.player.x, state.player.y - 20);
          ctx.lineTo(state.player.x, 0);
          ctx.stroke();
          ctx.restore();
        }

        if (loadout.perks.includes('marksman_focus') && loadout.plane === 'Snipe') {
          ctx.save();
          ctx.globalAlpha = 0.15;
          ctx.strokeStyle = '#00ff00';
          ctx.lineWidth = 1;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.arc(state.player.x, state.player.y, 300, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(state.player.x, state.player.y, 600, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          
          // Find closest enemy to show current bonus
          let closestEnemy = null;
          let minDist = Infinity;
          state.enemies.forEach(e => {
            const dist = Math.hypot(e.x - state.player.x, e.y - state.player.y);
            if (dist < minDist) {
              minDist = dist;
              closestEnemy = e;
            }
          });
          if (state.boss) {
            const dist = Math.hypot(state.boss.x - state.player.x, state.boss.y - state.player.y);
            if (dist < minDist) {
              minDist = dist;
              closestEnemy = state.boss;
            }
            if (state.boss.isTwin && state.boss.x2 !== undefined && state.boss.y2 !== undefined) {
              const dist2 = Math.hypot(state.boss.x2 - state.player.x, state.boss.y2 - state.player.y);
              if (dist2 < minDist) {
                minDist = dist2;
                closestEnemy = { x: state.boss.x2, y: state.boss.y2 } as any;
              }
            }
          }
          
          if (closestEnemy) {
            const distPercent = Math.min(1, minDist / 600);
            const dmgIncrease = Math.floor((0.01 + (0.24 * distPercent)) * 100);
            ctx.save();
            ctx.fillStyle = '#00ff00';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`+${dmgIncrease}% DMG`, state.player.x, state.player.y + 40);
            
            // Draw faint line to closest enemy
            ctx.globalAlpha = 0.2;
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 4]);
            ctx.beginPath();
            ctx.moveTo(state.player.x, state.player.y);
            ctx.lineTo(closestEnemy.x, closestEnemy.y);
            ctx.stroke();
            ctx.restore();
          }
        }

        if (state.skills.torqueCopy && state.skills.torqueCopy.timer > 0) {
          ctx.save();
          ctx.globalAlpha = 0.5 + Math.sin(state.frame * 0.1) * 0.2;
          drawSprite(planeSpriteName, state.skills.torqueCopy.x, state.skills.torqueCopy.y, 4);
          if (loadout.plane === 'Beta') {
            ctx.fillStyle = 'rgba(46, 204, 113, 0.3)';
            ctx.beginPath();
            ctx.arc(state.skills.torqueCopy.x, state.skills.torqueCopy.y, 100, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#ff00ff';
          ctx.beginPath();
          ctx.arc(state.skills.torqueCopy.x, state.skills.torqueCopy.y, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (state.skills.torqueDrones) {
          state.skills.torqueDrones.forEach(drone => {
            if (drone.timer > 0) {
              ctx.save();
              ctx.globalAlpha = 0.5 + Math.sin(state.frame * 0.1) * 0.2;
              drawSprite(planeSpriteName, drone.x, drone.y, 2);
              ctx.fillStyle = '#ff00ff';
              ctx.beginPath();
              ctx.arc(drone.x, drone.y, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          });
        }

        if (state.skills.goldilocksZone && state.skills.goldilocksZone.timer > 0) {
          const z = state.skills.goldilocksZone;
          ctx.save();
          ctx.globalAlpha = 0.4 + Math.sin(state.frame * 0.2) * 0.2;
          ctx.strokeStyle = z.awakened ? '#ff8800' : '#ffaa00';
          ctx.lineWidth = z.thickness;
          ctx.lineCap = 'round';
          ctx.beginPath();
          // Draw an arc spanning the upper half
          ctx.arc(z.x, z.y, z.radius, Math.PI + 0.2, Math.PI * 2 - 0.2);
          ctx.stroke();
          
          // Draw inner and outer borders
          ctx.globalAlpha = 0.8;
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.radius - z.thickness / 2, Math.PI + 0.2, Math.PI * 2 - 0.2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(z.x, z.y, z.radius + z.thickness / 2, Math.PI + 0.2, Math.PI * 2 - 0.2);
          ctx.stroke();
          ctx.restore();
        }

        if (state.skills.goldilocksGenesisZone && state.skills.goldilocksGenesisZone.active) {
          ctx.save();
          const is3Star = pilotStars >= 3;
          ctx.globalAlpha = 0.3 + Math.sin(state.frame * 0.1) * 0.1;
          ctx.fillStyle = is3Star ? 'rgba(0, 100, 255, 0.2)' : 'rgba(0, 255, 100, 0.2)';
          ctx.strokeStyle = is3Star ? '#0088ff' : '#00ff88';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(state.skills.goldilocksGenesisZone.x, state.skills.goldilocksGenesisZone.y, state.skills.goldilocksGenesisZone.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          
          // Draw progress ring if player is inside
          if (state.skills.goldilocksGenesisZone.timer > 0) {
            ctx.beginPath();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            const progress = Math.min(1, state.skills.goldilocksGenesisZone.timer / state.skills.goldilocksGenesisZone.threshold);
            ctx.arc(state.skills.goldilocksGenesisZone.x, state.skills.goldilocksGenesisZone.y, state.skills.goldilocksGenesisZone.radius + 5, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        if (loadout.pilot === 'Goldilocks' && loadout.plane === 'Beta') {
          const threshold = pilotStars >= 3 ? 36 : 48;
          if (state.player.stationaryTimer && state.player.stationaryTimer >= threshold) {
            ctx.save();
            ctx.globalAlpha = 0.6 + Math.sin(state.frame * 0.2) * 0.4;
            ctx.fillStyle = '#2ecc71';
            ctx.font = 'bold 14px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('FIRE RATE UP', state.player.x, state.player.y + 40);
            
            ctx.beginPath();
            ctx.arc(state.player.x, state.player.y, 30, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(46, 204, 113, 0.5)';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.restore();
          }
        }

      if (!isSandbox) {
        ctx.fillStyle = '#fff';
        ctx.font = '20px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`SCORE: ${state.score.toString().padStart(7, '0')}`, 10, 30);
        
        // EXP Bar
        ctx.fillStyle = '#444';
        ctx.fillRect(10, 70, 100, 10);
        ctx.fillStyle = '#00ffff';
        ctx.fillRect(10, 70, 100 * (state.exp / state.expNext), 10);
      } else {
        ctx.fillStyle = '#fff';
        ctx.font = '24px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`DPS: ${Math.floor(state.sandboxDps).toLocaleString()}`, 10, 30);
      }

      if (loadout.pilot === 'Eva') {
        ctx.fillStyle = '#444';
        ctx.fillRect(10, 100, 100, 10);
        if (state.player.skillActive > 0) {
          ctx.fillStyle = '#ffaa00';
          ctx.fillRect(10, 100, 100 * (state.player.skillActive / 120), 10);
        } else {
          ctx.fillStyle = '#ffaa00';
          ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 1500), 10);
        }
        ctx.fillStyle = '#fff';
        ctx.font = '10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('OVERCHARGE', 10, 95);
      } else if (loadout.pilot === 'Elara') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          ctx.fillStyle = '#00ffaa';
          ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 2100), 10);
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('CARE PACKAGE', 10, 95);
        } else if (loadout.pilot === 'Berto') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          ctx.fillStyle = '#ff00ff';
          ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 1800), 10);
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('IMPLOSION', 10, 95);
        } else if (loadout.pilot === 'Kuduruy') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          ctx.fillStyle = '#ff0000';
          ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 1920), 10);
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('DISINTEGRATE', 10, 95);
        } else if (loadout.pilot === 'Sam') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          ctx.fillStyle = '#ff4400';
          ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 1800), 10);
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('METEOR', 10, 95);
        } else if (loadout.pilot === 'Kira') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          if (state.player.skillActive > 0) {
            ctx.fillStyle = '#ff4400';
            ctx.fillRect(10, 100, 100 * (state.player.skillActive / 300), 10);
          } else {
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 3000), 10);
          }
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('ASSASSINATE', 10, 95);
        } else if (loadout.pilot === 'Falcon') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          ctx.fillStyle = '#ff8800';
          ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 1500), 10);
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('AIRSTRIKE', 10, 95);
        } else if (loadout.pilot === 'Goldilocks') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          if (state.skills.goldilocksZone && state.skills.goldilocksZone.timer > 0) {
            ctx.fillStyle = '#ffd700';
            const awakened = pilotStars >= 5;
            let maxTimer = awakened ? 120 : 108;
            if (loadout.perks.includes('perfect_timing')) maxTimer += 30;
            ctx.fillRect(10, 100, 100 * (state.skills.goldilocksZone.timer / maxTimer), 10);
          } else {
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / getSkillCooldown('Goldilocks', loadout.perks, pilotStars)), 10);
          }
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('JUST RIGHT', 10, 95);
        } else if (loadout.pilot === 'Gale') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          if (state.skills.tornado.active) {
            ctx.fillStyle = '#00ffff';
            const maxTimer = pilotStars >= 5 ? 300 : 180;
            ctx.fillRect(10, 100, 100 * (state.skills.tornado.timer / maxTimer), 10);
          } else {
            ctx.fillStyle = '#00aaaa';
            ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 1800), 10);
          }
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('TORNADO', 10, 95);
        } else if (loadout.pilot === 'Torque') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          if (state.skills.torqueCopy && state.skills.torqueCopy.timer > 0) {
            ctx.fillStyle = '#ffaa00';
            const maxTimer = (pilotStars >= 5 ? 360 : 300) + (loadout.perks.includes('deterrence') ? 120 : 0);
            ctx.fillRect(10, 100, 100 * (state.skills.torqueCopy.timer / maxTimer), 10);
          } else {
            ctx.fillStyle = '#aa6600';
            ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / 1800), 10);
          }
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('PHANTOM COPY', 10, 95);
        } else if (loadout.pilot === 'Viper') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 100, 100, 10);
          if (state.player.skillActive > 0) {
            ctx.fillStyle = '#00ff00';
            const maxDuration = state.skills.viperMaxSkillActive || 30;
            ctx.fillRect(10, 100, 100 * (state.player.skillActive / maxDuration), 10);
          } else {
            ctx.fillStyle = '#00aa00';
            ctx.fillRect(10, 100, 100 * Math.max(0, 1 - state.player.skillCooldown / getSkillCooldown('Viper', loadout.perks, pilotStars)), 10);
          }
          if (loadout.plane === 'Interceptor' && state.skills.viperStoredSkills && state.skills.viperStoredSkills > 0) {
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(10, 112, 100, 4); // Show stored skill
          }
          if (loadout.plane === 'Genesis' && state.skills.viperGenesisBonus && state.skills.viperGenesisBonus > 0) {
            ctx.fillStyle = '#00ffff';
            ctx.fillRect(10, 112, 100 * (state.skills.viperGenesisBonus / 30), 4); // Show bonus invuln
            ctx.fillStyle = '#fff';
            ctx.font = '8px monospace';
            ctx.fillText(`+${(state.skills.viperGenesisBonus / 60).toFixed(1)}s INVULN`, 10, 124);
          }
          ctx.fillStyle = '#fff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('BARREL ROLL', 10, 95);
        }
        
        if (loadout.plane === 'Shredder') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 125, 100, 5);
          ctx.fillStyle = '#00ffff';
          ctx.fillRect(10, 125, 100 * Math.min(1, (state.skills.kineticMeter || 0) / 180), 5);
          ctx.fillStyle = '#fff';
          ctx.font = '8px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('KINETIC METER', 10, 120);
        } else if (loadout.plane === 'Beta') {
          ctx.fillStyle = '#444';
          ctx.fillRect(10, 125, 100, 5);
          ctx.fillStyle = '#00ffff';
          ctx.fillRect(10, 125, 100 * (state.player.momentum || 0), 5);
          ctx.fillStyle = '#fff';
          ctx.font = '8px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('MOMENTUM', 10, 120);
        }
        
        ctx.fillStyle = '#fff';
        ctx.font = '16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`LVL: ${state.level}`, 10, 150);
        if (!isBossRush) {
          ctx.fillText(`STAGE: ${state.stage}`, 10, 170);
        }
        
        ctx.textAlign = 'right';
        ctx.font = '20px monospace';
        if (state.skills.phoenixHearts > 0) {
          const phoenixHeartsStr = '🔥'.repeat(state.skills.phoenixHearts);
          const livesStr = `LIVES: ${'♥'.repeat(state.lives)}`;
          ctx.fillStyle = '#ff8800';
          ctx.fillText(phoenixHeartsStr, 590, 80);
          ctx.fillStyle = '#fff';
          ctx.fillText(livesStr, 590 - ctx.measureText(phoenixHeartsStr).width, 80);
        } else {
          ctx.fillStyle = '#fff';
          ctx.fillText(`LIVES: ${'♥'.repeat(state.lives)}`, 590, 80);
        }
        if (state.skills.armor > 0) {
          ctx.fillStyle = '#aaaaaa';
          ctx.fillText(`ARMOR: ${'🛡'.repeat(state.skills.armor)}`, 590, 110);
        }

        // Perk Visual Indicators
        let perkY = state.skills.armor > 0 ? 140 : 110;
        if (loadout.perks.includes('untouchable_arsenal')) {
          ctx.fillStyle = '#ff00ff';
          ctx.font = '16px monospace';
          ctx.fillText(`UNTOUCHABLE: ${'★'.repeat(state.perkState.untouchableStacks)}${'☆'.repeat(3 - state.perkState.untouchableStacks)}`, 590, perkY);
          perkY += 30;
        } else if (loadout.perks.includes('daredevils_thrill') && state.perkState.daredevilTimer > 0) {
          ctx.fillStyle = '#ff8800';
          ctx.font = '16px monospace';
          ctx.fillText(`DAREDEVIL ACTIVE!`, 590, perkY);
          perkY += 30;
        } else if (loadout.perks.includes('last_stand') && state.perkState.lastStandActive) {
          ctx.fillStyle = '#ff0000';
          ctx.font = '16px monospace';
          ctx.fillText(`LAST STAND ACTIVE!`, 590, perkY);
          perkY += 30;
        } else if (loadout.perks.includes('momentum_saws') && loadout.plane === 'Shredder') {
          ctx.fillStyle = '#ff4400';
          ctx.font = '16px monospace';
          ctx.fillText(`SAW POWER: +${state.perkState.sawKills * 5}%`, 590, perkY);
          perkY += 30;
        } else if (loadout.perks.includes('event_horizon') && loadout.pilot === 'Berto' && state.perkState.eventHorizonBoost > 0) {
          ctx.fillStyle = '#aa00ff';
          ctx.font = '16px monospace';
          ctx.fillText(`EVENT HORIZON: +${Math.round(state.perkState.eventHorizonBoost * 100)}% DMG`, 590, perkY);
          perkY += 30;
        }

        if (isBossRush) {
          ctx.fillStyle = '#fff';
          ctx.font = '16px monospace';
          ctx.textAlign = 'right';
          const elapsed = (Date.now() - (state.bossRushStartTime || 0)) / 1000;
          ctx.fillText(`TIME: ${elapsed.toFixed(2)}s`, 590, perkY);
          const maxBosses = isBossRush ? 5 : BOSS_SEQUENCE.length;
          ctx.fillText(`BOSS: ${state.bossRushIndex + 1}/${maxBosses}`, 590, perkY + 25);
        } else if (isEndless) {
          ctx.fillStyle = '#fff';
          ctx.font = '16px monospace';
          ctx.textAlign = 'right';
          const mins = Math.floor(state.endlessTime / 3600);
          const secs = Math.floor((state.endlessTime % 3600) / 60);
          ctx.fillText(`TIME: ${mins}:${secs.toString().padStart(2, '0')}`, 590, perkY);
          ctx.fillText(`BOSS: ${state.bossRushIndex}`, 590, perkY + 25);
        } else if (state.status === 'PLAYING') {
          const progress = Math.min(1, state.frame / 7200);
          ctx.fillStyle = '#444';
          ctx.fillRect(575, 100, 10, 600);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(575, 100 + 600 * (1 - progress), 10, 600 * progress);
          
          ctx.fillStyle = '#ff0000';
          ctx.fillRect(570, 90, 20, 10);
          
          ctx.fillStyle = '#00ffff';
          ctx.fillRect(570, 100 + 600 * (1 - progress) - 5, 20, 10);
        }

        if ((state.status === 'BOSS_FIGHT' || isSandbox) && state.boss) {
          if (state.boss.isTwin && state.boss.maxHp2 !== undefined && state.boss.hp2 !== undefined) {
            ctx.fillStyle = '#440000';
            ctx.fillRect(100, 40, 400, 12);
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(100, 40, 400 * Math.max(0, state.boss.hp / state.boss.maxHp), 12);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.ceil(Math.max(0, state.boss.hp))} / ${state.boss.maxHp}`, 300, 49);
            
            ctx.fillStyle = '#440000';
            ctx.fillRect(100, 56, 400, 12);
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(100, 56, 400 * Math.max(0, state.boss.hp2 / state.boss.maxHp2), 12);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.ceil(Math.max(0, state.boss.hp2))} / ${state.boss.maxHp2}`, 300, 65);
          } else {
            ctx.fillStyle = '#440000';
            ctx.fillRect(100, 45, 400, 16);
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(100, 45, 400 * Math.max(0, state.boss.hp / state.boss.maxHp), 16);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.ceil(Math.max(0, state.boss.hp))} / ${state.boss.maxHp}`, 300, 57);
          }
          
          ctx.fillStyle = '#fff';
          ctx.font = '12px monospace';
          ctx.textAlign = 'center';
          let bossName = 'ANCIENT DRAGON';
          if (state.boss.type2 === 'standard' && state.boss.type === 'corsair') {
            bossName = 'CORSAIR & ANCIENT DRAGON';
          } else if (state.boss.type === 'standard') {
            bossName = state.boss.isTwin ? 'TWIN DRAGONS' : 'ANCIENT DRAGON';
          } else if (state.boss.isTwin) {
            bossName = `TWIN ${state.boss.type.toUpperCase()}S`;
          } else {
            bossName = state.boss.type.toUpperCase();
          }
          ctx.fillText(isBossRush ? `BOSS RUSH - ${bossName}` : `STAGE ${state.stage} - ${bossName}`, 300, 45);
        }

      ctx.textAlign = 'center';
      if (state.status === 'BOSS_WARNING') {
        const flicker = Math.floor(Date.now() / 200) % 2 === 0;
        ctx.fillStyle = flicker ? 'rgba(255, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 80px monospace';
        const warningY = 350 + Math.sin(state.frame * 0.2) * 10;
        ctx.fillText('WARNING', 300, warningY);
        
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 4;
        ctx.strokeRect(40, warningY - 70, 520, 100);

        ctx.font = 'bold 24px monospace';
        ctx.fillStyle = '#fff';
        ctx.fillText(`BOSS APPROACHING`, 300, warningY + 80);
        
        // Animated lines (lessened)
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
        for (let i = 0; i < 5; i++) {
          const ly = warningY - 100 - i * 30;
          ctx.moveTo(0, ly);
          ctx.lineTo(600, ly);
          const ly2 = warningY + 130 + i * 30;
          ctx.moveTo(0, ly2);
          ctx.lineTo(600, ly2);
        }
        ctx.stroke();
      } else if (state.status === 'STAGE_CLEAR') {
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold 40px monospace';
        ctx.fillText('STAGE CLEAR', 300, 350);
        ctx.fillStyle = '#fff';
        ctx.font = '20px monospace';
        if (state.stage < 5) {
          ctx.fillText('PREPARING NEXT STAGE...', 300, 400);
        } else {
          ctx.fillText('WORLD CLEAR!', 300, 400);
        }
      } else if (state.status === 'GAMEOVER') {
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 50px monospace';
        ctx.fillText('GAME OVER', 300, 350);
        ctx.fillStyle = '#fff';
        ctx.font = '20px monospace';
        ctx.fillText(`SCORE: ${state.score}`, 300, 400);
        ctx.fillStyle = '#fbbf24'; // yellow-400
        ctx.fillText(`COINS EARNED: +${Math.floor(state.score / 10)}`, 300, 430);
        if (state.intelDropped > 0) {
          ctx.fillStyle = '#00ffff'; // cyan-400
          ctx.fillText(`INTEL EARNED: +${state.intelDropped}`, 300, 460);
          ctx.fillStyle = '#fff';
          ctx.fillText(settingsRef.current.controlType === 'MOUSE_TOUCH' ? 'TAP TO RETURN TO MENU' : 'PRESS ENTER TO RETURN TO MENU', 300, 500);
        } else {
          ctx.fillStyle = '#fff';
          ctx.fillText(settingsRef.current.controlType === 'MOUSE_TOUCH' ? 'TAP TO RETURN TO MENU' : 'PRESS ENTER TO RETURN TO MENU', 300, 470);
        }
      } else if (state.status === 'VICTORY') {
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold 50px monospace';
        ctx.fillText('VICTORY', 300, 350);
        ctx.fillStyle = '#fff';
        ctx.font = '20px monospace';
        if (isBossRush) {
          ctx.fillText(`BOSS RUSH COMPLETE!`, 300, 400);
          ctx.fillText(`FINAL TIME: ${state.bossRushTime?.toFixed(2)}s`, 300, 430);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(`COINS EARNED: +${Math.floor(state.score / 10)}`, 300, 460);
          if (state.intelDropped > 0) {
            ctx.fillStyle = '#00ffff';
            ctx.fillText(`INTEL EARNED: +${state.intelDropped}`, 300, 490);
            ctx.fillStyle = '#fff';
            ctx.fillText(settingsRef.current.controlType === 'MOUSE_TOUCH' ? 'TAP TO RETURN TO MENU' : 'PRESS ENTER TO RETURN TO MENU', 300, 530);
          } else {
            ctx.fillStyle = '#fff';
            ctx.fillText(settingsRef.current.controlType === 'MOUSE_TOUCH' ? 'TAP TO RETURN TO MENU' : 'PRESS ENTER TO RETURN TO MENU', 300, 500);
          }
        } else {
          ctx.fillText(`FINAL SCORE: ${state.score}`, 300, 400);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(`COINS EARNED: +${Math.floor(state.score / 10)}`, 300, 430);
          if (state.intelDropped > 0) {
            ctx.fillStyle = '#00ffff';
            ctx.fillText(`INTEL EARNED: +${state.intelDropped}`, 300, 460);
            ctx.fillStyle = '#fff';
            ctx.fillText(settingsRef.current.controlType === 'MOUSE_TOUCH' ? 'TAP TO RETURN TO MENU' : 'PRESS ENTER TO RETURN TO MENU', 300, 500);
          } else {
            ctx.fillStyle = '#fff';
            ctx.fillText(settingsRef.current.controlType === 'MOUSE_TOUCH' ? 'TAP TO RETURN TO MENU' : 'PRESS ENTER TO RETURN TO MENU', 300, 470);
          }
        }
      } else if (state.status === 'LEVEL_UP') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = state.levelUpSource === 'PHOENIX' ? '#ff8800' : '#ffff00';
        ctx.font = 'bold 40px monospace';
        ctx.fillText(state.levelUpSource === 'PHOENIX' ? 'PHOENIX REBIRTH!' : 'LEVEL UP!', 300, 150);
        ctx.font = '20px monospace';
        ctx.fillText(state.levelUpSource === 'PHOENIX' ? 'PHOENIX PROTOCOL ACTIVATED' : `CHOOSE A SKILL (${state.skillsToChoose} REMAINING)`, 300, 200);

        state.levelUpOptions.forEach((skill, index) => {
          const isSelected = state.selectedSkillIndex === index;
          const isAnimating = state.skillAnimationTimer !== undefined && state.skillAnimationTimer > 0;
          
          if (isAnimating && !isSelected) return; // Hide unselected skills during animation

          const y = state.levelUpSource === 'PHOENIX' ? 350 : 280 + index * 120;
          
          ctx.save();
          
          if (isSelected && isAnimating) {
            const progress = 1 - (state.skillAnimationTimer! / 30);
            const scale = 1 + progress * 0.1; // Scale up to 1.1x
            
            ctx.translate(300, y + 50);
            ctx.scale(scale, scale);
            ctx.translate(-300, -(y + 50));
            
            if (Math.floor(progress * 15) % 2 === 0) {
              ctx.globalAlpha = 0.7;
            }
          }

          ctx.fillStyle = '#222';
          ctx.strokeStyle = '#fff';
          if (skill.rarity === 'Common') ctx.strokeStyle = '#aaa';
          if (skill.rarity === 'Uncommon') ctx.strokeStyle = '#00ff00';
          if (skill.rarity === 'Rare') ctx.strokeStyle = '#0088ff';
          if (skill.rarity === 'Epic') ctx.strokeStyle = '#aa00ff';
          if (skill.rarity === 'Mythical') ctx.strokeStyle = '#ff8800';
          
          if (isSelected && isAnimating) {
            ctx.fillStyle = ctx.strokeStyle;
            ctx.strokeStyle = '#fff';
          }

          ctx.lineWidth = 2;
          ctx.fillRect(100, y, 400, 100);
          ctx.strokeRect(100, y, 400, 100);

          ctx.fillStyle = (isSelected && isAnimating) ? '#000' : ctx.strokeStyle;
          ctx.font = 'bold 20px monospace';
          ctx.textAlign = 'left';
          
          const getSkillEmoji = (id: string) => {
            switch (id) {
              case 'vitality': return '❤️';
              case 'phoenix_protocol': return '🔥';
            case 'phoenix_protocol_plus': return '🔥';
              case 'armor_plating':
              case 'heavy_plating':
              case 'deflector_shield': return '🛡️';
              case 'quick_loader':
              case 'lightweight_alloy':
              case 'sturdy_wings': return '💨';
              case 'sharp_shooter':
              case 'sniper_focus': return '🎯';
              case 'heavy_caliber':
              case 'shrapnel': return '💥';
              case 'frost_bullets': return '❄️';
              case 'chain_lightning':
              case 'overload': return '⚡';
              case 'vampiric_rounds':
              case 'leech_seed': return '🩸';
              case 'lucky_charm':
              case 'divine_intervention': return '🌟';
              case 'unstable_core':
              case 'chain_reaction': return '💣';
              case 'scrap_magnet': return '🧲';
              case 'death_mark': return '💀';
              default: return '✨';
            }
          };
          
          ctx.fillText(`${getSkillEmoji(skill.id)} ${skill.name}`, 120, y + 30);
          
          ctx.fillStyle = (isSelected && isAnimating) ? '#222' : '#ccc';
          ctx.font = '14px monospace';
          
          // Simple word wrap for description
          const words = skill.desc.split(' ');
          let line = '';
          let lineY = y + 55;
          for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;
            if (testWidth > 360 && n > 0) {
              ctx.fillText(line, 120, lineY);
              line = words[n] + ' ';
              lineY += 20;
            } else {
              line = testLine;
            }
          }
          ctx.fillText(line, 120, lineY);
          
          ctx.fillStyle = (isSelected && isAnimating) ? '#000' : '#fff';
          ctx.font = 'bold 16px monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`PRESS ${index + 1}`, 480, y + 85);
          
          if (loadout.perks.includes('mass_production') && loadout.plane === 'Interceptor' && skill.rarity !== 'Mythical' && !state.perkState.massProductionUsed[skill.rarity]) {
            ctx.fillStyle = '#ffaa00';
            ctx.font = 'bold 20px monospace';
            ctx.fillText('x2', 480, y + 30);
          }
          
          ctx.restore();
        });

        if (state.perkState.rerolls > 0) {
          ctx.fillStyle = '#222';
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.fillRect(250, 650, 100, 40);
          ctx.strokeRect(250, 650, 100, 40);
          
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 16px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('REROLL (R)', 300, 675);
        }

        // Draw particles on top of LEVEL_UP UI
        state.particles.forEach(p => {
          if (!(p as any).isShockwave && !(p as any).isLightning && !p.text && !p.isFire) {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life / p.maxLife;
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }
        });
        ctx.globalAlpha = 1;
      }

      if (state.status === 'PLAYING' || state.status === 'BOSS_FIGHT' || state.status === 'BOSS_WARNING') {
        // Draw Skill Button
        if (settingsRef.current.controlType === 'MOUSE_TOUCH') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          ctx.beginPath();
          ctx.arc(520, 720, 40, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#888';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          ctx.fillStyle = '#fff';
          ctx.font = '16px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SKILL', 520, 725);
          
          if (state.player.skillCooldown > 0) {
            let maxCooldown = getSkillCooldown(loadout.pilot, loadout.perks, pilotStars);

            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.beginPath();
            ctx.moveTo(520, 720);
            ctx.arc(520, 720, 40, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (state.player.skillCooldown / maxCooldown)));
            ctx.fill();
          }

          if (planeTalent >= 5 && loadout.plane === 'Hive') {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.beginPath();
            ctx.arc(420, 720, 30, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#888';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            ctx.fillStyle = '#fff';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('FORM', 420, 715);
            ctx.fillText('SHIFT', 420, 730);

            if ((state.skills.hiveFormationCooldown || 0) > 0) {
              let maxCooldown = 900;
              ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
              ctx.beginPath();
              ctx.moveTo(420, 720);
              ctx.arc(420, 720, 30, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (state.skills.hiveFormationCooldown! / maxCooldown)));
              ctx.fill();
            }
          }
        }

        // Draw Pause Button
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(530, 10, 60, 40);
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 2;
        ctx.strokeRect(530, 10, 60, 40);
        
        ctx.fillStyle = '#fff';
        ctx.font = '16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('||', 560, 35);
      }

      ctx.restore();
    };

    let animationFrameId: number;
    let lastTime = performance.now();
    const frameDuration = 1000 / 60; // 60 FPS
    let accumulator = 0;

    const loop = (time: number) => {
      animationFrameId = requestAnimationFrame(loop);

      if (!isPausedRef.current) {
        const deltaTime = time - lastTime;
        accumulator += deltaTime;

        // Cap accumulator to prevent spiral of death if tab is inactive
        if (accumulator > 200) accumulator = 200;

        let updated = false;
        while (accumulator >= frameDuration) {
          update();
          accumulator -= frameDuration;
          updated = true;
        }

        if (updated) {
          gameStateRef.current = state;
          draw();
        }
      } else {
        // When paused, just draw the paused state
        gameStateRef.current = state;
        draw();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      lastTime = time;
    };
    animationFrameId = requestAnimationFrame(loop);

    return () => {
      audioManager.stopBGM();
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (canvas) {
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
      }
    };
  }, [setScreen, loadout, isLoading]);

  const currentPilot = PILOTS.find(p => p.id === loadout.pilot) || PILOTS[0];
  const currentPlane = PLANES.find(p => p.id === loadout.plane) || PLANES[0];

  return (
    <div className="relative w-full h-[100dvh] max-w-[600px] max-h-[800px] flex items-center justify-center bg-black">
      {isLoading && (
        <div 
          className="absolute inset-0 z-[10000] flex flex-col items-center justify-center bg-[#05020a] border-4 border-neutral-700 p-8 overflow-hidden"
          onDoubleClick={() => {
            setIsLoading(false);
            setLoadingTimeLeft(0);
          }}
        >
          
          {/* Animation Container */}
          <div className="relative w-full h-64 mb-8 flex items-center justify-center">
            {/* Plane */}
            <motion.div
              className="absolute z-10"
              initial={{ y: 0 }}
              animate={{ 
                y: [0, -5, 0, -5, 0, 20, -800],
              }}
              transition={{ 
                duration: 5, 
                times: [0, 0.2, 0.4, 0.5, 0.6, 0.7, 1],
                ease: "easeInOut"
              }}
            >
              <Sprite sprite={currentPlane.sprite} scale={4} className={currentPlane.color} />
            </motion.div>

            {/* Pilot */}
            <motion.div
              className="absolute z-20"
              initial={{ x: -150, y: 30, opacity: 1 }}
              animate={{ 
                x: [-150, -112.5, -75, -37.5, 0, 0],
                y: [30, 25, 30, 25, 30, 30],
                opacity: [1, 1, 1, 1, 1, 0]
              }}
              transition={{ 
                duration: 2.5, 
                times: [0, 0.2, 0.4, 0.6, 0.8, 1],
                ease: "linear"
              }}
            >
              <Sprite sprite={currentPilot.sprite} scale={2} />
            </motion.div>
          </div>

          <div className="text-4xl font-black text-white uppercase tracking-widest mb-8 animate-pulse z-30">
            Loading
          </div>
          
          {/* Cooler Loading Bar */}
          <div className="relative w-64 h-4 bg-neutral-900/80 border border-cyan-900/50 rounded-sm overflow-hidden mb-12 z-30 skew-x-[-20deg] backdrop-blur-sm">
            {/* Grid background for the empty bar */}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,transparent_90%,rgba(34,211,238,0.1)_100%)] bg-[length:10px_100%]" />
            
            {/* The actual progress fill */}
            <motion.div 
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-900 via-cyan-500 to-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 5, ease: "linear" }}
            />
            
            {/* Scanning highlight */}
            <motion.div
              className="absolute top-0 bottom-0 w-12 bg-gradient-to-r from-transparent via-white to-transparent opacity-70 mix-blend-overlay"
              initial={{ left: "-20%" }}
              animate={{ left: "120%" }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </div>

          <div className="text-center max-w-sm z-30">
            <div className="text-yellow-400 font-bold uppercase tracking-widest text-xs mb-2">Tip</div>
            <div className="text-neutral-300 text-sm leading-relaxed">{currentTip}</div>
          </div>
        </div>
      )}
      {localRipples.map(ripple => (
        <div
          key={ripple.id}
          className="pointer-events-none fixed z-[9999] rounded-full animate-ripple flex items-center justify-center border-solid"
          style={{
            left: ripple.x,
            top: ripple.y,
            transform: 'translate(-50%, -50%)',
            borderColor: '#00ffff'
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full opacity-80" style={{ backgroundColor: '#00ffff' }} />
        </div>
      ))}
      <canvas
        ref={canvasRef}
        width={600}
        height={800}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full max-h-[100dvh] aspect-[3/4] object-contain border-4 border-neutral-700 shadow-[0_0_50px_rgba(0,0,0,0.8)] bg-[#1a0b2e]"
        style={{ imageRendering: 'pixelated', touchAction: 'none' }}
      />
      
      {isSandbox && !isPaused && gameStateRef.current && (
        <div className="absolute top-20 right-4 flex flex-col gap-2 z-10">
          <button
            className={`px-3 py-2 rounded text-xs font-bold border ${sandboxModeUI === 'BOSS' ? 'bg-red-900/80 border-red-500 text-white' : 'bg-neutral-800/80 border-neutral-600 text-neutral-400'}`}
            onClick={() => { 
              if (gameStateRef.current) gameStateRef.current.sandboxMode = 'BOSS'; 
              setSandboxModeUI('BOSS');
            }}
          >
            BOSS DUMMY
          </button>
          <button
            className={`px-3 py-2 rounded text-xs font-bold border ${sandboxModeUI === 'ENEMY' ? 'bg-blue-900/80 border-blue-500 text-white' : 'bg-neutral-800/80 border-neutral-600 text-neutral-400'}`}
            onClick={() => { 
              if (gameStateRef.current) {
                gameStateRef.current.sandboxMode = 'ENEMY';
                gameStateRef.current.enemies.push({
                  id: Math.random(),
                  x: 50 + Math.random() * 500,
                  y: 50 + Math.random() * 150,
                  type: 'heavy', hp: 999999999, maxHp: 999999999, vx: 0, vy: 0, timer: 0, sizeScale: 1.5, isPowerup: false
                });
              }
              setSandboxModeUI('ENEMY');
            }}
          >
            ENEMY DUMMY
          </button>
          <button
            className={`px-3 py-2 rounded text-xs font-bold border bg-neutral-800/80 border-neutral-600 text-neutral-400`}
            onClick={() => { 
              if (gameStateRef.current) gameStateRef.current.powerups.allies++; 
            }}
          >
            +1 ALLY
          </button>
          <button
            className={`px-3 py-2 rounded text-xs font-bold border ${sandboxModeUI === 'NONE' ? 'bg-neutral-700/80 border-neutral-400 text-white' : 'bg-neutral-800/80 border-neutral-600 text-neutral-400'}`}
            onClick={() => { 
              if (gameStateRef.current) gameStateRef.current.sandboxMode = 'NONE'; 
              setSandboxModeUI('NONE');
            }}
          >
            CLEAR
          </button>
          <div className="h-px bg-neutral-600 my-1" />
          <button
            className="px-3 py-2 rounded text-xs font-bold border bg-neutral-800/80 border-neutral-600 text-yellow-400 hover:bg-neutral-700/80"
            onClick={() => {
              if (gameStateRef.current) {
                gameStateRef.current.level++;
                if (gameStateRef.current.status !== 'LEVEL_UP') {
                  gameStateRef.current.previousStatus = gameStateRef.current.status;
                  gameStateRef.current.skillsToChoose = 1;
                } else {
                  gameStateRef.current.skillsToChoose++;
                }
                gameStateRef.current.status = 'LEVEL_UP';
                gameStateRef.current.levelUpSource = 'LEVEL';
                gameStateRef.current.levelUpOptions = getSkillOptions(gameStateRef.current.level, loadout, 3, undefined, gameStateRef.current.perkState, pilotStars);
              }
            }}
          >
            LEVEL UP
          </button>
          <button
            className="px-3 py-2 rounded text-xs font-bold border bg-neutral-800/80 border-neutral-600 text-green-400 hover:bg-neutral-700/80"
            onClick={() => {
              if (gameStateRef.current) {
                gameStateRef.current.stats.multishot++;
              }
            }}
          >
            +1 MULTISHOT
          </button>
        </div>
      )}

      {loadout.pilot === 'Torque' && loadout.plane === 'Beta' && !isPaused && !showAnvil && (
        <button
          className="absolute top-20 right-4 w-12 h-12 bg-neutral-800/80 border-2 border-neutral-600 rounded-lg flex items-center justify-center z-10 hover:border-yellow-400 backdrop-blur-sm"
          onClick={() => {
            setShowAnvil(true);
            setIsPaused(true);
          }}
        >
          <span className="text-2xl">🔨</span>
        </button>
      )}

      {showAnvil && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-start overflow-y-auto bg-black/80 backdrop-blur-sm p-4 pt-16 pb-8">
          <h2 className="text-4xl font-bold text-yellow-400 mb-2 tracking-widest shrink-0">ANVIL</h2>
          <p className="text-neutral-300 mb-8 text-center max-w-md shrink-0">
            Drag and drop 2 skills of the same rarity to forge a random skill of the next rarity.
          </p>
          
          <div className="flex gap-8 mb-12 shrink-0">
            <div 
              className={`w-24 h-24 border-4 ${anvilSlot1 ? 'border-yellow-400 bg-neutral-800' : 'border-neutral-600 border-dashed bg-neutral-900/50'} rounded-xl flex items-center justify-center relative`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedSkill) {
                  setAnvilSlot1(draggedSkill.skill);
                  if (anvilSlot2 && anvilSlot2.id === draggedSkill.skill.id) {
                    setAnvilSlot2(null);
                  }
                }
              }}
            >
              {anvilSlot1 ? (
                <div 
                  className="w-full h-full flex items-center justify-center text-center p-2 text-xs font-bold text-white cursor-pointer"
                  onClick={() => setAnvilSlot1(null)}
                >
                  {anvilSlot1.name}
                </div>
              ) : (
                <span className="text-neutral-500 font-bold">SLOT 1</span>
              )}
            </div>
            
            <div className="flex items-center justify-center text-4xl text-neutral-500 font-bold">+</div>
            
            <div 
              className={`w-24 h-24 border-4 ${anvilSlot2 ? 'border-yellow-400 bg-neutral-800' : 'border-neutral-600 border-dashed bg-neutral-900/50'} rounded-xl flex items-center justify-center relative`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedSkill) {
                  setAnvilSlot2(draggedSkill.skill);
                  if (anvilSlot1 && anvilSlot1.id === draggedSkill.skill.id) {
                    setAnvilSlot1(null);
                  }
                }
              }}
            >
              {anvilSlot2 ? (
                <div 
                  className="w-full h-full flex items-center justify-center text-center p-2 text-xs font-bold text-white cursor-pointer"
                  onClick={() => setAnvilSlot2(null)}
                >
                  {anvilSlot2.name}
                </div>
              ) : (
                <span className="text-neutral-500 font-bold">SLOT 2</span>
              )}
            </div>
          </div>
          
          <button
            disabled={!anvilSlot1 || !anvilSlot2 || anvilSlot1.rarity !== anvilSlot2.rarity || anvilSlot1.rarity === 'Mythical' || anvilSlot1.rarity === 'Exclusive'}
            onClick={() => {
              if (anvilSlot1 && anvilSlot2 && gameStateRef.current) {
                const rarity = anvilSlot1.rarity;
                const nextRarity = rarity === 'Common' ? 'Uncommon' : rarity === 'Uncommon' ? 'Rare' : rarity === 'Rare' ? 'Epic' : 'Mythical';
                const availableSkills = SKILLS.filter(s => s.rarity === nextRarity);
                if (availableSkills.length > 0) {
                  const newSkill = availableSkills[Math.floor(Math.random() * availableSkills.length)];
                  gameStateRef.current.pendingAnvilForge = {
                    remove: [anvilSlot1.id, anvilSlot2.id],
                    add: newSkill
                  };
                }
                
                setAnvilSlot1(null);
                setAnvilSlot2(null);
              }
            }}
            className="px-8 py-4 bg-yellow-500 text-black font-black text-xl rounded-lg hover:bg-yellow-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-8 shrink-0"
          >
            FORGE
          </button>
          
          <div className="w-full max-w-md bg-neutral-900 border-2 border-neutral-700 rounded-lg p-4 h-64 overflow-y-auto shrink-0">
            <h3 className="text-lg font-bold text-white mb-4">AVAILABLE SKILLS</h3>
            <div className="flex flex-wrap gap-2">
              {(gameStateRef.current?.acquiredSkills || []).map((skill, index) => (
                <div
                  key={`${skill.id}-${index}`}
                  draggable
                  onDragStart={() => setDraggedSkill({skill, index})}
                  onDragEnd={() => setDraggedSkill(null)}
                  className={`px-3 py-2 rounded border border-neutral-600 text-sm font-bold cursor-grab active:cursor-grabbing ${
                    skill.rarity === 'Common' ? 'bg-neutral-600 text-white' :
                    skill.rarity === 'Uncommon' ? 'bg-green-600 text-white' :
                    skill.rarity === 'Rare' ? 'bg-blue-600 text-white' :
                    skill.rarity === 'Epic' ? 'bg-purple-600 text-white' :
                    'bg-yellow-600 text-white'
                  }`}
                >
                  {skill.name}
                </div>
              ))}
              {(!gameStateRef.current?.acquiredSkills || gameStateRef.current.acquiredSkills.length === 0) && (
                <div className="text-neutral-500 italic">No skills acquired yet</div>
              )}
            </div>
          </div>
          
          <button
            onClick={() => {
              setShowAnvil(false);
              setIsPaused(false);
              setAnvilSlot1(null);
              setAnvilSlot2(null);
            }}
            className="absolute top-4 right-4 w-12 h-12 bg-neutral-800 border-2 border-neutral-600 rounded-lg flex items-center justify-center hover:border-red-400 text-white font-bold text-xl"
          >
            X
          </button>
        </div>
      )}
      
      {settings.showOnScreenControls && !isPaused && !showAnvil && (
        <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end pointer-events-none z-10">
          {/* Virtual Joystick */}
          <div 
            className="relative w-36 h-36 pointer-events-auto bg-white/10 rounded-full border-2 border-white/20 backdrop-blur-md touch-none shadow-[0_0_30px_rgba(255,255,255,0.1)]"
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              const rect = e.currentTarget.getBoundingClientRect();
              const ox = rect.left + rect.width / 2;
              const oy = rect.top + rect.height / 2;
              joystickRef.current = { active: true, originX: ox, originY: oy, currentX: e.clientX, currentY: e.clientY, identifier: e.pointerId };
              
              const state = gameStateRef.current;
              if (state) {
                const jdx = e.clientX - ox;
                const jdy = e.clientY - oy;
                const dist = Math.hypot(jdx, jdy);
                if (dist > 10) {
                  const angle = Math.atan2(jdy, jdx);
                  state.keys['ArrowRight'] = Math.abs(angle) < Math.PI * 3/8;
                  state.keys['ArrowLeft'] = Math.abs(angle) > Math.PI * 5/8;
                  state.keys['ArrowDown'] = angle > Math.PI / 8 && angle < Math.PI * 7/8;
                  state.keys['ArrowUp'] = angle < -Math.PI / 8 && angle > -Math.PI * 7/8;
                }
              }
              if (stickRef.current) {
                const dx = Math.max(-40, Math.min(40, e.clientX - ox));
                const dy = Math.max(-40, Math.min(40, e.clientY - oy));
                stickRef.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
              }
            }}
            onPointerMove={(e) => {
              if (joystickRef.current.active && e.pointerId === joystickRef.current.identifier) {
                e.preventDefault();
                joystickRef.current.currentX = e.clientX;
                joystickRef.current.currentY = e.clientY;
                
                const state = gameStateRef.current;
                if (state) {
                  const jdx = e.clientX - joystickRef.current.originX;
                  const jdy = e.clientY - joystickRef.current.originY;
                  const dist = Math.hypot(jdx, jdy);
                  if (dist > 10) {
                    const angle = Math.atan2(jdy, jdx);
                    state.keys['ArrowRight'] = Math.abs(angle) < Math.PI * 3/8;
                    state.keys['ArrowLeft'] = Math.abs(angle) > Math.PI * 5/8;
                    state.keys['ArrowDown'] = angle > Math.PI / 8 && angle < Math.PI * 7/8;
                    state.keys['ArrowUp'] = angle < -Math.PI / 8 && angle > -Math.PI * 7/8;
                  } else {
                    state.keys['ArrowRight'] = false;
                    state.keys['ArrowLeft'] = false;
                    state.keys['ArrowDown'] = false;
                    state.keys['ArrowUp'] = false;
                  }
                }
                if (stickRef.current) {
                  const dx = Math.max(-40, Math.min(40, e.clientX - joystickRef.current.originX));
                  const dy = Math.max(-40, Math.min(40, e.clientY - joystickRef.current.originY));
                  stickRef.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
                }
              }
            }}
            onPointerUp={(e) => {
              if (joystickRef.current.active && e.pointerId === joystickRef.current.identifier) {
                e.preventDefault();
                e.currentTarget.releasePointerCapture(e.pointerId);
                joystickRef.current.active = false;
                const state = gameStateRef.current;
                if (state) {
                  state.keys['ArrowRight'] = false;
                  state.keys['ArrowLeft'] = false;
                  state.keys['ArrowDown'] = false;
                  state.keys['ArrowUp'] = false;
                }
                if (stickRef.current) {
                  stickRef.current.style.transform = `translate(-50%, -50%)`;
                }
              }
            }}
            onPointerCancel={(e) => {
              if (joystickRef.current.active && e.pointerId === joystickRef.current.identifier) {
                e.preventDefault();
                e.currentTarget.releasePointerCapture(e.pointerId);
                joystickRef.current.active = false;
                const state = gameStateRef.current;
                if (state) {
                  state.keys['ArrowRight'] = false;
                  state.keys['ArrowLeft'] = false;
                  state.keys['ArrowDown'] = false;
                  state.keys['ArrowUp'] = false;
                }
                if (stickRef.current) {
                  stickRef.current.style.transform = `translate(-50%, -50%)`;
                }
              }
            }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 rounded-full shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]" />
            <div 
              ref={stickRef}
              className="absolute w-16 h-16 bg-white/80 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.8)] pointer-events-none transition-transform duration-75"
              style={{ left: '50%', top: '50%', transform: `translate(-50%, -50%)` }}
            />
          </div>
          
          {/* Skill Button */}
          <div className="pointer-events-auto flex gap-4">
            {loadout.plane === 'Hive' && (
              <button 
                className="w-20 h-20 bg-blue-500/20 border-2 border-blue-500/40 rounded-full active:bg-blue-500/50 transition-colors flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.2)] backdrop-blur-sm touch-none"
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'FormationButton' })); }}
                onPointerUp={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'FormationButton' })); }}
                onPointerLeave={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'FormationButton' })); }}
              >
                <span className="text-blue-400 font-black tracking-widest text-xs drop-shadow-md text-center leading-tight">FORM<br/>SHIFT</span>
              </button>
            )}
            <button 
              className="w-24 h-24 bg-yellow-500/20 border-2 border-yellow-500/40 rounded-full active:bg-yellow-500/50 transition-colors flex items-center justify-center shadow-[0_0_20px_rgba(234,179,8,0.2)] backdrop-blur-sm touch-none"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'SkillButton' })); }}
              onPointerUp={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'SkillButton' })); }}
              onPointerLeave={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'SkillButton' })); }}
            >
              <span className="text-yellow-400 font-black tracking-widest text-sm drop-shadow-md">SKILL</span>
            </button>
          </div>
        </div>
      )}

      {isPaused && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="w-full max-w-4xl bg-neutral-900/90 border border-cyan-500/30 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="relative py-6 bg-gradient-to-b from-cyan-950/50 to-transparent border-b border-cyan-500/20 flex flex-col items-center shrink-0">
              <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tracking-[0.2em] mb-2">SYSTEM PAUSED</h2>
              <div className="flex items-center gap-4 text-cyan-400/60 font-mono text-sm">
                <span>STAGE {gameStateRef.current?.stage || 1}</span>
                <span>•</span>
                <span>LEVEL {gameStateRef.current?.level || 1}</span>
                <span>•</span>
                <span>SCORE: {gameStateRef.current?.score || 0}</span>
              </div>
            </div>

            {/* Content */}
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              
              {/* Left Column: Actions */}
              <div className="w-full md:w-1/3 p-6 flex flex-col gap-4 border-b md:border-b-0 md:border-r border-cyan-500/20 bg-neutral-950/50 shrink-0 overflow-y-auto">
                <button
                  onClick={() => setIsPaused(false)}
                  className="group relative w-full flex items-center justify-center gap-3 px-6 py-4 bg-cyan-600/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-xl transition-all overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/0 via-cyan-400/10 to-cyan-400/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <Play size={20} className="text-cyan-400" />
                  <span className="text-lg font-bold text-cyan-100 tracking-wider">RESUME</span>
                </button>

                <button
                  onClick={() => {
                    if (setShowSettings) {
                      setShowSettings(true);
                    } else {
                      setScreen('SETTINGS');
                    }
                  }}
                  className="group w-full flex items-center justify-center gap-3 px-6 py-4 bg-neutral-800/50 hover:bg-neutral-700/50 border border-neutral-600 rounded-xl transition-all"
                >
                  <Settings size={20} className="text-neutral-400 group-hover:text-white transition-colors" />
                  <span className="text-lg font-bold text-neutral-300 group-hover:text-white tracking-wider transition-colors">SETTINGS</span>
                </button>

                <button
                  onClick={() => {
                    if (onRunEnd && gameStateRef.current) onRunEnd(gameStateRef.current.score, gameStateRef.current.intelDropped, false);
                    setScreen('MENU');
                  }}
                  className="group w-full flex items-center justify-center gap-3 px-6 py-4 bg-red-950/30 hover:bg-red-900/40 border border-red-900/50 hover:border-red-500/50 rounded-xl transition-all mt-auto"
                >
                  <LogOut size={20} className="text-red-500 group-hover:text-red-400 transition-colors" />
                  <span className="text-lg font-bold text-red-400 group-hover:text-red-300 tracking-wider transition-colors">ABORT MISSION</span>
                </button>
              </div>

              {/* Right Column: Stats & Loadout */}
              <div className="w-full md:w-2/3 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
                
                {/* Skills */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Zap size={18} className="text-yellow-400" />
                    <h3 className="text-lg font-bold text-yellow-400 tracking-widest">ACQUIRED SKILLS</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(!gameStateRef.current?.acquiredSkills || gameStateRef.current.acquiredSkills.length === 0) ? (
                      <div className="w-full p-4 border border-dashed border-neutral-700 rounded-lg text-center text-neutral-500 font-mono text-sm">
                        No skills acquired yet
                      </div>
                    ) : (
                      Object.entries(
                        (gameStateRef.current?.acquiredSkills || []).reduce((acc, skill) => {
                          acc[skill.id] = acc[skill.id] || { ...skill, count: 0 };
                          acc[skill.id].count++;
                          return acc;
                        }, {} as Record<string, Skill & { count: number }>)
                      ).map(([id, skill]: [string, any]) => (
                        <div key={id} className="group relative flex items-center gap-2 bg-neutral-800/80 hover:bg-neutral-700 border border-neutral-600 hover:border-yellow-500/50 px-3 py-1.5 rounded-lg transition-colors cursor-help">
                          <span className="text-sm font-medium text-neutral-200">{skill.name}</span>
                          {skill.count > 1 && (
                            <span className="bg-yellow-500/20 text-yellow-400 text-xs font-bold px-1.5 py-0.5 rounded">x{skill.count}</span>
                          )}
                          
                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-neutral-900 border border-neutral-700 rounded shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 pointer-events-none">
                            <p className="text-xs text-neutral-300">{skill.desc}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Loadout */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Shield size={18} className="text-blue-400" />
                    <h3 className="text-lg font-bold text-blue-400 tracking-widest">ACTIVE LOADOUT</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Pilot */}
                    <div className="bg-neutral-800/50 border border-neutral-700 rounded-xl p-4">
                      <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3 flex justify-between items-center">
                        <span>Pilot: {loadout.pilot}</span>
                        <Star size={12} className="text-yellow-500" />
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded bg-neutral-700 flex items-center justify-center shrink-0">
                          <Sprite sprite={PILOTS.find(p => p.id === loadout.pilot)?.sprite || SPRITES.player} scale={2} />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white mb-1">{PILOTS.find(p => p.id === loadout.pilot)?.skill?.name || 'Unknown'}</div>
                          <div className="text-xs text-neutral-400 leading-relaxed">{PILOTS.find(p => p.id === loadout.pilot)?.skill?.description || 'No description available.'}</div>
                        </div>
                      </div>
                    </div>

                    {/* Plane */}
                    <div className="bg-neutral-800/50 border border-neutral-700 rounded-xl p-4">
                      <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3 flex justify-between items-center">
                        <span>Ship: {loadout.plane}</span>
                        <Crosshair size={12} className="text-cyan-500" />
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded bg-neutral-700 flex items-center justify-center shrink-0">
                          <Sprite sprite={PLANES.find(p => p.name === loadout.plane)?.sprite || SPRITES.player} scale={2} />
                        </div>
                        <div className="flex-1">
                           <div className="text-sm font-bold text-white mb-1">Stats Overview</div>
                           <div className="grid grid-cols-2 gap-1 text-xs text-neutral-400">
                             <div>HP: {gameStateRef.current?.stats?.maxHealth || 0}</div>
                             <div>ATK: {gameStateRef.current?.stats?.damage?.toFixed(1) || 0}</div>
                             <div>SPD: {gameStateRef.current?.stats?.moveSpeed?.toFixed(1) || 0}</div>
                             <div>CRT: {((gameStateRef.current?.stats?.criticalChance || 0) * 100).toFixed(0)}%</div>
                           </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Perks */}
                  {loadout.perks && loadout.perks.length > 0 && (
                    <div className="mt-4">
                      <div className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">Equipped Perks</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(loadout.perks || []).map(perkId => {
                          const perk = PERKS.find(p => p.id === perkId);
                          if (!perk) return null;
                          return (
                            <div key={perkId} className="bg-neutral-800/30 border border-neutral-700/50 rounded-lg p-3 flex items-start gap-3">
                              <div className="mt-0.5 text-neutral-500"><Info size={14} /></div>
                              <div>
                                <div className="text-sm font-bold text-neutral-200">{perk.name}</div>
                                <div className="text-xs text-neutral-400 mt-0.5">{perk.desc}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
