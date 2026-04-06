import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SPRITES, Sprite } from './Sprite';

export const PILOT_DIALOGUES: Record<string, string> = {
  'Eva': "If ammunition isn't a problem, what's stopping me from using it all at once? Spin up the reactors, we're breaking the fire rate limit today!",
  'Elara': "The portal vectors were completely stable, so... why do I look like this?! I'm just an Elara-shaped pixel blob! What is wrong with the resolution in this dimension?!",
  'Berto': "Gravity is just another weight to lift, bro. Point me at the heaviest mass on the scanner, I need to get a good pump in before we collapse this sector.",
  'Kuduruy': "I assure you, my localized disintegration beams are perfectly stable! The maniacal laughter is strictly a side effect of the high-voltage calibrations. Probably.",
  'Sam': "Yeah, yeah, impending doom, save the galaxy, tragic backstory, whatever. Can I just drop the meteor now so I can go back to sleep?",
  'Kira': "Armor is an illusion. Every dreadnought has a structural flaw, you just have to know exactly where to put the bullet. Target acquired.",
  'Falcon': "You kids and your fancy laser beams. Give me a comfortable cockpit, a lock-on tone, and a payload of heat-seeking missiles. And keep the comms down, my back is killing me.",
  'Gale': "U-um, excuse me... You dropped a lot of bullets over here. I'm just going to use this tornado to return them to you now... I'm really sorry!",
  'Torque': "Enemy firewalls? Cute. I just rewrote the Director's spawn logic. Oh, and hey Elara! Need me to hack you some better pixels, or are you comfortable as a square?",
  'Viper': "They think a wall of lead is inescapable. They just don't see the frames between the bullets. Stay out of my lane and watch.",
  'Goldilocks': "Too close, you burn. Too far, you miss. But right here? Right in the exact center of the crossfire? Oh... this is just right."
};

interface CutsceneProps {
  key?: React.Key;
  pilotId: string;
  onComplete: () => void;
}

export function Cutscene({ pilotId, onComplete }: CutsceneProps) {
  const [textIndex, setTextIndex] = useState(0);
  const fullText = PILOT_DIALOGUES[pilotId] || "Ready for action.";
  
  useEffect(() => {
    if (textIndex < fullText.length) {
      const timer = setTimeout(() => {
        setTextIndex(prev => prev + 1);
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [textIndex, fullText]);

  const sprite = SPRITES[pilotId.toLowerCase() as keyof typeof SPRITES] || SPRITES.eva;
  const isSSR = pilotId === 'Torque';

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4" 
      onClick={() => {
        if (textIndex < fullText.length) {
          setTextIndex(fullText.length);
        } else {
          onComplete();
        }
      }}
    >
      <motion.div 
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className={`w-full max-w-2xl bg-neutral-900 border-2 ${isSSR ? 'border-yellow-500 shadow-[0_0_50px_rgba(250,204,21,0.4)]' : 'border-neutral-700'} rounded-2xl overflow-hidden shadow-2xl relative`}
        onClick={(e) => {
          e.stopPropagation();
          if (textIndex < fullText.length) {
            setTextIndex(fullText.length);
          } else {
            onComplete();
          }
        }}
      >
        {/* Cinematic bars */}
        <div className="h-8 bg-black w-full absolute top-0 left-0 z-20"></div>
        <div className="h-8 bg-black w-full absolute bottom-0 left-0 z-20"></div>

        <div className={`relative h-64 ${isSSR ? 'bg-gradient-to-b from-yellow-900/40 to-black' : 'bg-gradient-to-b from-neutral-800 to-black'} flex items-end justify-center pt-8 pb-12 overflow-hidden`}>
          {/* Background effects */}
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `linear-gradient(${isSSR ? '#eab308' : '#fff'} 1px, transparent 1px), linear-gradient(90deg, ${isSSR ? '#eab308' : '#fff'} 1px, transparent 1px)`, backgroundSize: '40px 40px' }}></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10"></div>
          
          {isSSR && (
            <div className="absolute inset-0 bg-yellow-500/10 animate-pulse mix-blend-overlay z-10"></div>
          )}

          <motion.div 
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className={`relative z-10 ${isSSR ? 'drop-shadow-[0_0_40px_rgba(250,204,21,0.6)]' : 'drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]'}`}
          >
            <Sprite sprite={sprite} scale={8} />
          </motion.div>
        </div>

        <div className="p-6 bg-black relative z-30 border-t border-neutral-800">
          <div className="flex items-center gap-3 mb-2">
            <h3 className={`text-2xl font-black uppercase tracking-widest ${isSSR ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]' : 'text-white'}`}>{pilotId}</h3>
            {isSSR && <span className="px-2 py-0.5 bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 text-xs font-black rounded tracking-widest">SSR</span>}
            <div className={`h-px flex-1 bg-gradient-to-r ${isSSR ? 'from-yellow-500/50' : 'from-neutral-700'} to-transparent`}></div>
          </div>
          <div className="min-h-[80px]">
            <p className={`text-lg leading-relaxed font-medium ${isSSR ? 'text-yellow-100/90' : 'text-neutral-300'}`}>
              "{fullText.substring(0, textIndex)}"
              <span className={`animate-pulse inline-block w-2 h-5 ml-1 align-middle ${isSSR ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]' : 'bg-white'}`}></span>
            </p>
          </div>
          
          <div className="mt-4 flex justify-end">
            <button 
              onClick={onComplete}
              className={`text-xs font-black uppercase tracking-widest transition-colors ${isSSR ? 'text-yellow-600 hover:text-yellow-400' : 'text-neutral-500 hover:text-white'}`}
            >
              {textIndex < fullText.length ? 'Skip' : 'Continue'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
