import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface IntroProps {
  setScreen: (screen: any) => void;
}

export default function Intro({ setScreen }: IntroProps) {
  const [lastTap, setLastTap] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setScreen('MENU');
    }, 5500); // 5.5 seconds total to allow for fade out

    return () => clearTimeout(timer);
  }, [setScreen]);

  const handleTap = () => {
    const now = Date.now();
    if (now - lastTap < 300) {
      setScreen('MENU');
    }
    setLastTap(now);
  };

  return (
    <div 
      className="fixed inset-0 bg-black flex flex-col items-center justify-center overflow-hidden z-50"
      onClick={handleTap}
    >
      {/* Background ambient glow */}
      <motion.div 
        className="absolute w-[800px] h-[800px] bg-cyan-500/10 rounded-full blur-[100px]"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1.2, opacity: 1 }}
        transition={{ duration: 3, ease: "easeOut" }}
      />
      
      <motion.div 
        className="relative flex flex-col items-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 1.1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        {/* Logo Icon / Graphic */}
        <motion.div 
          className="relative w-24 h-24 mb-6 flex items-center justify-center"
          initial={{ rotateX: 90 }}
          animate={{ rotateX: 0 }}
          transition={{ duration: 1.2, delay: 0.3, type: "spring", bounce: 0.4 }}
        >
          {/* Stack layers */}
          <motion.div 
            className="absolute w-16 h-16 border-2 border-cyan-400 rotate-45"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: -15, opacity: 0.5 }}
            transition={{ duration: 1, delay: 0.6 }}
          />
          <motion.div 
            className="absolute w-16 h-16 border-2 border-blue-500 rotate-45"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: 0, opacity: 0.8 }}
            transition={{ duration: 1, delay: 0.8 }}
          />
          <motion.div 
            className="absolute w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-600 rotate-45 shadow-[0_0_30px_rgba(34,211,238,0.5)]"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: 15, opacity: 1 }}
            transition={{ duration: 1, delay: 1.0 }}
          />
        </motion.div>

        {/* Studio Name */}
        <div className="overflow-hidden">
          <motion.h1 
            className="text-4xl md:text-5xl font-black tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-white"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: 1.2, ease: "easeOut" }}
          >
            STORY STACK
          </motion.h1>
        </div>
        
        <div className="overflow-hidden mt-2">
          <motion.h2 
            className="text-xl md:text-2xl font-bold tracking-[0.5em] text-cyan-500"
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.8, ease: "easeOut" }}
          >
            GAMES
          </motion.h2>
        </div>

        <motion.p
          className="mt-8 text-sm text-gray-400 font-mono tracking-widest"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2.5 }}
        >
          (Better with sounds)
        </motion.p>
      </motion.div>

      {/* Fade out overlay */}
      <motion.div 
        className="absolute inset-0 bg-black pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1] }}
        transition={{ duration: 4.5, times: [0, 0.85, 1] }}
      />
      
      {/* Skip text */}
      <motion.div 
        className="absolute bottom-8 text-neutral-500 text-xs tracking-widest uppercase font-bold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ duration: 1, delay: 2 }}
      >
        Double tap to skip
      </motion.div>
    </div>
  );
}
