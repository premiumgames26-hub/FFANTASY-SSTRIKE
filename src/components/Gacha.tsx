import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScreenState } from '../types';
import { PILOTS, PLANES } from './Loadout';
import { Sprite } from './Sprite';
import { Coins, Sparkles, Star, Cpu, Info, X } from 'lucide-react';
import { audioManager } from '../lib/audio';
import { IntelInfoModal } from './IntelInfoModal';

const PULL_COST = 1;
const PULL_10_COST = 9;
const INTEL_EXCHANGE_COST = 25000;

const PILOT_POOLS = {
  R: ['Eva', 'Elara', 'Berto', 'Kuduruy', 'Sam', 'Goldilocks'],
  SR: ['Gale', 'Falcon', 'Kira', 'Viper'],
  SSR: ['Torque']
};

const PLANE_POOLS = {
  R: ['Genesis', 'Beta', 'Interceptor'],
  SR: ['Phoenix', 'Volt', 'Stalker', 'Boomerang', 'Snipe'],
  SSR: ['Hive']
};

type PullResult = {
  id: string;
  type: 'pilot' | 'plane';
  tier: 'R' | 'SR' | 'SSR';
  isDuplicate: boolean;
};

export default function Gacha({ setScreen, progress, setProgress }: { setScreen: (s: ScreenState) => void, progress: any, setProgress: any }) {
  const [isPulling, setIsPulling] = useState<'pilot' | 'plane' | null>(null);
  const [pullResults, setPullResults] = useState<PullResult[] | null>(null);
  const [infoModal, setInfoModal] = useState<'pilot' | 'plane' | null>(null);
  const [showIntelInfo, setShowIntelInfo] = useState(false);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [exchangeAmount, setExchangeAmount] = useState<1 | 10>(1);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex(prev => prev + 1);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const exchangeIntel = () => {
    const today = new Date().toISOString().split('T')[0];
    const currentDaily = progress.dailyIntel?.date === today ? progress.dailyIntel : { date: today, campaign: 0, bossRush: 0, endless: 0, exchange: 0 };
    
    const remainingExchange = Math.max(0, 10 - currentDaily.exchange);
    const actualExchangeAmount = Math.min(exchangeAmount, remainingExchange);
    
    if (actualExchangeAmount === 0) return;

    const totalCost = INTEL_EXCHANGE_COST * actualExchangeAmount;
    if (progress.coins >= totalCost) {
      audioManager.playUISelect();
      setProgress({
        ...progress,
        coins: progress.coins - totalCost,
        intel: (progress.intel || 0) + actualExchangeAmount,
        dailyIntel: {
          ...currentDaily,
          exchange: currentDaily.exchange + actualExchangeAmount
        }
      });
      setShowExchangeModal(false);
    }
  };

  const performPull = (type: 'pilot' | 'plane', count: number) => {
    const cost = count === 10 ? PULL_10_COST : PULL_COST;
    if ((progress.intel || 0) < cost) {
      // Not enough intel
      return;
    }

    audioManager.playUISelect();
    setIsPulling(type);

    setTimeout(() => {
      const results: PullResult[] = [];
      const newProgress = { 
        ...progress,
        unlockedPilots: [...(progress.unlockedPilots || [])],
        unlockedPlanes: [...(progress.unlockedPlanes || [])],
        shards: { ...(progress.shards || {}) },
        pilotStars: { ...(progress.pilotStars || {}) },
        planeTalents: { ...(progress.planeTalents || {}) }
      };
      
      for (let i = 0; i < count; i++) {
        const roll = Math.random();
        const tier = roll < 0.03 ? 'SR' : 'R'; // 3% SR, 97% R based on the UI? Wait, UI says SSR 3%, SR 37%, R 60%.
        // Let's fix the roll logic to match UI:
        let actualTier: 'R' | 'SR' | 'SSR' = 'R';
        if (roll < 0.03) actualTier = 'SSR';
        else if (roll < 0.40) actualTier = 'SR';
        else actualTier = 'R';

        let id = '';
        if (actualTier === 'SR' && Math.random() < 0.5) {
          // 50% chance for featured SR
          id = type === 'pilot' ? 'Viper' : 'Snipe';
        } else {
          const pool = type === 'pilot' ? PILOT_POOLS[actualTier] : PLANE_POOLS[actualTier];
          id = pool[Math.floor(Math.random() * pool.length)];
        }
        
        let isDuplicate = false;
        if (type === 'pilot') {
          if (newProgress.unlockedPilots.includes(id)) {
            isDuplicate = true;
            newProgress.shards[id] = (newProgress.shards[id] || 0) + 1;
          } else {
            newProgress.unlockedPilots.push(id);
            if (actualTier === 'SSR') {
              if (!newProgress.pilotStars) newProgress.pilotStars = {};
              newProgress.pilotStars[id] = 1;
            }
          }
        } else {
          if (newProgress.unlockedPlanes.includes(id)) {
            isDuplicate = true;
            newProgress.shards[id] = (newProgress.shards[id] || 0) + 1;
          } else {
            newProgress.unlockedPlanes.push(id);
            newProgress.planeLevels = {
              ...newProgress.planeLevels,
              [id]: 1
            };
            if (actualTier === 'SSR') {
              if (!newProgress.planeTalents) newProgress.planeTalents = {};
              newProgress.planeTalents[id] = 1;
            }
          }
        }
        
        results.push({ id, type, tier: actualTier, isDuplicate });
      }

      newProgress.intel -= cost;
      setProgress(newProgress);
      setPullResults(results);
      setIsPulling(null);
    }, 3500); // Fake pulling delay
  };

  const renderBanner = (type: 'pilot' | 'plane') => {
    const title = type === 'pilot' ? 'Elite Pilots' : 'Advanced Fighters';
    const subtitle = type === 'pilot' ? 'Recruit the best pilots in the galaxy' : 'Unlock powerful new aircraft';
    const color = type === 'pilot' ? 'from-blue-500 to-purple-600' : 'from-red-500 to-orange-600';
    const glowColor = type === 'pilot' ? 'shadow-[0_0_30px_rgba(59,130,246,0.2)]' : 'shadow-[0_0_30px_rgba(249,115,22,0.2)]';
    const podBorder = type === 'pilot' ? 'border-blue-500/30' : 'border-orange-500/30';
    
    return (
      <div className={`flex-1 bg-neutral-900/90 border-4 ${podBorder} rounded-[40px] p-6 flex flex-col items-center relative overflow-hidden group ${glowColor} transition-all duration-500 hover:scale-[1.02]`}>
        {/* Pod Glass Reflection */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-50 pointer-events-none rounded-[36px]"></div>
        <div className="absolute top-0 left-1/4 right-1/4 h-4 bg-white/10 rounded-b-3xl blur-sm"></div>
        
        <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-10 group-hover:opacity-20 transition-opacity`}></div>
        
        <button 
          onClick={() => setInfoModal(type)}
          className="absolute top-6 right-6 z-20 text-neutral-400 hover:text-white transition-colors bg-black/50 p-2 rounded-full backdrop-blur-md border border-neutral-700"
        >
          <Info size={20} />
        </button>

        <div className="bg-black/60 px-6 py-2 rounded-full border border-neutral-800 mb-2 z-10 backdrop-blur-md">
          <h3 className="text-xl font-black text-white uppercase tracking-widest">{title}</h3>
        </div>
        <p className="text-xs text-neutral-400 mb-6 z-10 text-center uppercase tracking-wider font-bold">{subtitle}</p>
        
        {/* Pod Core / Window */}
        <div className="flex-1 flex flex-col items-center justify-center mb-8 z-10 w-full relative">
          <div className="absolute inset-0 bg-black/40 rounded-full border-8 border-neutral-800 shadow-inner overflow-hidden">
            <div className={`absolute inset-0 bg-gradient-to-b ${color} opacity-20`}></div>
            {/* Grid lines inside pod */}
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent)', backgroundSize: '30px 30px' }}></div>
          </div>
          
          <div className="relative w-48 h-48 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {(() => {
                const featuredPilots = [
                  { id: 'Torque', tier: 'SSR', label: 'Featured SSR', color: 'text-yellow-400', shadow: 'drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]', bg: 'bg-yellow-500/20', scale: 4 },
                  { id: 'Viper', tier: 'SR', label: 'Featured SR', color: 'text-purple-400', shadow: 'drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]', bg: 'bg-purple-500/20', scale: 3 },
                  { id: 'Goldilocks', tier: 'R', label: 'Featured R', color: 'text-blue-400', shadow: 'drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]', bg: 'bg-blue-500/20', scale: 3 }
                ];
                const featuredPlanes = [
                  { id: 'Hive', tier: 'SSR', label: 'Featured SSR', color: 'text-yellow-400', shadow: 'drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]', bg: 'bg-yellow-500/20', scale: 4 },
                  { id: 'Snipe', tier: 'SR', label: 'Featured SR', color: 'text-purple-400', shadow: 'drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]', bg: 'bg-purple-500/20', scale: 3 }
                ];
                
                const featured = type === 'pilot' ? featuredPilots[slideIndex % featuredPilots.length] : featuredPlanes[slideIndex % featuredPlanes.length];
                const sprite = type === 'pilot' ? PILOTS.find(p => p.id === featured.id)!.sprite : PLANES.find(p => p.id === featured.id)!.sprite;

                return (
                  <motion.div
                    key={featured.id}
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0 flex flex-col items-center justify-center"
                  >
                    <div className="relative z-10">
                      <div className={`absolute inset-0 ${featured.bg} blur-2xl rounded-full animate-pulse`}></div>
                      <motion.div
                        animate={{ y: [-8, 8, -8] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Sprite sprite={sprite} scale={featured.scale} />
                      </motion.div>
                    </div>
                    <div className="absolute bottom-[-30px] text-center w-full bg-black/60 backdrop-blur-sm py-1 rounded-full border border-neutral-700">
                      <span className={`${featured.color} font-black tracking-widest uppercase text-[10px] ${featured.shadow}`}>{featured.label}</span>
                      <h4 className="text-white font-bold text-sm leading-none">{featured.id}</h4>
                    </div>
                  </motion.div>
                );
              })()}
            </AnimatePresence>
          </div>
        </div>
        
        {/* Rates Display */}
        <div className="w-full flex justify-between items-center mb-6 z-10 bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-neutral-800 shadow-inner">
          <div className="flex flex-col items-center flex-1">
            <span className="text-yellow-400 font-black text-sm drop-shadow-[0_0_2px_rgba(250,204,21,0.8)]">SSR</span>
            <span className="text-neutral-400 text-xs font-bold">3%</span>
          </div>
          <div className="w-px h-8 bg-neutral-700"></div>
          <div className="flex flex-col items-center flex-1">
            <span className="text-purple-400 font-black text-sm drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]">SR</span>
            <span className="text-neutral-400 text-xs font-bold">37%</span>
          </div>
          <div className="w-px h-8 bg-neutral-700"></div>
          <div className="flex flex-col items-center flex-1">
            <span className="text-blue-400 font-black text-sm drop-shadow-[0_0_2px_rgba(59,130,246,0.8)]">R</span>
            <span className="text-neutral-400 text-xs font-bold">60%</span>
          </div>
        </div>

        {/* Pull Buttons */}
        <div className="flex gap-3 w-full z-10">
          <button 
            onClick={() => performPull(type, 1)}
            disabled={(progress.intel || 0) < PULL_COST || isPulling !== null}
            className="flex-1 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-neutral-600 rounded-2xl py-3 flex flex-col items-center transition-all hover:scale-105 active:scale-95 shadow-lg"
          >
            <span className="font-black text-white mb-1 uppercase tracking-wider text-sm">Pull 1x</span>
            <div className="flex items-center gap-1 text-cyan-400 text-xs font-bold bg-black/40 px-2 py-0.5 rounded-full">
              <Cpu size={12} />
              {PULL_COST}
            </div>
          </button>
          <button 
            onClick={() => performPull(type, 10)}
            disabled={(progress.intel || 0) < PULL_10_COST || isPulling !== null}
            className={`flex-1 bg-gradient-to-r ${color} hover:brightness-125 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl py-3 flex flex-col items-center transition-all hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.2)] border-2 border-white/20`}
          >
            <span className="font-black text-white mb-1 uppercase tracking-wider text-sm drop-shadow-md">Pull 10x</span>
            <div className="flex items-center gap-1 text-white text-xs font-bold bg-black/30 px-2 py-0.5 rounded-full backdrop-blur-sm">
              <Cpu size={12} />
              {PULL_10_COST}
            </div>
          </button>
        </div>
        
        {/* Pod Base */}
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>
      </div>
    );
  };

  const getSprite = (type: 'pilot' | 'plane', id: string) => {
    if (type === 'pilot') {
      return PILOTS.find(p => p.id === id)?.sprite;
    }
    return PLANES.find(p => p.id === id)?.sprite;
  };

  const getName = (type: 'pilot' | 'plane', id: string) => {
    if (type === 'pilot') {
      return PILOTS.find(p => p.id === id)?.name;
    }
    return PLANES.find(p => p.id === id)?.name;
  };

  return (
    <div className="flex flex-col items-center w-full h-[100dvh] max-w-[800px] max-h-[800px] bg-[#0a0514] border-4 border-neutral-800 p-4 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-900/20 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full flex justify-between items-center mb-8 z-10">
        <h2 className="text-5xl font-black text-white tracking-tighter italic uppercase">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">Gacha</span>
        </h2>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-neutral-900/80 border border-yellow-500/30 px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(250,204,21,0.1)]">
            <Coins className="text-yellow-400" size={24} />
            <span className="text-xl font-black text-yellow-400">{progress.coins}</span>
          </div>
          <button 
            onClick={() => setShowExchangeModal(true)}
            className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 border border-cyan-500/50 px-4 py-2 rounded-xl transition-colors"
            title="Exchange Coins for Intel"
          >
            <span className="text-xs font-bold text-neutral-400 mr-2">Exchange</span>
            <Cpu className="text-cyan-400" size={24} />
          </button>
          <button 
            onClick={() => setShowIntelInfo(true)}
            className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 border border-cyan-500/50 px-4 py-2 rounded-xl transition-colors"
            title="Intel Info"
          >
            <Cpu className="text-cyan-400" size={24} />
            <span className="text-xl font-black text-cyan-400">{progress.intel || 0}</span>
            <Info className="text-cyan-400 ml-1" size={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 w-full flex-1 z-10 overflow-y-auto custom-scrollbar">
        {renderBanner('plane')}
        {renderBanner('pilot')}
      </div>

      <button
        onClick={() => { audioManager.playUISelect(); setScreen('MENU'); }}
        className="mt-6 w-full py-4 text-sm font-black uppercase tracking-[0.3em] text-white bg-neutral-900 border border-neutral-700 rounded-xl hover:bg-white hover:text-black transition-all duration-300 shadow-xl shrink-0 z-10"
      >
        Back to Menu
      </button>

      {/* Pulling Animation Overlay */}
      {isPulling && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center overflow-hidden"
        >
          {isPulling === 'plane' ? (
            // Orb Capsule Animation
            <div className="relative flex flex-col items-center justify-center">
              <motion.div
                className="relative w-48 h-48"
                animate={{
                  y: [0, -10, 0, -10, 0, -20, 0],
                  rotate: [0, -5, 5, -5, 5, 0],
                  scale: [1, 1, 1, 1, 1.1, 1.5],
                  opacity: [1, 1, 1, 1, 1, 0]
                }}
                transition={{ duration: 3.5, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: "easeInOut" }}
              >
                {/* Top Half of Capsule */}
                <motion.div 
                  className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-orange-400 to-orange-600 rounded-t-full border-4 border-b-0 border-orange-300 shadow-[0_0_30px_rgba(249,115,22,0.8)] overflow-hidden"
                  animate={{ y: [0, 0, 0, 0, -50, -150] }}
                  transition={{ duration: 3.5, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: "easeInOut" }}
                >
                  <div className="absolute bottom-0 w-full h-2 bg-orange-200"></div>
                </motion.div>
                
                {/* Bottom Half of Capsule */}
                <motion.div 
                  className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-neutral-800 to-neutral-600 rounded-b-full border-4 border-t-0 border-neutral-500 shadow-[0_0_30px_rgba(0,0,0,0.8)] overflow-hidden"
                  animate={{ y: [0, 0, 0, 0, 50, 150] }}
                  transition={{ duration: 3.5, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: "easeInOut" }}
                >
                  <div className="absolute top-0 w-full h-2 bg-neutral-400"></div>
                </motion.div>

                {/* Inner Light */}
                <motion.div
                  className="absolute inset-0 m-auto w-16 h-16 bg-white rounded-full blur-xl"
                  animate={{ scale: [0, 0, 0, 0, 5, 20], opacity: [0, 0, 0, 0, 1, 1] }}
                  transition={{ duration: 3.5, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: "easeInOut" }}
                />
              </motion.div>
              <motion.div 
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 1.16, repeat: 3 }}
                className="mt-12 text-3xl font-black uppercase tracking-[0.5em] text-orange-400 drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]"
              >
                Constructing...
              </motion.div>
            </div>
          ) : (
            // Application Letter Animation
            <div className="relative flex flex-col items-center justify-center">
              <motion.div
                className="relative w-64 h-80 bg-neutral-100 rounded-sm shadow-[0_0_40px_rgba(255,255,255,0.2)] p-6 flex flex-col"
                initial={{ y: 200, opacity: 0, rotateX: 45 }}
                animate={{ 
                  y: [200, 0, 0, 0, 0], 
                  opacity: [0, 1, 1, 1, 0],
                  rotateX: [45, 0, 0, 0, 0],
                  scale: [1, 1, 1, 1.1, 1.5]
                }}
                transition={{ duration: 3.5, times: [0, 0.2, 0.5, 0.8, 1], ease: "easeInOut" }}
              >
                {/* Letter Content */}
                <div className="w-full h-4 bg-neutral-300 mb-4 rounded"></div>
                <div className="w-3/4 h-3 bg-neutral-300 mb-2 rounded"></div>
                <div className="w-5/6 h-3 bg-neutral-300 mb-2 rounded"></div>
                <div className="w-full h-3 bg-neutral-300 mb-2 rounded"></div>
                <div className="w-2/3 h-3 bg-neutral-300 mb-8 rounded"></div>
                
                <div className="mt-auto self-end w-32 border-b-2 border-neutral-400 relative">
                  {/* Signature Scribble */}
                  <motion.svg 
                    className="absolute bottom-0 left-0 w-full h-12 text-blue-800"
                    viewBox="0 0 100 40"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: [0, 0, 1, 1, 1], opacity: [0, 0, 1, 1, 1] }}
                    transition={{ duration: 3.5, times: [0, 0.3, 0.6, 0.8, 1], ease: "easeInOut" }}
                  >
                    <motion.path
                      d="M 10 30 Q 20 10 30 25 T 50 20 T 70 35 T 90 15"
                      fill="transparent"
                      strokeWidth="3"
                      stroke="currentColor"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                  {/* Pen */}
                  <motion.div
                    className="absolute bottom-4 left-0 text-3xl"
                    initial={{ x: -20, y: -20, opacity: 0 }}
                    animate={{ 
                      x: [-20, -20, 10, 30, 50, 70, 90, 120], 
                      y: [-20, -20, 10, -5, 10, 5, -10, -40],
                      opacity: [0, 0, 1, 1, 1, 1, 0, 0]
                    }}
                    transition={{ duration: 3.5, times: [0, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 1], ease: "easeInOut" }}
                  >
                    🖊️
                  </motion.div>
                </div>
                
                {/* Approved Stamp */}
                <motion.div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-4 border-red-600 text-red-600 font-black text-4xl p-2 rounded-lg rotate-[-15deg]"
                  initial={{ scale: 3, opacity: 0 }}
                  animate={{ scale: [3, 3, 1, 1, 1], opacity: [0, 0, 0, 1, 1] }}
                  transition={{ duration: 3.5, times: [0, 0.6, 0.7, 0.7, 1], ease: "easeIn" }}
                >
                  APPROVED
                </motion.div>
              </motion.div>
              <motion.div 
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 1.16, repeat: 3 }}
                className="mt-12 text-3xl font-black uppercase tracking-[0.5em] text-blue-400 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]"
              >
                Recruiting...
              </motion.div>
            </div>
          )}
        </motion.div>
      )}

      {/* Results Modal */}
      {pullResults && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          {pullResults.some(r => r.tier === 'SSR') && (
            <motion.div 
              className="absolute inset-0 bg-yellow-500/20 pointer-events-none"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          )}
          <motion.div 
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`bg-neutral-900 border-2 ${pullResults.some(r => r.tier === 'SSR') ? 'border-yellow-500 shadow-[0_0_50px_rgba(250,204,21,0.3)]' : 'border-neutral-700'} rounded-2xl p-6 max-w-2xl w-full flex flex-col items-center relative overflow-hidden`}
          >
            {pullResults.some(r => r.tier === 'SSR') && (
              <motion.div 
                className="absolute -top-20 -left-20 w-64 h-64 bg-yellow-500/20 rounded-full blur-3xl pointer-events-none"
                animate={{ 
                  scale: [1, 1.5, 1],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ duration: 3, repeat: Infinity }}
              />
            )}
            <h3 className="text-3xl font-black text-white uppercase tracking-widest mb-8 z-10">Acquired</h3>
            
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              {(pullResults || []).map((result, idx) => {
                const isSSR = result.tier === 'SSR';
                const isSR = result.tier === 'SR';
                
                return (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: idx * 0.1,
                    type: "spring",
                    stiffness: 200
                  }}
                  className={`relative w-24 h-24 rounded-xl border-2 flex flex-col items-center justify-center bg-black/50 ${
                    isSSR ? 'border-yellow-500 shadow-[0_0_25px_rgba(250,204,21,0.6)]' : 
                    isSR ? 'border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 
                    'border-blue-500'
                  }`}
                >
                  {isSSR && (
                    <motion.div 
                      className="absolute inset-0 rounded-xl bg-yellow-500/20"
                      animate={{ opacity: [0.2, 0.5, 0.2] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                  <div className="absolute top-1 left-1 flex z-10">
                    {isSSR ? (
                      <><Star size={10} className="text-yellow-400 fill-yellow-400" /><Star size={10} className="text-yellow-400 fill-yellow-400" /><Star size={10} className="text-yellow-400 fill-yellow-400" /></>
                    ) : isSR ? (
                      <><Star size={10} className="text-purple-400 fill-purple-400" /><Star size={10} className="text-purple-400 fill-purple-400" /></>
                    ) : (
                      <Star size={10} className="text-blue-400 fill-blue-400" />
                    )}
                  </div>
                  
                  <div className="z-10">
                    <Sprite sprite={getSprite(result.type, result.id)!} scale={1.5} />
                  </div>
                  
                  <div className="absolute bottom-1 w-full text-center z-10">
                    <span className={`text-[9px] font-bold uppercase bg-black/80 px-1 rounded ${isSSR ? 'text-yellow-400' : 'text-white'}`}>
                      {getName(result.type, result.id)}
                    </span>
                  </div>

                  {result.isDuplicate && (
                    <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center flex-col z-20">
                      <span className="text-xs font-bold text-yellow-400 uppercase">Duplicate</span>
                      <span className="text-[10px] text-neutral-300">
                        +1 Shard
                      </span>
                    </div>
                  )}
                </motion.div>
              )})}
            </div>
            
            <button 
              onClick={() => setPullResults(null)}
              className="bg-white text-black font-black uppercase tracking-widest px-8 py-3 rounded-xl hover:bg-neutral-200 transition-colors z-10"
            >
              Confirm
            </button>
          </motion.div>
        </motion.div>
      )}
      {/* Info Modal */}
      {infoModal && (
        <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border-2 border-neutral-700 rounded-2xl p-6 max-w-lg w-full flex flex-col relative">
            <button 
              onClick={() => setInfoModal(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            >
              <X size={24} />
            </button>
            <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-6">
              {infoModal === 'pilot' ? 'Pilot Drop Rates' : 'Plane Drop Rates'}
            </h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center border-b border-neutral-700 pb-2 mb-2">
                  <span className="text-yellow-400 font-black drop-shadow-[0_0_2px_rgba(250,204,21,0.8)]">SSR (3%)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {((infoModal === 'pilot' ? PILOT_POOLS.SSR : PLANE_POOLS.SSR) || []).map(id => (
                    <span key={id} className="bg-neutral-800 px-2 py-1 rounded text-sm text-white border border-yellow-500/50">
                      {getName(infoModal, id)}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center border-b border-neutral-700 pb-2 mb-2">
                  <span className="text-purple-400 font-black drop-shadow-[0_0_2px_rgba(168,85,247,0.8)]">SR (37%)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {((infoModal === 'pilot' ? PILOT_POOLS.SR : PLANE_POOLS.SR) || []).map(id => (
                    <span key={id} className="bg-neutral-800 px-2 py-1 rounded text-sm text-white border border-neutral-700">
                      {getName(infoModal, id)}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center border-b border-neutral-700 pb-2 mb-2">
                  <span className="text-blue-400 font-black drop-shadow-[0_0_2px_rgba(59,130,246,0.8)]">R (60%)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {((infoModal === 'pilot' ? PILOT_POOLS.R : PLANE_POOLS.R) || []).map(id => (
                    <span key={id} className="bg-neutral-800 px-2 py-1 rounded text-sm text-white border border-neutral-700">
                      {getName(infoModal, id)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Intel Info Modal */}
      {showIntelInfo && (
        <IntelInfoModal progress={progress} onClose={() => setShowIntelInfo(false)} />
      )}

      {/* Exchange Modal */}
      {showExchangeModal && (
        <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border-2 border-neutral-700 rounded-2xl p-6 max-w-sm w-full flex flex-col relative">
            <button 
              onClick={() => setShowExchangeModal(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            >
              <X size={24} />
            </button>
            <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
              <Cpu className="text-cyan-400" /> Exchange Intel
            </h3>
            
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={() => setExchangeAmount(1)}
                className={`flex-1 py-3 rounded-xl font-black border-2 transition-colors ${exchangeAmount === 1 ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-500'}`}
              >
                1x
              </button>
              <button
                onClick={() => setExchangeAmount(10)}
                className={`flex-1 py-3 rounded-xl font-black border-2 transition-colors ${exchangeAmount === 10 ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-500'}`}
              >
                10x
              </button>
            </div>

            <div className="flex flex-col items-center gap-2 mb-8 bg-neutral-800 p-4 rounded-xl border border-neutral-700">
              <span className="text-neutral-400 font-bold uppercase text-sm">Cost</span>
              <div className="flex items-center gap-2">
                <Coins className="text-yellow-400" size={24} />
                <span className={`text-2xl font-black ${progress.coins >= INTEL_EXCHANGE_COST * exchangeAmount ? 'text-yellow-400' : 'text-red-500'}`}>
                  {(INTEL_EXCHANGE_COST * exchangeAmount).toLocaleString()}
                </span>
              </div>
            </div>

            <button 
              onClick={exchangeIntel}
              disabled={progress.coins < INTEL_EXCHANGE_COST * exchangeAmount || (progress.dailyIntel?.date === new Date().toISOString().split('T')[0] ? progress.dailyIntel.exchange : 0) + exchangeAmount > 10}
              className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-black uppercase tracking-widest px-8 py-4 rounded-xl transition-colors"
            >
              {((progress.dailyIntel?.date === new Date().toISOString().split('T')[0] ? progress.dailyIntel.exchange : 0) + exchangeAmount > 10) ? 'Daily Limit Reached' : 'Confirm Exchange'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
