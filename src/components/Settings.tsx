import { useState } from 'react';
import { ScreenState, AppSettings } from '../types';
import { PLANES, PILOTS, PERKS } from './Loadout';
import { SKILLS } from '../constants';
import { ENEMIES, BOSSES } from './EnemyRoster';
import { Volume2, VolumeX, MousePointer2, Keyboard, Gamepad2, Download, Trash2, Unlock, Coins, Star, ShieldAlert, X, Map, Smartphone, Info, Settings as SettingsIcon } from 'lucide-react';

export default function Settings({ 
  setScreen, 
  settings, 
  setSettings,
  progress,
  setProgress,
  setLoadout,
  onClose
}: { 
  setScreen: (s: ScreenState) => void;
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  progress: any;
  setProgress: any;
  setLoadout?: any;
  onClose?: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleDownloadData = () => {
    let dataString = "=== FANTASY STRIKE GAME DATA ===\n\n";

    dataString += "--- PILOTS ---\n";
    PILOTS.forEach(p => {
      dataString += `Name: ${p.name}\n`;
      dataString += `Description: ${p.description}\n`;
      dataString += `Skill: ${p.skill.name} - ${p.skill.description}\n`;
      if (p.skill.improvedDescription) {
        dataString += `  Awakened Skill: ${p.skill.improvedDescription}\n`;
      }
      dataString += `Synergies:\n`;
      p.synergies.forEach(s => {
        dataString += `  With ${s.with}: ${s.text}\n`;
        if (s.improvedText) {
          dataString += `    Improved: ${s.improvedText}\n`;
        }
      });
      dataString += `Star Upgrades:\n`;
      dataString += `  1★: Synergies Unlocked\n`;
      dataString += `  2★: Active Skill CD Reduced\n`;
      dataString += `  3★: Synergies Improved\n`;
      dataString += `  4★: All Stats +5%\n`;
      dataString += `  5★: Enhanced Skill & Visuals\n`;
      dataString += "\n";
    });

    dataString += "--- PLANES ---\n";
    PLANES.forEach(p => {
      dataString += `Name: ${p.name}\n`;
      dataString += `Stats:\n`;
      dataString += `  Damage: ${p.stats.damage}\n`;
      dataString += `  Fire Rate: ${p.stats.fireRate}\n`;
      dataString += `  Move Speed: ${p.stats.moveSpeed}\n`;
      dataString += `  Max Health: ${p.stats.maxHealth}\n`;
      dataString += `  Hitbox Scale: ${p.stats.hitboxScale}\n`;
      dataString += `  Collection Radius: ${p.stats.collectionRadius}\n`;
      dataString += `  Evasion: ${p.stats.evasion}\n`;
      dataString += `  Critical Chance: ${p.stats.criticalChance}\n`;
      dataString += `  Multishot: ${p.stats.multishot}\n`;
      dataString += `  Spread Angle: ${p.stats.spreadAngle}\n`;
      dataString += `  Bullet Speed: ${p.stats.bulletSpeed}\n`;
      dataString += `  Bullet Distance: ${p.stats.bulletDistance}\n`;
      dataString += `  Bullet Size: ${p.stats.bulletSize}\n`;
      dataString += `Talent Bonuses:\n`;
      dataString += `  1★: -Spread, +5% Fire Rate\n`;
      dataString += `  2★: +1 Armor at start\n`;
      dataString += `  3★: +10% EXP Gain\n`;
      dataString += `  4★: Improved Bullet Design\n`;
      dataString += `  5★: ${p.passiveName || 'Awakened Passive'} - ${p.passiveDesc || ''}\n`;
      dataString += "\n";
    });

    dataString += "--- SKILLS & POWER ORBS ---\n";
    SKILLS.forEach(s => {
      dataString += `Name: ${s.name} (${s.rarity})\n`;
      dataString += `Description: ${s.desc}\n\n`;
    });

    dataString += "--- PERKS ---\n";
    PERKS.forEach(p => {
      dataString += `Name: ${p.name}\n`;
      dataString += `Description: ${p.desc}\n`;
      dataString += `Energy Cost: ${p.energy}\n\n`;
    });

    dataString += "--- ENEMIES ---\n";
    ENEMIES.forEach(e => {
      dataString += `Name: ${e.name}\n`;
      dataString += `HP: ${e.hp}\n`;
      dataString += `Speed: ${e.speed}\n`;
      dataString += `Behavior: ${e.behavior}\n\n`;
    });

    dataString += "--- BOSSES ---\n";
    BOSSES.forEach(b => {
      dataString += `Name: ${b.name}\n`;
      dataString += `HP: ${b.hp}\n`;
      dataString += `Behavior: ${b.behavior}\n\n`;
    });

    const blob = new Blob([dataString], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fantasy_strike_data.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col items-center w-full h-[100dvh] max-w-[600px] max-h-[800px] bg-neutral-950 border-x-4 border-neutral-800 p-4 sm:p-6 relative">
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-yellow-500/10 to-transparent pointer-events-none" />
      
      <div className="w-full flex justify-between items-center mb-6 z-10">
        <h2 className="text-3xl font-black text-white tracking-widest flex items-center gap-3">
          <SettingsIcon className="text-yellow-400" size={28} />
          SETTINGS
        </h2>
        <button
          onClick={() => {
            if (onClose) onClose();
            else setScreen('MENU');
          }}
          className="w-10 h-10 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-full flex items-center justify-center transition-colors border border-neutral-700"
        >
          <X size={20} />
        </button>
      </div>
      
      <div className="w-full flex-1 flex flex-col gap-6 text-white overflow-y-auto custom-scrollbar pr-2 pb-6 z-10">
        
        {/* Audio Settings */}
        <div className="flex flex-col gap-5 bg-neutral-900/80 p-5 rounded-2xl border border-neutral-800 shadow-lg">
          <h3 className="text-sm font-black text-neutral-500 uppercase tracking-widest flex items-center gap-2">
            <Volume2 size={16} /> Audio
          </h3>
          
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <span className="text-base font-medium text-neutral-300">Music Volume</span>
              <span className="text-sm font-bold text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded">{Math.round(settings.musicVolume * 100)}%</span>
            </div>
            <div className="flex items-center gap-3">
              <VolumeX size={16} className="text-neutral-500" />
              <input 
                type="range" 
                min="0" max="1" step="0.05" 
                value={settings.musicVolume}
                onChange={(e) => setSettings({ ...settings, musicVolume: parseFloat(e.target.value) })}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
              />
              <Volume2 size={16} className="text-neutral-400" />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-base font-medium text-neutral-300">SFX Volume</span>
              <span className="text-sm font-bold text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded">{Math.round(settings.sfxVolume * 100)}%</span>
            </div>
            <div className="flex items-center gap-3">
              <VolumeX size={16} className="text-neutral-500" />
              <input 
                type="range" 
                min="0" max="1" step="0.05" 
                value={settings.sfxVolume}
                onChange={(e) => setSettings({ ...settings, sfxVolume: parseFloat(e.target.value) })}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
              />
              <Volume2 size={16} className="text-neutral-400" />
            </div>
          </div>
        </div>

        {/* Control Type Toggle */}
        <div className="flex flex-col gap-5 bg-neutral-900/80 p-5 rounded-2xl border border-neutral-800 shadow-lg">
          <h3 className="text-sm font-black text-neutral-500 uppercase tracking-widest flex items-center gap-2">
            <Gamepad2 size={16} /> Controls
          </h3>
          
          <div className="flex bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => setSettings({ ...settings, controlType: 'MOUSE_TOUCH' })}
              className={`flex-1 py-2.5 px-2 font-bold rounded-lg text-sm transition-all flex items-center justify-center gap-2 ${
                settings.controlType === 'MOUSE_TOUCH' 
                  ? 'bg-neutral-800 text-white shadow-md' 
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <MousePointer2 size={16} /> Touch / Mouse
            </button>
            <button
              onClick={() => setSettings({ ...settings, controlType: 'KEYS' })}
              className={`flex-1 py-2.5 px-2 font-bold rounded-lg text-sm transition-all flex items-center justify-center gap-2 ${
                settings.controlType === 'KEYS' 
                  ? 'bg-neutral-800 text-white shadow-md' 
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <Keyboard size={16} /> Keyboard
            </button>
          </div>
          
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex items-start gap-3">
            <div className="mt-0.5 text-blue-400"><Info size={16} /></div>
            <p className="text-xs text-blue-200 leading-relaxed">
              {settings.controlType === 'MOUSE_TOUCH' 
                ? 'Drag anywhere to move. Auto-shoots. Double tap to use skill.' 
                : 'Use WASD or Arrows to move. Auto-shoots. Press Space to use skill.'}
            </p>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-400">
                  <Smartphone size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Virtual Joystick</h4>
                  <p className="text-xs text-neutral-500">Show on-screen joystick and skill button</p>
                </div>
              </div>
              <button
                onClick={() => setSettings({ ...settings, showOnScreenControls: !settings.showOnScreenControls })}
                className={`w-12 h-6 rounded-full p-1 transition-colors relative ${
                  settings.showOnScreenControls ? 'bg-yellow-500' : 'bg-neutral-700'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform absolute top-1 ${
                  settings.showOnScreenControls ? 'left-7' : 'left-1'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-400">
                  <Map size={16} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Map Scroll Buttons</h4>
                  <p className="text-xs text-neutral-500">Show buttons to scroll the map up and down</p>
                </div>
              </div>
              <button
                onClick={() => setSettings({ ...settings, showMapScrollButtons: !settings.showMapScrollButtons })}
                className={`w-12 h-6 rounded-full p-1 transition-colors relative ${
                  settings.showMapScrollButtons ? 'bg-yellow-500' : 'bg-neutral-700'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform absolute top-1 ${
                  settings.showMapScrollButtons ? 'left-7' : 'left-1'
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="flex flex-col gap-3 bg-neutral-900/80 p-5 rounded-2xl border border-neutral-800 shadow-lg">
          <h3 className="text-sm font-black text-neutral-500 uppercase tracking-widest flex items-center gap-2 mb-2">
            <Download size={16} /> Data Management
          </h3>
          
          <button
            onClick={handleDownloadData}
            className="w-full py-3 px-4 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl transition-colors flex items-center justify-between border border-neutral-700"
          >
            <span className="flex items-center gap-2"><Download size={18} className="text-cyan-400" /> Export Game Data</span>
            <span className="text-xs text-neutral-500">TXT</span>
          </button>
          
          {confirmReset ? (
            <div className="flex gap-2 w-full">
              <button
                onClick={() => {
                  setProgress({
                    completedStages: [] as number[],
                    coins: 1000,
                    unlockedPlanes: ['Genesis'] as string[],
                    unlockedPilots: ['Eva'] as string[],
                    unlockedPerks: ['second_opinion'] as string[],
                    planeLevels: { 'Genesis': 1 } as Record<string, number>,
                  });
                  if (setLoadout) {
                    setLoadout({
                      plane: 'Genesis',
                      pilot: 'Eva',
                      perks: ['second_opinion'],
                      });
                  }
                  setConfirmReset(false);
                }}
                className="flex-1 py-3 px-4 bg-red-600/20 hover:bg-red-600/40 text-red-400 font-bold rounded-xl transition-colors border border-red-500/30 flex items-center justify-center gap-2"
              >
                <ShieldAlert size={18} /> Confirm Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-3 px-4 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl transition-colors border border-neutral-700"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="w-full py-3 px-4 bg-neutral-800 hover:bg-neutral-700 text-red-400 font-bold rounded-xl transition-colors flex items-center justify-between border border-neutral-700"
            >
              <span className="flex items-center gap-2"><Trash2 size={18} /> Hard Reset Progress</span>
            </button>
          )}
        </div>

        {/* Developer Options */}
        {progress?.devModeUnlocked && (
          <div className="flex flex-col gap-4 bg-red-950/20 p-5 rounded-2xl border border-red-900/30 shadow-lg">
            <h3 className="text-sm font-black text-red-500 uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert size={16} /> Developer Options
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setSettings({ 
                  ...settings, 
                  devOptions: { ...settings.devOptions, openAllStages: !settings.devOptions.openAllStages } 
                })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-between border ${
                  settings.devOptions.openAllStages 
                    ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                    : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                <span>Unlock World 1</span>
                <Unlock size={14} />
              </button>
              
              <button
                onClick={() => setSettings({ 
                  ...settings, 
                  devOptions: { ...settings.devOptions, unlockWorld2AndGauntlet2: !settings.devOptions.unlockWorld2AndGauntlet2 } 
                })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-between border ${
                  settings.devOptions.unlockWorld2AndGauntlet2 
                    ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                    : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                <span>Unlock World 2</span>
                <Unlock size={14} />
              </button>
              
              <button
                onClick={() => setSettings({ 
                  ...settings, 
                  devOptions: { ...settings.devOptions, unlockWorld3AndGauntlet3: !settings.devOptions.unlockWorld3AndGauntlet3 } 
                })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-between border ${
                  settings.devOptions.unlockWorld3AndGauntlet3 
                    ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                    : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:bg-neutral-800'
                }`}
              >
                <span>Unlock World 3</span>
                <Unlock size={14} />
              </button>

              <button
                onClick={() => setProgress((p: any) => ({
                  ...p,
                  unlockedPlanes: PLANES.map(plane => plane.id),
                  unlockedPilots: PILOTS.map(pilot => pilot.id),
                  unlockedPerks: PERKS.map(perk => perk.id),
                  coins: p.coins + 100000
                }))}
                className="py-2.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold rounded-xl text-xs transition-colors border border-neutral-800 flex items-center justify-between"
              >
                <span>Unlock All Items</span>
                <Unlock size={14} className="text-yellow-500" />
              </button>

              <button
                onClick={() => setProgress((p: any) => ({
                  ...p,
                  coins: 999999999
                }))}
                className="py-2.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold rounded-xl text-xs transition-colors border border-neutral-800 flex items-center justify-between"
              >
                <span>Max Gold</span>
                <Coins size={14} className="text-yellow-400" />
              </button>

              <button
                onClick={() => setProgress((p: any) => {
                  const newShards = { ...(p.shards || {}) };
                  PLANES.forEach(plane => { newShards[plane.id] = (newShards[plane.id] || 0) + 120; });
                  PILOTS.forEach(pilot => { newShards[pilot.id] = (newShards[pilot.id] || 0) + 120; });
                  return { ...p, shards: newShards };
                })}
                className="py-2.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold rounded-xl text-xs transition-colors border border-neutral-800 flex items-center justify-between"
              >
                <span>+120 All Shards</span>
                <Star size={14} className="text-yellow-400" />
              </button>

              <button
                onClick={() => setProgress((p: any) => ({
                  ...p,
                  intel: (p.intel || 0) + 999
                }))}
                className="py-2.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold rounded-xl text-xs transition-colors border border-neutral-800 flex items-center justify-between"
              >
                <span>+999 Intel</span>
                <Star size={14} className="text-cyan-400" />
              </button>

              <button
                onClick={() => setProgress((p: any) => ({
                  ...p,
                  planeLevels: { 'Genesis': 1 }
                }))}
                className="py-2.5 px-3 bg-red-900/20 hover:bg-red-900/40 text-red-400 font-bold rounded-xl text-xs transition-colors border border-red-900/30 flex items-center justify-between"
              >
                <span>Reset Upgrades</span>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

