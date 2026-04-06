import { ScreenState, AppSettings } from '../types';
import { Star, Lock, CheckCircle2, Map as MapIcon, ChevronUp, ChevronDown, X, Play } from 'lucide-react';
import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sprite, SPRITES } from './Sprite';

export default function MapScreen({ 
  setScreen, 
  settings, 
  progress, 
  setSelectedStage,
  selectedWorld
}: { 
  setScreen: (s: ScreenState) => void; 
  settings: AppSettings;
  progress: { completedStages: number[], stageStars?: Record<number, number> };
  setSelectedStage: (s: number) => void;
  selectedWorld: number;
}) {
  const isOpenAll = settings.devOptions.openAllStages;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [previewStage, setPreviewStage] = useState<number | null>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, []);

  const worldLevels = {
    1: [
      { id: 1, x: 150, y: 1000, name: 'The Outskirts', desc: 'Enemy patrols detected.' },
      { id: 2, x: 300, y: 800, name: 'Iron Valley', desc: 'Heavy armor division.' },
      { id: 3, x: 200, y: 600, name: 'Thunder Peaks', desc: 'High altitude combat.' },
      { id: 4, x: 400, y: 400, name: 'The Citadel', desc: 'Enemy headquarters.' },
      { id: 5, x: 300, y: 200, name: 'Core Reactor', desc: 'The final stand.' },
    ],
    2: [
      { id: 6, x: 150, y: 1000, name: 'Asteroid Belt', desc: 'Navigate the debris.' },
      { id: 7, x: 300, y: 800, name: 'Pirate Outpost', desc: 'Rogue faction base.' },
      { id: 8, x: 200, y: 600, name: 'Nebula Storm', desc: 'Low visibility combat.' },
      { id: 9, x: 400, y: 400, name: 'Warp Gate', desc: 'Dimensional anomaly.' },
      { id: 10, x: 300, y: 200, name: 'Dreadnought', desc: 'Massive capital ship.' },
    ],
    3: [
      { id: 11, x: 150, y: 1000, name: 'Abyssal Zone', desc: 'Entering the unknown.' },
      { id: 12, x: 300, y: 800, name: 'Alien Hive', desc: 'Biological threat.' },
      { id: 13, x: 200, y: 600, name: 'Crystal Caves', desc: 'Energy reflections.' },
      { id: 14, x: 400, y: 400, name: 'The Monolith', desc: 'Ancient structure.' },
      { id: 15, x: 300, y: 200, name: 'Singularity', desc: 'The ultimate challenge.' },
    ]
  };

  const currentLevels = worldLevels[selectedWorld as keyof typeof worldLevels] || worldLevels[1];

  const isUnlocked = (levelId: number) => {
    if (levelId === 1 || (isOpenAll && levelId <= 15)) return true;
    if (settings.devOptions.unlockWorld2AndGauntlet2 && levelId >= 6 && levelId <= 10) return true;
    if (settings.devOptions.unlockWorld3AndGauntlet3 && levelId >= 11 && levelId <= 15) return true;
    return (progress.completedStages || []).includes(levelId - 1);
  };

  const handleLevelSelect = (levelId: number) => {
    if (isUnlocked(levelId)) {
      setPreviewStage(levelId);
    }
  };

  const startGame = (levelId: number) => {
    setSelectedStage(levelId);
    setScreen('GAME');
  };

  const getBossInfo = (levelId: number) => {
    switch (levelId) {
      case 1:
      case 2: return { name: 'Ancient Dragon', sprite: SPRITES.boss, color: 'text-red-500' };
      case 3: return { name: 'Dreadnought', sprite: SPRITES.dreadnought, color: 'text-indigo-500' };
      case 4: return { name: 'Annihilator', sprite: SPRITES.annihilator, color: 'text-purple-500' };
      case 5: return { name: 'Behemoth', sprite: SPRITES.behemoth, color: 'text-gray-500' };
      case 6:
      case 7: return { name: 'Corsair', sprite: SPRITES.corsair, color: 'text-rose-500' };
      case 8:
      case 9: return { name: 'Void Ray', sprite: SPRITES.void_ray, color: 'text-fuchsia-500' };
      case 10: return { name: 'Star Eater', sprite: SPRITES.star_eater, color: 'text-zinc-500' };
      case 11: return { name: 'Nebula Serpent', sprite: SPRITES.nebula_serpent, color: 'text-green-500' };
      case 12: return { name: 'Gravity Core', sprite: SPRITES.gravity_core, color: 'text-indigo-500' };
      case 13: return { name: 'Plasma Titan', sprite: SPRITES.plasma_titan, color: 'text-orange-500' };
      case 14: return { name: 'Chronos Guard', sprite: SPRITES.chronos_guard, color: 'text-cyan-500' };
      case 15: return { name: 'The Singularity', sprite: SPRITES.the_singularity, color: 'text-gray-500' };
      default: return { name: 'Unknown', sprite: SPRITES.boss, color: 'text-white' };
    }
  };

  const scrollMap = (direction: 'up' | 'down') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      scrollContainerRef.current.scrollBy({
        top: direction === 'up' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const getBackgroundTheme = () => {
    switch(selectedWorld) {
      case 1:
        return {
          bg: 'bg-[#020617]',
          radial: 'rgba(59,130,246,0.15)',
          grid: '#1e3a8a',
          gradientVia: '#020617',
          pathStroke: 'rgba(59, 130, 246, 0.6)',
          titleFrom: 'from-blue-300',
          titleTo: 'to-cyan-500',
          iconColor: 'text-blue-500',
          nodeBorder: 'border-blue-500',
          nodeHoverBorder: 'hover:border-blue-300',
          nodeShadow: 'shadow-[0_0_20px_rgba(59,130,246,0.3)]',
          nodeHoverShadow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.6)]',
          nodeText: 'text-blue-500',
          nodeTextShadow: 'drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]',
          nodeGlow: 'bg-blue-500/10',
          tooltipHoverBorder: 'group-hover:border-blue-500/50'
        };
      case 2:
        return {
          bg: 'bg-[#170226]',
          radial: 'rgba(168,85,247,0.15)',
          grid: '#581c87',
          gradientVia: '#170226',
          pathStroke: 'rgba(168, 85, 247, 0.6)',
          titleFrom: 'from-purple-300',
          titleTo: 'to-fuchsia-500',
          iconColor: 'text-purple-500',
          nodeBorder: 'border-purple-500',
          nodeHoverBorder: 'hover:border-purple-300',
          nodeShadow: 'shadow-[0_0_20px_rgba(168,85,247,0.3)]',
          nodeHoverShadow: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.6)]',
          nodeText: 'text-purple-500',
          nodeTextShadow: 'drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]',
          nodeGlow: 'bg-purple-500/10',
          tooltipHoverBorder: 'group-hover:border-purple-500/50'
        };
      case 3:
        return {
          bg: 'bg-[#2a0808]',
          radial: 'rgba(239,68,68,0.15)',
          grid: '#7f1d1d',
          gradientVia: '#2a0808',
          pathStroke: 'rgba(239, 68, 68, 0.6)',
          titleFrom: 'from-red-300',
          titleTo: 'to-orange-500',
          iconColor: 'text-red-500',
          nodeBorder: 'border-red-500',
          nodeHoverBorder: 'hover:border-red-300',
          nodeShadow: 'shadow-[0_0_20px_rgba(239,68,68,0.3)]',
          nodeHoverShadow: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.6)]',
          nodeText: 'text-red-500',
          nodeTextShadow: 'drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]',
          nodeGlow: 'bg-red-500/10',
          tooltipHoverBorder: 'group-hover:border-red-500/50'
        };
      default:
        return {
          bg: 'bg-[#05020a]',
          radial: 'rgba(100,50,255,0.1)',
          grid: '#4a4a4a',
          gradientVia: '#05020a',
          pathStroke: 'rgba(255, 215, 0, 0.6)',
          titleFrom: 'from-yellow-300',
          titleTo: 'to-orange-500',
          iconColor: 'text-yellow-500',
          nodeBorder: 'border-yellow-500',
          nodeHoverBorder: 'hover:border-yellow-300',
          nodeShadow: 'shadow-[0_0_20px_rgba(255,215,0,0.3)]',
          nodeHoverShadow: 'hover:shadow-[0_0_30px_rgba(255,215,0,0.6)]',
          nodeText: 'text-yellow-500',
          nodeTextShadow: 'drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]',
          nodeGlow: 'bg-yellow-500/10',
          tooltipHoverBorder: 'group-hover:border-yellow-500/50'
        };
    }
  };

  const theme = getBackgroundTheme();

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`flex flex-col items-center w-full h-[100dvh] max-w-[600px] max-h-[800px] ${theme.bg} border-4 border-neutral-700 relative overflow-hidden`}
    >
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0" style={{ background: `radial-gradient(circle at center, ${theme.radial} 0%, transparent 100%)` }}></div>
        
        {/* World Specific Effects */}
        {selectedWorld === 2 && (
          <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(1px 1px at 20px 30px, #fff, rgba(0,0,0,0)), radial-gradient(1px 1px at 40px 70px, #fff, rgba(0,0,0,0)), radial-gradient(2px 2px at 90px 40px, #fff, rgba(0,0,0,0)), radial-gradient(2px 2px at 160px 120px, #fff, rgba(0,0,0,0))', backgroundSize: '200px 200px' }}></div>
        )}
        {selectedWorld === 3 && (
          <div className="absolute inset-0 opacity-20 mix-blend-color-dodge" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.05\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}></div>
        )}

        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `linear-gradient(${theme.grid} 1px, transparent 1px), linear-gradient(90deg, ${theme.grid} 1px, transparent 1px)`, backgroundSize: '40px 40px', transform: 'perspective(500px) rotateX(60deg) scale(2)', transformOrigin: 'top center' }}></div>
        <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent, ${theme.gradientVia} 50%, ${theme.gradientVia})` }}></div>
      </div>
      
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
        className="absolute top-8 z-20 flex items-center gap-4 bg-neutral-900/80 px-4 sm:px-8 py-2 sm:py-4 rounded-2xl border-2 border-neutral-700 shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-sm"
      >
        <MapIcon size={40} className={theme.iconColor} />
        <h2 className={`text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r ${theme.titleFrom} ${theme.titleTo} tracking-widest`}>
          CAMPAIGN
        </h2>
      </motion.div>

      {/* Scroll Buttons */}
      {settings.showMapScrollButtons && (
        <>
          <button 
            onClick={() => scrollMap('up')}
            className="absolute right-6 top-32 z-20 p-3 bg-neutral-800/80 border-2 border-neutral-600 rounded-full text-white hover:bg-neutral-700 hover:border-yellow-400 hover:text-yellow-400 transition-all shadow-lg backdrop-blur-sm"
          >
            <ChevronUp size={24} />
          </button>
          <button 
            onClick={() => scrollMap('down')}
            className="absolute right-6 bottom-32 z-20 p-3 bg-neutral-800/80 border-2 border-neutral-600 rounded-full text-white hover:bg-neutral-700 hover:border-yellow-400 hover:text-yellow-400 transition-all shadow-lg backdrop-blur-sm"
          >
            <ChevronDown size={24} />
          </button>
        </>
      )}

      {/* Scrollable Map Container */}
      <div 
        ref={scrollContainerRef}
        className="w-full h-full overflow-y-auto overflow-x-hidden scrollbar-hide relative z-10"
        style={{ scrollBehavior: 'smooth' }}
      >
        <div className="relative w-full h-[1200px]">
          {/* Map Path */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <svg width="100%" height="100%" viewBox="0 0 600 1200" preserveAspectRatio="none" className="w-full h-full">
              <path 
                d="M 150 1000 L 300 800 L 200 600 L 400 400 L 300 200" 
                fill="none" 
                stroke="rgba(255, 255, 255, 0.1)" 
                strokeWidth="8" 
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path 
                d="M 150 1000 L 300 800 L 200 600 L 400 400 L 300 200" 
                fill="none" 
                stroke={theme.pathStroke} 
                strokeWidth="4" 
                strokeDasharray="10,15"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-[dash_20s_linear_infinite]"
              />
            </svg>
          </div>

          {currentLevels.map((level, index) => {
            const unlocked = isUnlocked(level.id);
            const completed = (progress.completedStages || []).includes(level.id);
            const stars = progress.stageStars?.[level.id] || 0;
            
            return (
              <motion.div 
                key={level.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 * index, type: "spring", stiffness: 200, damping: 15 }}
                style={{ left: `${(level.x / 600) * 100}%`, top: level.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group z-10"
              >
              <button
                onClick={() => handleLevelSelect(level.id)}
                disabled={!unlocked}
                className={`
                  relative w-20 h-20 rounded-2xl border-4 flex items-center justify-center transition-all duration-300
                  ${unlocked 
                    ? `bg-gradient-to-br from-neutral-800 to-neutral-900 ${theme.nodeBorder} ${theme.nodeHoverBorder} ${theme.nodeShadow} ${theme.nodeHoverShadow} cursor-pointer` 
                    : 'bg-neutral-900 border-neutral-700 cursor-not-allowed opacity-60'}
                  ${completed ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]' : ''}
                `}
              >
                {/* Inner glow */}
                {unlocked && <div className={`absolute inset-0 rounded-xl ${theme.nodeGlow} opacity-0 group-hover:opacity-100 transition-opacity`}></div>}
                
                {completed ? (
                  <CheckCircle2 size={32} className="text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                ) : unlocked ? (
                  <span className={`text-3xl font-black ${theme.nodeText} ${theme.nodeTextShadow}`}>{level.id}</span>
                ) : (
                  <Lock size={28} className="text-neutral-500" />
                )}
                
                {/* Stage indicator dot */}
                {unlocked && !completed && (
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full border-2 border-neutral-900 animate-pulse"></div>
                )}

                {/* Stars */}
                {completed && stars > 0 && (
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-0.5 bg-neutral-900/80 px-2 py-0.5 rounded-full border border-neutral-700">
                    {[1, 2, 3].map(star => (
                      <Star 
                        key={star} 
                        size={12} 
                        className={star <= stars ? "text-yellow-400 fill-yellow-400" : "text-neutral-600"} 
                      />
                    ))}
                  </div>
                )}
              </button>
              
              {/* Tooltip / Label */}
              <div className={`
                mt-4 flex flex-col items-center bg-neutral-900/90 px-4 py-2 rounded-lg border border-neutral-700 backdrop-blur-sm
                transition-all duration-300 ${unlocked ? 'opacity-100 translate-y-0' : 'opacity-50'}
                ${theme.tooltipHoverBorder} group-hover:shadow-[0_4px_20px_rgba(0,0,0,0.5)]
              `}>
                <span className={`text-sm font-bold whitespace-nowrap tracking-wider uppercase ${unlocked ? 'text-white' : 'text-neutral-500'}`}>
                  {level.name}
                </span>
                {unlocked && (
                  <span className="text-xs text-neutral-400 mt-1 max-w-[120px] text-center leading-tight">
                    {level.desc}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setScreen('MENU')}
        className="absolute bottom-8 px-8 py-4 text-xl font-bold text-white bg-neutral-800/80 backdrop-blur-sm border-2 border-neutral-600 rounded-xl hover:bg-neutral-700 hover:border-yellow-400 transition-all shadow-[0_0_20px_rgba(0,0,0,0.5)] z-20"
      >
        RETURN TO BASE
      </motion.button>

      {/* Stage Preview Modal */}
      <AnimatePresence>
        {previewStage !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-neutral-900 border-2 border-neutral-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => setPreviewStage(null)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-white transition-colors z-10"
              >
                <X size={24} />
              </button>

              {(() => {
                const level = currentLevels.find(l => l.id === previewStage);
                const bossInfo = getBossInfo(previewStage);
                const stars = progress.stageStars?.[previewStage] || 0;
                const completed = (progress.completedStages || []).includes(previewStage);

                return (
                  <div className="flex flex-col items-center text-center">
                    <div className="text-sm font-mono text-neutral-400 mb-1 tracking-widest">STAGE {previewStage}</div>
                    <h3 className="text-3xl font-bold text-white mb-2">{level?.name}</h3>
                    <p className="text-neutral-400 text-sm mb-6">{level?.desc}</p>

                    <div className="w-full bg-neutral-800 rounded-xl p-4 mb-6 border border-neutral-700 relative overflow-hidden">
                      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_100%)]"></div>
                      <div className="flex flex-col items-center relative z-10">
                        <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-3">Target</span>
                        <div className="w-24 h-24 flex items-center justify-center mb-3">
                          <Sprite sprite={bossInfo.sprite} scale={4} />
                        </div>
                        <span className={`font-bold uppercase tracking-wider ${bossInfo.color}`}>{bossInfo.name}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-2 mb-8 w-full">
                      <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Clear Record</span>
                      <div className="flex gap-2 bg-neutral-800 px-6 py-3 rounded-full border border-neutral-700">
                        {[1, 2, 3].map(star => (
                          <Star 
                            key={star} 
                            size={32} 
                            className={`transition-all duration-500 ${star <= stars ? "text-yellow-400 fill-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "text-neutral-700"}`} 
                          />
                        ))}
                      </div>
                      {completed && (
                        <span className="text-xs text-neutral-400 mt-1">
                          {stars === 3 ? 'Perfect Clear (75%+ HP)' : stars === 2 ? 'Great Clear (30%+ HP)' : 'Cleared'}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => startGame(previewStage)}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-[0_0_15px_rgba(37,99,235,0.5)]"
                    >
                      <Play size={20} className="fill-white" />
                      COMMENCE OPERATION
                    </button>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
