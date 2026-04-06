import { useState, useEffect, useRef } from 'react';
import { ScreenState, AppSettings, PlayerLoadout } from './types';
import MainMenu from './components/MainMenu';
import Game from './components/Game';
import Loadout from './components/Loadout';
import Settings from './components/Settings';
import MapScreen from './components/MapScreen';
import Manual from './components/Manual';
import WorldSelect from './components/WorldSelect';
import Shop from './components/Shop';
import Gacha from './components/Gacha';
import Inventory from './components/Inventory';
import PatchNotes from './components/PatchNotes';
import Intro from './components/Intro';
import { Cutscene } from './components/Cutscene';
import { audioManager } from './lib/audio';
import { motion, AnimatePresence } from 'motion/react';

import Credits from './components/Credits';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('INTRO');
  const [showSettings, setShowSettings] = useState(false);
  const [worldSelectMode, setWorldSelectMode] = useState<'CAMPAIGN' | 'BOSS_RUSH'>('CAMPAIGN');
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const rippleIdCounter = useRef(0);
  const [cutsceneQueue, setCutsceneQueue] = useState<string[]>([]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      // Don't show ripples in game screens as they have their own canvas ripples
      if (screen === 'GAME' || screen === 'BOSS_RUSH' || screen === 'ENDLESS') return;
      
      const id = rippleIdCounter.current++;
      setRipples(prev => [...prev, { id, x: e.clientX, y: e.clientY }]);
      
      // Remove ripple after animation completes
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== id));
      }, 500);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [screen]);

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('star-eater-settings');
    const defaultSettings: AppSettings = {
      controlType: 'MOUSE_TOUCH',
      showOnScreenControls: false,
      showMapScrollButtons: false,
      devOptions: {
        openAllStages: false,
        unlockWorld2AndGauntlet2: false,
        unlockWorld3AndGauntlet3: false,
      },
      sfxVolume: 0.5,
      musicVolume: 0.3,
    };
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });
  
  const [loadout, setLoadout] = useState<PlayerLoadout>(() => {
    const saved = localStorage.getItem('star-eater-loadout');
    const defaultLoadout: PlayerLoadout = {
      plane: 'Genesis',
      pilot: 'Eva',
      perks: ['second_opinion'],
    };
    return saved ? { ...defaultLoadout, ...JSON.parse(saved) } : defaultLoadout;
  });

  const [selectedStage, setSelectedStage] = useState(1);
  const [selectedWorld, setSelectedWorld] = useState(1);
  const [progress, setProgress] = useState(() => {
    const saved = localStorage.getItem('star-eater-progress');
    const defaultProgress = {
      completedStages: [] as number[],
      stageStars: {} as Record<number, number>,
      completedGauntlets: [] as number[],
      coins: 1000,
      intel: 0,
      shards: {} as Record<string, number>,
      unlockedPlanes: ['Genesis'] as string[],
      unlockedPilots: ['Eva'] as string[],
      unlockedPerks: ['second_opinion'] as string[],
      planeLevels: { 'Genesis': 1 } as Record<string, number>,
      planeTalents: {} as Record<string, number>,
      dailyIntel: {
        date: new Date().toISOString().split('T')[0],
        campaign: 0,
        bossRush: 0,
        endless: 0,
        exchange: 0
      }
    };
    return saved ? { ...defaultProgress, ...JSON.parse(saved) } : defaultProgress;
  });

  useEffect(() => {
    // Request storage persistence if available
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().then(granted => {
        if (granted) {
          console.log("Storage persistence granted");
        }
      });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('star-eater-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('star-eater-loadout', JSON.stringify(loadout));
  }, [loadout]);

  const previousUnlockedPilots = useRef<string[]>(progress.unlockedPilots);

  useEffect(() => {
    const newPilots = progress.unlockedPilots.filter(p => !previousUnlockedPilots.current.includes(p));
    if (newPilots.length > 0) {
      setCutsceneQueue(prev => [...prev, ...newPilots]);
    }
    previousUnlockedPilots.current = progress.unlockedPilots;
    localStorage.setItem('star-eater-progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    // Retroactively give 1 star to unlocked SSR units if they have 0 stars
    let changed = false;
    const newProgress = { ...progress };
    
    if (newProgress.unlockedPlanes.includes('Hive')) {
      if (!newProgress.planeTalents) newProgress.planeTalents = {};
      if (!newProgress.planeTalents['Hive']) {
        newProgress.planeTalents['Hive'] = 1;
        changed = true;
      }
    }
    
    if (newProgress.unlockedPilots.includes('Torque')) {
      if (!newProgress.pilotStars) newProgress.pilotStars = {};
      if (!newProgress.pilotStars['Torque']) {
        newProgress.pilotStars['Torque'] = 1;
        changed = true;
      }
    }
    
    if (changed) {
      setProgress(newProgress);
    }
  }, []);

  useEffect(() => {
    const handleInitAudio = () => {
      audioManager.init();
      audioManager.updateVolumes(settings.sfxVolume, settings.musicVolume);
      if (screen !== 'GAME' && screen !== 'BOSS_RUSH') {
        audioManager.playBGM('menu');
      }
      window.removeEventListener('click', handleInitAudio);
      window.removeEventListener('keydown', handleInitAudio);
      window.removeEventListener('touchstart', handleInitAudio);
    };
    window.addEventListener('click', handleInitAudio);
    window.addEventListener('keydown', handleInitAudio);
    window.addEventListener('touchstart', handleInitAudio);
    
    return () => {
      window.removeEventListener('click', handleInitAudio);
      window.removeEventListener('keydown', handleInitAudio);
      window.removeEventListener('touchstart', handleInitAudio);
    };
  }, []);

  useEffect(() => {
    audioManager.updateVolumes(settings.sfxVolume, settings.musicVolume);
  }, [settings.sfxVolume, settings.musicVolume]);

  useEffect(() => {
    if (screen === 'GACHA') {
      audioManager.playBGM('gacha');
    } else if (screen !== 'GAME' && screen !== 'BOSS_RUSH' && screen !== 'ENDLESS') {
      audioManager.playBGM('menu');
    }
  }, [screen]);

  const getIntelLimit = (mode: 'campaign' | 'bossRush' | 'endless') => {
    const today = new Date().toISOString().split('T')[0];
    const currentDaily = progress.dailyIntel?.date === today ? progress.dailyIntel : { date: today, campaign: 0, bossRush: 0, endless: 0, exchange: 0 };
    return Math.max(0, 10 - currentDaily[mode]);
  };

  const handleRunEnd = (mode: 'campaign' | 'bossRush' | 'endless', score: number, intelDropped: number = 0, isVictory: boolean = false) => {
    setProgress((p: any) => {
      const today = new Date().toISOString().split('T')[0];
      let currentDaily = p.dailyIntel?.date === today ? { ...p.dailyIntel } : { date: today, campaign: 0, bossRush: 0, endless: 0, exchange: 0 };
      
      let actualIntelGained = Math.min(intelDropped, Math.max(0, 10 - currentDaily[mode]));
      currentDaily[mode] += actualIntelGained;

      const newProgress = {
        ...p,
        coins: p.coins + Math.floor(score / 10),
        intel: (p.intel || 0) + actualIntelGained,
        dailyIntel: currentDaily
      };

      if (mode === 'bossRush' && isVictory) {
        newProgress.completedGauntlets = [...new Set([...(p.completedGauntlets || []), selectedWorld])];
      }

      return newProgress;
    });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-neutral-900 overflow-hidden">
      {ripples.map(r => (
        <div
          key={r.id}
          className="pointer-events-none fixed z-[9999] rounded-full animate-ripple flex items-center justify-center border-solid"
          style={{
            left: r.x,
            top: r.y,
            transform: 'translate(-50%, -50%)',
            borderColor: '#00ffff'
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full opacity-80" style={{ backgroundColor: '#00ffff' }} />
        </div>
      ))}
      {screen === 'INTRO' && <Intro setScreen={setScreen} />}
      {screen === 'MENU' && <MainMenu setScreen={setScreen} setWorldSelectMode={setWorldSelectMode} progress={progress} setProgress={setProgress} />}
      {screen === 'WORLD_SELECT' && <WorldSelect setScreen={setScreen} mode={worldSelectMode} progress={progress} setSelectedWorld={setSelectedWorld} settings={settings} />}
      {screen === 'MAP' && <MapScreen setScreen={setScreen} settings={settings} progress={progress} setSelectedStage={setSelectedStage} selectedWorld={selectedWorld} />}
      {screen === 'GAME' && <Game setScreen={setScreen} settings={settings} loadout={loadout} isBossRush={false} stage={selectedStage} onStageClear={(stage, stars) => setProgress((p: any) => {
        const newStars = { ...(p.stageStars || {}) };
        if (!newStars[stage] || newStars[stage] < stars) {
          newStars[stage] = stars;
        }
        return { ...p, completedStages: [...new Set([...(p.completedStages || []), stage])], stageStars: newStars };
      })} onRunEnd={(score, intelDropped) => handleRunEnd('campaign', score, intelDropped)} progress={progress} setShowSettings={setShowSettings} intelLimitRemaining={getIntelLimit('campaign')} />}
      {screen === 'BOSS_RUSH' && <Game setScreen={setScreen} settings={settings} loadout={loadout} isBossRush={true} stage={selectedWorld} onRunEnd={(score, intelDropped, isVictory) => handleRunEnd('bossRush', score, intelDropped, isVictory)} progress={progress} setShowSettings={setShowSettings} intelLimitRemaining={getIntelLimit('bossRush')} />}
      {screen === 'ENDLESS' && <Game setScreen={setScreen} settings={settings} loadout={loadout} isEndless={true} onRunEnd={(score, intelDropped) => handleRunEnd('endless', score, intelDropped)} progress={progress} setShowSettings={setShowSettings} intelLimitRemaining={getIntelLimit('endless')} />}
      {screen === 'SANDBOX' && <Game setScreen={setScreen} settings={settings} loadout={loadout} isSandbox={true} onRunEnd={() => {}} progress={progress} setShowSettings={setShowSettings} intelLimitRemaining={0} />}
      {screen === 'LOADOUT' && <Loadout setScreen={setScreen} loadout={loadout} setLoadout={setLoadout} progress={progress} setProgress={setProgress} />}
      {screen === 'SHOP' && <Shop setScreen={setScreen} progress={progress} setProgress={setProgress} />}
      {screen === 'GACHA' && <Gacha setScreen={setScreen} progress={progress} setProgress={setProgress} />}
      {screen === 'INVENTORY' && <Inventory setScreen={setScreen} progress={progress} />}
      {screen === 'SETTINGS' && <Settings setScreen={setScreen} settings={settings} setSettings={setSettings} progress={progress} setProgress={setProgress} setLoadout={setLoadout} />}
      {screen === 'MANUAL' && <Manual setScreen={setScreen} progress={progress} setProgress={setProgress} />}
      {screen === 'PATCH_NOTES' && <PatchNotes setScreen={setScreen} />}
      {screen === 'CREDITS' && <Credits setScreen={setScreen} progress={progress} setProgress={setProgress} />}
      
      {showSettings && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80">
          <Settings setScreen={setScreen} settings={settings} setSettings={setSettings} progress={progress} setProgress={setProgress} setLoadout={setLoadout} onClose={() => setShowSettings(false)} />
        </div>
      )}

      <AnimatePresence>
        {cutsceneQueue.length > 0 && (
          <Cutscene 
            key={cutsceneQueue[0]}
            pilotId={cutsceneQueue[0]} 
            onComplete={() => setCutsceneQueue(prev => prev.slice(1))} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
