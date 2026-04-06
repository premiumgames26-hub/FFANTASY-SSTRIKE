export type ScreenState = 'INTRO' | 'MENU' | 'CAMPAIGN' | 'MAP' | 'GAME' | 'LOADOUT' | 'SETTINGS' | 'MANUAL' | 'BOSS_RUSH' | 'WORLD_SELECT' | 'SHOP' | 'ENDLESS' | 'PATCH_NOTES' | 'ENEMY_ROSTER' | 'GACHA' | 'INVENTORY' | 'SANDBOX' | 'CREDITS';

export type PlaneStats = {
  name: string;
  damage: number;
  bulletSpeed: number;
  bulletDistance: number;
  bulletSize: number;
  criticalChance: number; // max 0.6
  fireRate: number; // frames between shots
  spreadAngle: number;
  multishot: number; // max 5
  moveSpeed: number;
  hitboxScale: number;
  collectionRadius: number;
  maxHealth: number;
  evasion: number; // max 0.4
  description: string;
};

export type PilotStats = {
  name: string;
  skillName: string;
  skillDesc: string;
};

export type ControlType = 'MOUSE_TOUCH' | 'KEYS';

export type AppSettings = {
  controlType: ControlType;
  showOnScreenControls?: boolean;
  showMapScrollButtons?: boolean;
  devOptions: {
    openAllStages: boolean;
    unlockWorld2AndGauntlet2: boolean;
    unlockWorld3AndGauntlet3: boolean;
  };
  sfxVolume: number;
  musicVolume: number;
};

export type PlayerLoadout = {
  plane: 'Genesis' | 'Interceptor' | 'Beta' | 'Phoenix' | 'Volt' | 'Shredder' | 'Stalker' | 'Boomerang' | 'Hive' | 'Snipe';
  pilot: 'Eva' | 'Elara' | 'Berto' | 'Kuduruy' | 'Sam' | 'Kira' | 'Falcon' | 'Gale' | 'Torque' | 'Viper' | 'Goldilocks';
  perks: string[];
};
