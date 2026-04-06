import { useState } from 'react';
import { ScreenState } from '../types';
import { Sprite, SPRITES } from './Sprite';
import { SKILLS } from '../constants';
import { Shield, Zap, Target, Heart, FastForward, Crosshair, Star, Flame, Wind, Droplets, Snowflake, Sparkles, Bomb, Magnet, Skull, BookOpen, X, Info } from 'lucide-react';
import { PLANES, PILOTS } from './Loadout';

const POWERUPS = [
  // Common
  { id: 'pwr_dmg', name: 'Damage Orb (D)', desc: 'Temporarily increases damage by 20% for 5 seconds.', color: 'text-red-400', borderColor: 'border-red-500', rarity: 'Common' },
  { id: 'pwr_atk_spd', name: 'Attack Speed Orb (S)', desc: 'Temporarily increases fire rate by 20% for 5 seconds.', color: 'text-yellow-400', borderColor: 'border-yellow-500', rarity: 'Common' },
  { id: 'pwr_move_spd', name: 'Speed Orb (V)', desc: 'Temporarily increases movement speed for 5 seconds.', color: 'text-green-400', borderColor: 'border-green-500', rarity: 'Common' },
  // Uncommon
  { id: 'pwr_shield', name: 'Shield Orb (🛡)', desc: 'Grants temporary invulnerability for 5 seconds.', color: 'text-blue-400', borderColor: 'border-blue-500', rarity: 'Uncommon' },
  { id: 'pwr_magnet', name: 'Magnet Orb (U)', desc: 'Automatically pulls all nearby orbs towards you for 10 seconds.', color: 'text-purple-500', borderColor: 'border-purple-600', rarity: 'Uncommon' },
  // Rare
  { id: 'pwr_ally', name: 'Ally Orb (A)', desc: 'Spawns a wingman drone that lasts until you get hit. Max 2.', color: 'text-cyan-400', borderColor: 'border-cyan-500', rarity: 'Rare' },
  { id: 'pwr_crit', name: 'Crit Orb (C)', desc: '+30% crit chance for 5 seconds.', color: 'text-orange-500', borderColor: 'border-orange-600', rarity: 'Rare' },
  // Epic
  { id: 'pwr_multi', name: 'Multishot Orb (M)', desc: 'Temporarily increases multishot by 1 for 5 seconds.', color: 'text-fuchsia-400', borderColor: 'border-fuchsia-500', rarity: 'Epic' },
  { id: 'pwr_bomb', name: 'Nuke Orb (B)', desc: 'Clears all enemies on screen and deals massive damage to bosses.', color: 'text-white', borderColor: 'border-gray-300', rarity: 'Epic' },
  { id: 'pwr_freeze', name: 'Freeze Orb (F)', desc: 'Freezes all enemies on screen for 3 seconds.', color: 'text-cyan-200', borderColor: 'border-cyan-300', rarity: 'Epic' },
  // Mythical
  { id: 'pwr_time_stop', name: 'Time Stop Orb (T)', desc: 'Stops time for 5 seconds.', color: 'text-yellow-200', borderColor: 'border-yellow-300', rarity: 'Mythical' },
  { id: 'pwr_god_mode', name: 'God Mode Orb (G)', desc: 'Grants invulnerability and massive damage for 10 seconds.', color: 'text-yellow-500', borderColor: 'border-yellow-600', rarity: 'Mythical' },
];

const RARITY_ORDER: Record<string, number> = {
  'Common': 1,
  'Uncommon': 2,
  'Rare': 3,
  'Epic': 4,
  'Mythical': 5
};

export function getSkillIcon(skillId: string) {
  switch (skillId) {
    case 'vitality': return <Heart className="w-5 h-5" />;
    case 'armor_plating':
    case 'heavy_plating':
    case 'deflector_shield': return <Shield className="w-5 h-5" />;
    case 'quick_loader':
    case 'lightweight_alloy':
    case 'sturdy_wings': return <Wind className="w-5 h-5" />;
    case 'sharp_shooter':
    case 'sniper_focus': return <Crosshair className="w-5 h-5" />;
    case 'heavy_caliber':
    case 'shrapnel': return <Target className="w-5 h-5" />;
    case 'frost_bullets': return <Snowflake className="w-5 h-5" />;
    case 'chain_lightning':
    case 'overload': return <Zap className="w-5 h-5" />;
    case 'phoenix_protocol': return <Flame className="w-5 h-5" />;
    case 'vampiric_rounds':
    case 'leech_seed': return <Droplets className="w-5 h-5" />;
    case 'lucky_charm':
    case 'divine_intervention': return <Star className="w-5 h-5" />;
    case 'unstable_core':
    case 'chain_reaction': return <Bomb className="w-5 h-5" />;
    case 'scrap_magnet': return <Magnet className="w-5 h-5" />;
    case 'death_mark': return <Skull className="w-5 h-5" />;
    default: return <Sparkles className="w-5 h-5" />;
  }
}

export default function Manual({ 
  setScreen,
  progress,
  setProgress
}: { 
  setScreen: (s: ScreenState) => void;
  progress?: any;
  setProgress?: any;
}) {
  const [activeTab, setActiveTab] = useState<'STAGES' | 'ENEMIES' | 'SKILLS' | 'PLANES' | 'PILOTS'>('STAGES');

  const handlePlaneClick = (planeId: string) => {
    // Plane click logic removed
  };

  const sortedSkills = [...SKILLS].sort((a, b) => {
    const rarityDiff = RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity];
    if (rarityDiff !== 0) return rarityDiff;
    return a.name.localeCompare(b.name);
  });
  const world1Enemies = [
    {
      name: 'Bat',
      hp: 1,
      speed: 3,
      desc: 'A weak but fast flying creature. Moves straight down.',
      color: 'bg-purple-600',
      sprite: SPRITES.scout,
    },
    {
      name: 'Gargoyle',
      hp: 3,
      speed: 4,
      desc: 'A sturdy stone monster. Moves side to side while descending and fires magic.',
      color: 'bg-stone-500',
      sprite: SPRITES.fighter,
    },
    {
      name: 'Golem',
      hp: 12,
      speed: 1.5,
      desc: 'A massive magical construct. Very slow, but highly durable. Shoots aimed projectiles.',
      color: 'bg-emerald-700',
      sprite: SPRITES.heavy,
    },
    {
      name: 'Ancient Dragon',
      hp: 1000,
      speed: 2,
      desc: 'The first major challenge. Moves side to side and requires immense firepower to defeat. Unleashes bullet hell attacks.',
      color: 'bg-red-600',
      sprite: SPRITES.boss,
    },
    {
      name: 'Dreadnought',
      hp: 1400,
      speed: 1.5,
      desc: 'A colossal mechanical fortress. Extremely slow but fires massive lasers and waves of missiles.',
      color: 'bg-indigo-900',
      sprite: SPRITES.dreadnought,
    },
    {
      name: 'Annihilator',
      hp: 1600,
      speed: 1,
      desc: 'The ultimate weapon. Moves erratically and fills the screen with devastating attacks.',
      color: 'bg-purple-900',
      sprite: SPRITES.annihilator,
    },
    {
      name: 'Behemoth',
      hp: 1800,
      speed: 0.5,
      desc: 'An eldritch horror from the void. Absorbs light and unleashes ungodly destruction.',
      color: 'bg-black',
      sprite: SPRITES.behemoth,
    },
  ];

  const world2Enemies = [
    {
      name: 'Drone',
      hp: 4,
      speed: 4.5,
      desc: 'A fast, erratic machine that weaves side-to-side and fires directly ahead.',
      color: 'bg-cyan-600',
      sprite: SPRITES.drone,
    },
    {
      name: 'Stealth',
      hp: 8,
      speed: 2.5,
      desc: 'Tracks the player before dashing down at high speed. Fires aimed bursts.',
      color: 'bg-slate-800',
      sprite: SPRITES.stealth,
    },
    {
      name: 'Cruiser',
      hp: 30,
      speed: 1.2,
      desc: 'A heavily armored ship that moves slowly but fires wide spreads of bullets.',
      color: 'bg-orange-700',
      sprite: SPRITES.cruiser,
    },
    {
      name: 'Corsair',
      hp: 2000,
      speed: 3,
      desc: 'A fast, aggressive boss ship that fires rapid aimed bursts and homing missiles.',
      color: 'bg-rose-800',
      sprite: SPRITES.corsair,
    },
    {
      name: 'Void Ray',
      hp: 2400,
      speed: 2,
      desc: 'A massive energy weapon platform. Sweeps the screen with huge lasers and energy rings.',
      color: 'bg-fuchsia-900',
      sprite: SPRITES.void_ray,
    },
    {
      name: 'Star Eater',
      hp: 2800,
      speed: 1,
      desc: 'The ultimate cosmic threat. Fires double spirals, massive bursts, and pulls the player in with intense gravity.',
      color: 'bg-zinc-900',
      sprite: SPRITES.star_eater,
    },
  ];

  const world3Enemies = [
    {
      name: 'Vanguard',
      hp: 25,
      speed: 3,
      desc: 'An interceptor that moves in zig-zag patterns. It fires no bullets, but its speed drastically increases as it takes damage.',
      color: 'bg-red-500',
      sprite: SPRITES.vanguard,
    },
    {
      name: 'Sentinel',
      hp: 20,
      speed: 2.5,
      desc: 'A tactical drone that slows down to fire a stream of aimed projectiles.',
      color: 'bg-blue-600',
      sprite: SPRITES.sentinel,
    },
    {
      name: 'Destroyer',
      hp: 80,
      speed: 1,
      desc: 'A massive siege ship that fires homing missiles and wide spreads of energy bolts.',
      color: 'bg-purple-700',
      sprite: SPRITES.destroyer,
    },
    {
      name: 'Nebula Serpent',
      hp: 3000,
      speed: 3,
      desc: 'A massive space-faring beast. Moves in a snake-like pattern while spitting venom and firing body segments.',
      color: 'bg-green-800',
      sprite: SPRITES.nebula_serpent,
    },
    {
      name: 'Gravity Core',
      hp: 3200,
      speed: 1.5,
      desc: 'A singularity-based weapon. Pulls the player in while firing rotating beams and gravity pulses.',
      color: 'bg-indigo-900',
      sprite: SPRITES.gravity_core,
    },
    {
      name: 'Plasma Titan',
      hp: 3400,
      speed: 1,
      desc: 'A colossal energy giant. Fires massive plasma waves and targeted bursts that cover the screen.',
      color: 'bg-orange-800',
      sprite: SPRITES.plasma_titan,
    },
    {
      name: 'Chronos Guard',
      hp: 3600,
      speed: 2,
      desc: 'A master of time. Slows down the player while firing delayed bullets and time-distorting rings.',
      color: 'bg-cyan-900',
      sprite: SPRITES.chronos_guard,
    },
    {
      name: 'The Singularity',
      hp: 3800,
      speed: 0.5,
      desc: 'The end of all things. Uses extreme gravity, all-out bullet hell attacks, and targeted death rays.',
      color: 'bg-black',
      sprite: SPRITES.the_singularity,
    },
  ];

  return (
    <div className="flex flex-col items-center w-full h-[100dvh] max-w-[600px] max-h-[800px] bg-neutral-950 border-x-4 border-neutral-800 p-4 sm:p-6 relative">
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none" />
      
      <div className="w-full flex justify-between items-center mb-6 z-10">
        <h2 className="text-3xl font-black text-white tracking-widest flex items-center gap-3">
          <BookOpen className="text-cyan-400" size={28} />
          MANUAL
        </h2>
        <button
          onClick={() => setScreen('MENU')}
          className="w-10 h-10 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-full flex items-center justify-center transition-colors border border-neutral-700"
        >
          <X size={20} />
        </button>
      </div>
      
      <div className="flex flex-wrap gap-2 mb-6 justify-center z-10 w-full">
        {['STAGES', 'ENEMIES', 'SKILLS', 'PLANES', 'PILOTS'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t as any)}
            className={`px-3 sm:px-4 py-2 rounded-lg font-bold text-xs sm:text-sm transition-all ${activeTab === t ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-md' : 'bg-neutral-900 text-neutral-500 hover:bg-neutral-800 hover:text-neutral-300 border border-neutral-800'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="w-full flex flex-col gap-4 flex-1 overflow-y-auto custom-scrollbar pr-2 pb-6 z-10">
        {activeTab === 'STAGES' && (
          <div className="flex flex-col gap-4">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg">
              <h3 className="text-sm font-black text-neutral-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Target size={16} /> CAMPAIGN STAGES
              </h3>
              <p className="text-neutral-400 text-xs">Your clear records and performance.</p>
            </div>
            
            {Array.from({ length: 15 }).map((_, i) => {
              const stageNum = i + 1;
              const isCompleted = progress?.completedStages?.includes(stageNum);
              const stars = progress?.stageStars?.[stageNum] || 0;
              
              let bossName = 'Unknown';
              let bossSprite = SPRITES.boss;
              let bossColor = 'text-white';
              
              switch (stageNum) {
                case 1:
                case 2: bossName = 'Ancient Dragon'; bossSprite = SPRITES.boss; bossColor = 'text-red-400'; break;
                case 3: bossName = 'Dreadnought'; bossSprite = SPRITES.dreadnought; bossColor = 'text-indigo-400'; break;
                case 4: bossName = 'Annihilator'; bossSprite = SPRITES.annihilator; bossColor = 'text-purple-400'; break;
                case 5: bossName = 'Behemoth'; bossSprite = SPRITES.behemoth; bossColor = 'text-gray-400'; break;
                case 6:
                case 7: bossName = 'Corsair'; bossSprite = SPRITES.corsair; bossColor = 'text-rose-400'; break;
                case 8:
                case 9: bossName = 'Void Ray'; bossSprite = SPRITES.void_ray; bossColor = 'text-fuchsia-400'; break;
                case 10: bossName = 'Star Eater'; bossSprite = SPRITES.star_eater; bossColor = 'text-zinc-400'; break;
                case 11: bossName = 'Nebula Serpent'; bossSprite = SPRITES.nebula_serpent; bossColor = 'text-green-400'; break;
                case 12: bossName = 'Gravity Core'; bossSprite = SPRITES.gravity_core; bossColor = 'text-indigo-400'; break;
                case 13: bossName = 'Plasma Titan'; bossSprite = SPRITES.plasma_titan; bossColor = 'text-orange-400'; break;
                case 14: bossName = 'Chronos Guard'; bossSprite = SPRITES.chronos_guard; bossColor = 'text-cyan-400'; break;
                case 15: bossName = 'The Singularity'; bossSprite = SPRITES.the_singularity; bossColor = 'text-gray-400'; break;
              }

              return (
                <div key={stageNum} className={`flex bg-neutral-900/80 border ${isCompleted ? 'border-emerald-500/30' : 'border-neutral-800'} rounded-xl p-4 items-center gap-4 relative overflow-hidden shadow-lg`}>
                  <div className="absolute right-[-10px] top-[-10px] text-8xl font-black text-neutral-800/30 pointer-events-none">
                    {stageNum}
                  </div>
                  
                  <div className="w-14 h-14 bg-neutral-950 rounded-lg border border-neutral-800 flex items-center justify-center flex-shrink-0 relative z-10 shadow-inner">
                    <Sprite sprite={bossSprite} scale={2.5} />
                  </div>
                  
                  <div className="flex flex-col flex-1 relative z-10">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-[10px] font-black text-neutral-500 tracking-widest uppercase">STAGE {stageNum}</div>
                        <h3 className={`text-base font-bold uppercase tracking-wider ${bossColor}`}>{bossName}</h3>
                      </div>
                      
                      <div className="flex gap-0.5 bg-neutral-950 px-2 py-1 rounded-lg border border-neutral-800">
                        {[1, 2, 3].map(star => (
                          <Star 
                            key={star} 
                            size={14} 
                            className={star <= stars ? "text-yellow-400 fill-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" : "text-neutral-800"} 
                          />
                        ))}
                      </div>
                    </div>
                    
                    <div className="mt-1 text-xs">
                      {isCompleted ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          {stars === 3 ? 'Perfect Clear (75%+ HP)' : stars === 2 ? 'Great Clear (30%+ HP)' : 'Cleared'}
                        </span>
                      ) : (
                        <span className="text-neutral-600 font-medium">Not Cleared</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'ENEMIES' && (
          <div className="flex flex-col gap-4">
            <div className="bg-red-950/30 border border-red-900/50 p-4 rounded-xl mb-2 text-left shadow-lg">
              <h3 className="text-sm font-black text-red-500 uppercase tracking-widest flex items-center gap-2 mb-2">
                <Skull size={16} /> Universal Boss Mechanics
              </h3>
              <ul className="list-disc list-inside text-red-200/70 space-y-1 text-xs">
                <li><strong>Adaptive Armor:</strong> Bosses gain 1% damage reduction for every 2% of HP they lose.</li>
                <li><strong>Desperation Shield:</strong> The first time a boss reaches 29% HP, they gain 1 second of complete invulnerability.</li>
                <li><strong>HP Scaling:</strong> Base HP increases by 200 for each consecutive stage.</li>
              </ul>
            </div>
            
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg mt-4">
              <h3 className="text-sm font-black text-neutral-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Target size={16} /> WORLD 1
              </h3>
              <p className="text-neutral-400 text-xs">The beginning of the invasion.</p>
            </div>
            {world1Enemies.map((enemy) => (
              <div key={enemy.name} className="flex bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 items-center gap-4 shadow-lg">
                <div className={`w-16 h-16 rounded-lg ${enemy.color} border border-white/10 flex-shrink-0 shadow-inner flex items-center justify-center`}>
                  <Sprite sprite={enemy.sprite} scale={3} />
                </div>
                <div className="flex flex-col flex-1 text-left">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">{enemy.name}</h3>
                  <div className="flex gap-3 text-[10px] text-neutral-500 mb-1 font-mono font-bold">
                    <span className="bg-neutral-950 px-1.5 py-0.5 rounded">HP: {enemy.hp}</span>
                    <span className="bg-neutral-950 px-1.5 py-0.5 rounded">SPD: {enemy.speed}</span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">{enemy.desc}</p>
                </div>
              </div>
            ))}

            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg mt-6">
              <h3 className="text-sm font-black text-cyan-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Target size={16} /> WORLD 2
              </h3>
              <p className="text-neutral-400 text-xs">The cosmic fleet arrives.</p>
            </div>
            {world2Enemies.map((enemy) => (
              <div key={enemy.name} className="flex bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 items-center gap-4 shadow-lg">
                <div className={`w-16 h-16 rounded-lg ${enemy.color} border border-white/10 flex-shrink-0 shadow-inner flex items-center justify-center`}>
                  <Sprite sprite={enemy.sprite} scale={3} />
                </div>
                <div className="flex flex-col flex-1 text-left">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">{enemy.name}</h3>
                  <div className="flex gap-3 text-[10px] text-neutral-500 mb-1 font-mono font-bold">
                    <span className="bg-neutral-950 px-1.5 py-0.5 rounded">HP: {enemy.hp}</span>
                    <span className="bg-neutral-950 px-1.5 py-0.5 rounded">SPD: {enemy.speed}</span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">{enemy.desc}</p>
                </div>
              </div>
            ))}

            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg mt-6">
              <h3 className="text-sm font-black text-purple-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Target size={16} /> WORLD 3
              </h3>
              <p className="text-neutral-400 text-xs">The heart of the singularity.</p>
            </div>
            {world3Enemies.map((enemy) => (
              <div key={enemy.name} className="flex bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 items-center gap-4 shadow-lg">
                <div className={`w-16 h-16 rounded-lg ${enemy.color} border border-white/10 flex-shrink-0 shadow-inner flex items-center justify-center`}>
                  <Sprite sprite={enemy.sprite} scale={3} />
                </div>
                <div className="flex flex-col flex-1 text-left">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">{enemy.name}</h3>
                  <div className="flex gap-3 text-[10px] text-neutral-500 mb-1 font-mono font-bold">
                    <span className="bg-neutral-950 px-1.5 py-0.5 rounded">HP: {enemy.hp}</span>
                    <span className="bg-neutral-950 px-1.5 py-0.5 rounded">SPD: {enemy.speed}</span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">{enemy.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'SKILLS' && (
          <div className="flex flex-col gap-4">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg">
              <h3 className="text-sm font-black text-yellow-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Sparkles size={16} /> Powerup Orbs
              </h3>
              <p className="text-neutral-400 text-xs">Temporary boosts found in battle.</p>
            </div>
            
            {POWERUPS.map(pwr => (
              <div key={pwr.id} className={`p-4 border ${pwr.borderColor} bg-neutral-900/80 rounded-xl flex flex-col gap-2 shadow-lg`}>
                <div className="flex justify-between items-center">
                  <h2 className={`text-base font-bold ${pwr.color}`}>{pwr.name}</h2>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg bg-neutral-950 ${
                    pwr.rarity === 'Common' ? 'text-gray-400' :
                    pwr.rarity === 'Uncommon' ? 'text-green-400' :
                    pwr.rarity === 'Rare' ? 'text-blue-400' :
                    pwr.rarity === 'Epic' ? 'text-purple-400' :
                    'text-orange-400'
                  }`}>
                    {pwr.rarity}
                  </span>
                </div>
                <p className="text-neutral-300 text-xs leading-relaxed">{pwr.desc}</p>
              </div>
            ))}

            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg mt-6">
              <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Shield size={16} /> Pilot Skills
              </h3>
              <p className="text-neutral-400 text-xs">Active abilities used by pilots.</p>
            </div>
            
            {sortedSkills.map(skill => {
              let color = 'text-gray-400';
              let borderColor = 'border-gray-800';
              if (skill.rarity === 'Uncommon') { color = 'text-green-400'; borderColor = 'border-green-500/30'; }
              if (skill.rarity === 'Rare') { color = 'text-blue-400'; borderColor = 'border-blue-500/30'; }
              if (skill.rarity === 'Epic') { color = 'text-purple-400'; borderColor = 'border-purple-500/30'; }
              if (skill.rarity === 'Mythical') { color = 'text-orange-400'; borderColor = 'border-orange-500/30'; }

              return (
                <div key={skill.id} className={`p-4 border ${borderColor} bg-neutral-900/80 rounded-xl flex flex-col gap-2 shadow-lg`}>
                  <div className="flex justify-between items-center">
                    <div className={`flex items-center gap-2 ${color}`}>
                      {getSkillIcon(skill.id)}
                      <h2 className={`text-base font-bold`}>{skill.name}</h2>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg bg-neutral-950 ${color}`}>
                      {skill.rarity}
                    </span>
                  </div>
                  <p className="text-neutral-300 text-xs leading-relaxed">{skill.desc}</p>
                </div>
              );
            })}
          </div>
        )}
        {activeTab === 'PLANES' && (
          <div className="flex flex-col gap-4">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg">
              <h3 className="text-sm font-black text-rose-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Target size={16} /> Combat Aircraft
              </h3>
              <p className="text-neutral-400 text-xs">Available fighters and their specifications.</p>
            </div>
            {PLANES.map(plane => (
              <div 
                key={plane.id} 
                className="flex flex-col sm:flex-row bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 gap-4 shadow-lg transition-colors hover:border-neutral-600"
              >
                <div className={`w-20 h-20 rounded-lg bg-neutral-950 border border-neutral-800 flex-shrink-0 shadow-inner flex items-center justify-center`}>
                  <Sprite sprite={plane.sprite} scale={3} />
                </div>
                <div className="flex flex-col flex-1 text-left">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className={`text-base font-bold uppercase tracking-wider ${plane.color}`}>{plane.name}</h3>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg bg-neutral-950 ${plane.tier === 'SSR' ? 'text-yellow-400' : plane.tier === 'SR' ? 'text-purple-400' : 'text-blue-400'}`}>{plane.tier}</span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed mb-2">{plane.stats.description}</p>
                  <p className="text-xs text-neutral-400 leading-relaxed italic mb-2">{plane.special}</p>
                  <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
                    <span className="text-yellow-400 font-bold text-[10px] uppercase tracking-widest block mb-1">Passive: {plane.passiveName}</span>
                    <span className="text-neutral-300 text-xs">{plane.passiveDesc}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'PILOTS' && (
          <div className="flex flex-col gap-4">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 mb-2 shadow-lg">
              <h3 className="text-sm font-black text-indigo-500 uppercase tracking-widest flex items-center gap-2 mb-1">
                <Target size={16} /> Ace Pilots
              </h3>
              <p className="text-neutral-400 text-xs">Commanders and their unique abilities.</p>
            </div>
            {PILOTS.map(pilot => (
              <div key={pilot.id} className="flex flex-col sm:flex-row bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 gap-4 shadow-lg">
                <div className={`w-20 h-20 rounded-lg bg-neutral-950 border border-neutral-800 flex-shrink-0 shadow-inner flex items-center justify-center overflow-hidden`}>
                  <Sprite sprite={pilot.sprite} scale={3} />
                </div>
                <div className="flex flex-col flex-1 text-left">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className={`text-base font-bold uppercase tracking-wider text-white`}>{pilot.name}</h3>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg bg-neutral-950 ${pilot.tier === 'SSR' ? 'text-yellow-400' : pilot.tier === 'SR' ? 'text-purple-400' : 'text-blue-400'}`}>{pilot.tier}</span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed mb-3">{pilot.description}</p>
                  
                  <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 mb-3">
                    <span className={`${pilot.skill.color} font-bold text-[10px] uppercase tracking-widest block mb-1`}>Active: {pilot.skill.name}</span>
                    <span className="text-neutral-300 text-xs block mb-2">{pilot.skill.description}</span>
                    <span className="text-yellow-400/80 text-[10px] block italic">Awakened: {pilot.skill.improvedDescription}</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Synergies</span>
                    {pilot.synergies.map((syn, idx) => (
                      <div key={idx} className="bg-neutral-950/50 p-2 rounded-lg border border-neutral-800/50">
                        <span className="text-cyan-400 font-bold text-xs mr-2">[{syn.with}]</span>
                        <span className="text-neutral-300 text-xs">{syn.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
