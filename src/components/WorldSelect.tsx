import { ScreenState, AppSettings } from '../types';
import { Globe, Lock, ChevronLeft, Play, Skull } from 'lucide-react';
import { motion } from 'motion/react';
import { Sprite, SPRITES } from './Sprite';

export default function WorldSelect({ 
  setScreen, 
  mode,
  progress,
  setSelectedWorld,
  settings
}: { 
  setScreen: (s: ScreenState) => void;
  mode: 'CAMPAIGN' | 'BOSS_RUSH';
  progress: { completedStages: number[], completedGauntlets?: number[] };
  setSelectedWorld: (w: number) => void;
  settings: AppSettings;
}) {
  const isOpenAll = settings.devOptions.openAllStages;
  const isWorld2Unlocked = progress.completedStages.includes(5) || settings.devOptions.unlockWorld2AndGauntlet2;
  const isWorld3Unlocked = progress.completedStages.includes(10) || settings.devOptions.unlockWorld3AndGauntlet3;
  const isGauntlet2Unlocked = settings.devOptions.unlockWorld2AndGauntlet2 || (progress.completedGauntlets || []).includes(1);
  const isGauntlet3Unlocked = settings.devOptions.unlockWorld3AndGauntlet3 || (progress.completedGauntlets || []).includes(1);

  const handleWorldSelect = (world: number) => {
    setSelectedWorld(world);
    if (mode === 'CAMPAIGN') {
      setScreen('MAP');
    } else {
      setScreen('BOSS_RUSH');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center w-full h-[100dvh] max-w-[600px] max-h-[800px] bg-[#05020a] border-4 border-neutral-800 relative overflow-hidden p-6 sm:p-8"
    >
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,${mode === 'CAMPAIGN' ? 'rgba(59,130,246,0.1)' : 'rgba(239,68,68,0.1)'}_0%,transparent_100%)]`}></div>
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(#4a4a4a 1px, transparent 1px), linear-gradient(90deg, #4a4a4a 1px, transparent 1px)', backgroundSize: '40px 40px', transform: 'perspective(500px) rotateX(60deg) scale(2)', transformOrigin: 'top center' }}></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#05020a]/50 to-[#05020a]"></div>
      </div>
      
      {/* Header */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
        className="z-20 flex flex-col items-center mb-10 mt-4"
      >
        <div className={`flex items-center justify-center w-20 h-20 rounded-full bg-neutral-900 border-2 shadow-[0_0_30px_rgba(0,0,0,0.5)] mb-4 ${mode === 'CAMPAIGN' ? 'border-blue-500/50 shadow-blue-500/20' : 'border-red-500/50 shadow-red-500/20'}`}>
          {mode === 'CAMPAIGN' ? <Globe size={40} className="text-blue-500" /> : <Skull size={40} className="text-red-500" />}
        </div>
        <h2 className={`text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r tracking-widest uppercase text-center ${mode === 'CAMPAIGN' ? 'from-blue-400 to-cyan-400' : 'from-red-400 to-orange-400'}`}>
          {mode === 'CAMPAIGN' ? 'SELECT WORLD' : 'BOSS RUSH'}
        </h2>
        <p className="text-neutral-400 mt-2 font-mono text-sm tracking-widest uppercase">
          {mode === 'CAMPAIGN' ? 'Sector Alpha - The Outskirts' : 'Maximum Threat Level'}
        </p>
      </motion.div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="w-full flex flex-col gap-4 z-20 flex-1 overflow-y-auto pb-24 no-scrollbar"
      >
        <motion.button
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleWorldSelect(1)}
          className={`w-full flex items-center justify-end bg-neutral-900/80 border-2 rounded-2xl p-0 transition-all group relative overflow-hidden h-32 sm:h-40 ${mode === 'CAMPAIGN' ? 'border-blue-500/50 hover:border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:shadow-[0_0_25px_rgba(59,130,246,0.3)]' : 'border-red-500/50 hover:border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.15)] hover:shadow-[0_0_25px_rgba(239,68,68,0.3)]'}`}
        >
          <div className={`absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity ${mode === 'CAMPAIGN' ? 'from-blue-500/10 to-transparent' : 'from-red-500/10 to-transparent'}`}></div>
          
          <div className="absolute left-0 top-0 bottom-0 w-2/3 overflow-hidden flex items-center justify-start pl-4 sm:pl-8 opacity-70 group-hover:opacity-100 transition-opacity">
            <div className="scale-[2] sm:scale-[3] origin-left">
              <Sprite sprite={SPRITES.behemoth} scale={4} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neutral-900/80 to-neutral-900"></div>
          </div>

          <div className="flex flex-col items-end text-right relative z-10 pr-6 sm:pr-8">
            <div className={`text-xs font-mono mb-1 tracking-widest ${mode === 'CAMPAIGN' ? 'text-blue-400' : 'text-red-400'}`}>
              {mode === 'CAMPAIGN' ? 'SECTOR 01' : 'GAUNTLET 01'}
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-1 flex items-center gap-2">
              {mode === 'CAMPAIGN' ? 'The Outskirts' : 'Alpha Protocol'}
              <ChevronLeft size={24} className="rotate-180 text-white" />
            </h3>
            <p className="text-neutral-400 text-sm">
              {mode === 'CAMPAIGN' ? '5 Stages • 5 Bosses' : 'All Bosses • No Mercy'}
            </p>
          </div>
        </motion.button>

        <motion.button
          variants={itemVariants}
          whileHover={((!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked)) ? {} : { scale: 1.02 }}
          whileTap={((!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked)) ? {} : { scale: 0.98 }}
          onClick={() => handleWorldSelect(2)}
          disabled={(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked)}
          className={`w-full flex items-center justify-end bg-neutral-900/50 border-2 rounded-2xl p-0 transition-all group relative overflow-hidden h-32 sm:h-40 ${(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked) ? 'border-neutral-800 opacity-60 cursor-not-allowed' : (mode === 'CAMPAIGN' ? 'border-blue-500/50 hover:border-blue-400 hover:bg-neutral-800 cursor-pointer shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:shadow-[0_0_25px_rgba(59,130,246,0.3)]' : 'border-red-500/50 hover:border-red-400 hover:bg-neutral-800 cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.15)] hover:shadow-[0_0_25px_rgba(239,68,68,0.3)]')}`}
        >
          {!((!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked)) && <div className={`absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity ${mode === 'CAMPAIGN' ? 'from-blue-500/10 to-transparent' : 'from-red-500/10 to-transparent'}`}></div>}
          
          <div className={`absolute left-0 top-0 bottom-0 w-2/3 overflow-hidden flex items-center justify-start pl-4 sm:pl-8 transition-opacity ${(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked) ? 'opacity-30 grayscale' : 'opacity-70 group-hover:opacity-100'}`}>
            <div className="scale-[2] sm:scale-[3] origin-left">
              <Sprite sprite={SPRITES.star_eater} scale={4} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neutral-900/80 to-neutral-900"></div>
          </div>

          <div className="flex flex-col items-end text-right relative z-10 pr-6 sm:pr-8">
            <div className={`text-xs font-mono mb-1 tracking-widest ${(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked) ? 'text-neutral-500' : (mode === 'CAMPAIGN' ? 'text-blue-400' : 'text-red-400')}`}>
              {mode === 'CAMPAIGN' ? 'SECTOR 02' : 'GAUNTLET 02'}
            </div>
            <h3 className={`text-2xl sm:text-3xl font-bold mb-1 flex items-center gap-2 ${(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked) ? 'text-neutral-600' : 'text-white'}`}>
              {mode === 'CAMPAIGN' ? 'Deep Space' : 'Omega Protocol'}
              {(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked) ? <Lock size={24} className="text-neutral-600" /> : <ChevronLeft size={24} className="rotate-180 text-white" />}
            </h3>
            <p className={(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked) ? "text-neutral-700 text-sm" : "text-neutral-400 text-sm"}>
              {(!isWorld2Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet2Unlocked) ? 'Classified' : (mode === 'CAMPAIGN' ? '5 Stages • 5 Bosses' : 'All Bosses • No Mercy')}
            </p>
          </div>
        </motion.button>
        
        <motion.button
          variants={itemVariants}
          whileHover={((!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked)) ? {} : { scale: 1.02 }}
          whileTap={((!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked)) ? {} : { scale: 0.98 }}
          onClick={() => handleWorldSelect(3)}
          disabled={(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked)}
          className={`w-full flex items-center justify-end bg-neutral-900/50 border-2 rounded-2xl p-0 transition-all group relative overflow-hidden h-32 sm:h-40 ${(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked) ? 'border-neutral-800 opacity-60 cursor-not-allowed' : (mode === 'CAMPAIGN' ? 'border-blue-500/50 hover:border-blue-400 hover:bg-neutral-800 cursor-pointer shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:shadow-[0_0_25px_rgba(59,130,246,0.3)]' : 'border-red-500/50 hover:border-red-400 hover:bg-neutral-800 cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.15)] hover:shadow-[0_0_25px_rgba(239,68,68,0.3)]')}`}
        >
          {!((!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked)) && <div className={`absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity ${mode === 'CAMPAIGN' ? 'from-blue-500/10 to-transparent' : 'from-red-500/10 to-transparent'}`}></div>}
          
          <div className={`absolute left-0 top-0 bottom-0 w-2/3 overflow-hidden flex items-center justify-start pl-4 sm:pl-8 transition-opacity ${(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked) ? 'opacity-30 grayscale' : 'opacity-70 group-hover:opacity-100'}`}>
            <div className="scale-[2] sm:scale-[3] origin-left">
              <Sprite sprite={SPRITES.the_singularity} scale={4} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neutral-900/80 to-neutral-900"></div>
          </div>

          <div className="flex flex-col items-end text-right relative z-10 pr-6 sm:pr-8">
            <div className={`text-xs font-mono mb-1 tracking-widest ${(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked) ? 'text-neutral-500' : (mode === 'CAMPAIGN' ? 'text-blue-400' : 'text-red-400')}`}>
              {mode === 'CAMPAIGN' ? 'SECTOR 03' : 'GAUNTLET 03'}
            </div>
            <h3 className={`text-2xl sm:text-3xl font-bold mb-1 flex items-center gap-2 ${(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked) ? 'text-neutral-600' : 'text-white'}`}>
              {mode === 'CAMPAIGN' ? 'The Core' : 'Sigma Protocol'}
              {(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked) ? <Lock size={24} className="text-neutral-600" /> : <ChevronLeft size={24} className="rotate-180 text-white" />}
            </h3>
            <p className={(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked) ? "text-neutral-700 text-sm" : "text-neutral-400 text-sm"}>
              {(!isWorld3Unlocked && mode === 'CAMPAIGN') || (mode === 'BOSS_RUSH' && !isGauntlet3Unlocked) ? 'Classified' : (mode === 'CAMPAIGN' ? '5 Stages • 5 Bosses' : 'All Bosses • No Mercy')}
            </p>
          </div>
        </motion.button>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setScreen('MENU')}
        className="absolute bottom-6 left-6 flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-neutral-900 border-2 border-neutral-700 rounded-xl hover:bg-neutral-800 hover:border-neutral-500 transition-colors z-20"
      >
        <ChevronLeft size={20} />
        BACK
      </motion.button>
    </motion.div>
  );
}
