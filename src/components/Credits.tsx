import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScreenState } from '../types';
import { audioManager } from '../lib/audio';
import { X, Cpu } from 'lucide-react';

export default function Credits({ setScreen, progress, setProgress }: { setScreen: (s: ScreenState) => void, progress: any, setProgress: any }) {
  const [showSecret, setShowSecret] = useState(false);
  const [intelClaimed, setIntelClaimed] = useState(progress?.creditsIntelClaimed || false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      if (scrollHeight - scrollTop - clientHeight < 50) {
        setShowSecret(true);
      }
    };

    const currentRef = containerRef.current;
    if (currentRef) {
      currentRef.addEventListener('scroll', handleScroll);
      // Check immediately in case screen is large enough
      handleScroll();
    }

    return () => {
      if (currentRef) {
        currentRef.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  const handleClaimIntel = () => {
    if (intelClaimed) return;
    audioManager.playPowerup();
    setProgress((p: any) => ({
      ...p,
      intel: (p.intel || 0) + 5,
      creditsIntelClaimed: true
    }));
    setIntelClaimed(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black text-neutral-300 flex flex-col font-mono overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(50,50,50,0.2)_0%,transparent_100%)]"></div>
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')]"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex justify-between items-center p-4 border-b border-neutral-800 bg-black/80 backdrop-blur-md">
        <h2 className="text-xl font-bold text-white tracking-widest">CREDITS</h2>
        <button 
          onClick={() => { audioManager.playUISelect(); setScreen('MENU'); }}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 hover:border-neutral-500 rounded transition-colors text-sm font-bold uppercase tracking-widest text-neutral-300"
        >
          <span>Return</span>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div 
        ref={containerRef}
        className="relative z-10 flex-1 overflow-y-auto p-8 md:p-16 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent"
      >
        <div className="max-w-2xl mx-auto space-y-16 pb-32">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center space-y-4"
          >
            <h1 className="text-4xl md:text-6xl font-black tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-white mb-8">
              FANTASY STRIKE
            </h1>
            
            <div className="space-y-2">
              <h3 className="text-cyan-400 font-bold tracking-widest text-sm uppercase">Executive Producer, Lead Programmer, Pixel Artist, and Chief Bug Creator</h3>
              <p className="text-2xl font-bold text-white">Just Me.</p>
              <p className="text-neutral-400 leading-relaxed max-w-lg mx-auto mt-4">
                A regular dad working a minimum-wage day job, building this entire universe one line of code at a time during nap times, weekends, and whatever stolen free time I could find. It was a remarkably slow journey, but I couldn't be prouder of the result.
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4"
          >
            <h3 className="text-purple-400 font-bold tracking-widest text-sm uppercase">In Loving Memory Of...</h3>
            <p className="text-xl font-bold text-white">Sky of Eternity.</p>
            <p className="text-neutral-400 leading-relaxed max-w-lg mx-auto">
              Let's have a moment of silence for my lost game. It crashed, it burned, and it broke my heart. But nothing is ever truly wasted in game dev. Its scrapped code, salvaged assets, and lingering ghosts became the very foundation of Fantasy Strike. It died so that the Director could live.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4"
          >
            <h3 className="text-green-400 font-bold tracking-widest text-sm uppercase">Quality Assurance & Professional Game Breakers</h3>
            <p className="text-xl font-bold text-white">The Testers and The Players.</p>
            <p className="text-neutral-400 leading-relaxed max-w-lg mx-auto">
              Thank you for finding my infinite loops, surviving my terrible math, testing the limits of the 0.3-second perfect flip, and actually playing this passion project of mine. You made every late-night coding session completely worth it.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-4"
          >
            <h3 className="text-yellow-400 font-bold tracking-widest text-sm uppercase">Special Thanks</h3>
            <p className="text-neutral-400 leading-relaxed max-w-lg mx-auto">
              Coffee. And whoever invented the Ctrl+Z shortcut.
            </p>
          </motion.div>

          {/* Massive spacer to hide the secret deep down */}
          <div className="h-[200vh]"></div>

          <AnimatePresence>
            {showSecret && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 1, delay: 1 }}
                className="pt-32 text-center space-y-6"
              >
                <div className="inline-block p-6 border border-red-500/30 bg-red-500/5 rounded-xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20 mix-blend-overlay"></div>
                  
                  <h3 className="text-red-500 font-bold tracking-[0.3em] text-sm uppercase mb-4 animate-pulse">Incoming Transmission...</h3>
                  <p className="text-neutral-300 mb-2">Oh, you actually stayed until the end of the credits?</p>
                  <p className="text-neutral-400 mb-6">The Director didn't plan for this. Take this before it notices.</p>
                  
                  <div className="text-red-400 font-bold tracking-widest text-xs mb-4">SYSTEM OVERRIDE ACTIVE.</div>
                  
                  {!intelClaimed ? (
                    <button
                      onClick={handleClaimIntel}
                      className="relative inline-flex items-center gap-2 px-6 py-3 bg-cyan-500/20 border border-cyan-500 text-cyan-400 font-bold rounded hover:bg-cyan-500/40 hover:scale-105 transition-all"
                    >
                      <Cpu className="w-5 h-5" />
                      [ +5 INTEL ACQUIRED ]
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-800/50 border border-neutral-700 text-neutral-500 font-bold rounded">
                      <Cpu className="w-5 h-5" />
                      [ INTEL CLAIMED ]
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
