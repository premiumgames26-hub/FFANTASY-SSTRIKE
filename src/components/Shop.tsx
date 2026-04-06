import { useState } from 'react';
import { ScreenState } from '../types';
import { PILOTS, PLANES, PERKS, PERK_ICONS } from './Loadout';
import { Sprite } from './Sprite';
import { Coins, Lock, Check, Star, Cpu, Info } from 'lucide-react';
import { IntelInfoModal } from './IntelInfoModal';

export default function Shop({ setScreen, progress, setProgress }: { setScreen: (s: ScreenState) => void, progress: any, setProgress: any }) {
  const [tab, setTab] = useState<'PILOT' | 'PLANE' | 'PERK'>('PLANE');
  const [showIntelInfo, setShowIntelInfo] = useState(false);

  const handleBuy = (type: 'plane' | 'pilot' | 'perk', id: string, price: number) => {
    if (progress.coins >= price) {
      setProgress((p: any) => {
        const newProgress = { ...p, coins: p.coins - price };
        if (type === 'plane') newProgress.unlockedPlanes = [...p.unlockedPlanes, id];
        if (type === 'pilot') newProgress.unlockedPilots = [...p.unlockedPilots, id];
        if (type === 'perk') newProgress.unlockedPerks = [...p.unlockedPerks, id];
        return newProgress;
      });
    }
  };

  return (
    <div className="flex flex-col items-center w-full h-[100dvh] max-w-[600px] max-h-[800px] bg-[#0a0514] border-4 border-neutral-800 p-4 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-900/20 blur-[100px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-yellow-900/20 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full flex justify-between items-center mb-8">
        <h2 className="text-5xl font-black text-white tracking-tighter italic uppercase">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Shop</span>
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowIntelInfo(true)}
            className="flex items-center gap-2 bg-neutral-900/80 hover:bg-neutral-800 border border-cyan-500/30 px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-colors"
            title="Intel Info"
          >
            <Cpu className="text-cyan-400" size={24} />
            <span className="text-xl font-black text-cyan-400">{progress.intel || 0}</span>
            <Info className="text-cyan-400 ml-1" size={16} />
          </button>
          <div className="flex items-center gap-2 bg-neutral-900/80 border border-yellow-500/30 px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(250,204,21,0.1)]">
            <Coins className="text-yellow-400" size={24} />
            <span className="text-xl font-black text-yellow-400">{progress.coins}</span>
          </div>
        </div>
      </div>
      
      <div className="flex w-full mb-6 bg-neutral-900/50 p-1 rounded-xl border border-neutral-800 relative z-10">
        <button 
          onClick={() => setTab('PLANE')}
          className={`flex-1 py-3 text-sm font-black uppercase tracking-widest transition-all rounded-lg ${tab === 'PLANE' ? 'bg-neutral-800 text-yellow-400 shadow-lg' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          Planes
        </button>
        <button 
          onClick={() => setTab('PILOT')}
          className={`flex-1 py-3 text-sm font-black uppercase tracking-widest transition-all rounded-lg ${tab === 'PILOT' ? 'bg-neutral-800 text-yellow-400 shadow-lg' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          Pilots
        </button>
        <button 
          onClick={() => setTab('PERK')}
          className={`flex-1 py-3 text-sm font-black uppercase tracking-widest transition-all rounded-lg ${tab === 'PERK' ? 'bg-neutral-800 text-yellow-400 shadow-lg' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          Perks
        </button>
      </div>

      <div className="w-full flex-1 flex flex-col min-h-0 overflow-y-auto pr-2 custom-scrollbar">
        {tab === 'PLANE' && (
          <div className="space-y-4">
            {PLANES.filter(p => p.id !== 'Hive' && p.id !== 'Snipe').map(p => {
              const isUnlocked = progress.unlockedPlanes.includes(p.id);
              const canAfford = progress.coins >= p.price;
              return (
                <div key={p.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${isUnlocked ? 'bg-neutral-900/80 border-neutral-700' : 'bg-neutral-900/40 border-neutral-800'}`}>
                  <div className="w-16 h-16 flex items-center justify-center bg-black/50 rounded-lg shrink-0">
                    <Sprite sprite={p.sprite} scale={2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-black uppercase tracking-widest ${p.color}`}>{p.name}</h3>
                    <p className="text-xs text-neutral-400 line-clamp-2">{p.stats.description}</p>
                  </div>
                  <div className="shrink-0">
                    {isUnlocked ? (
                      <div className="flex items-center gap-1 text-green-400 font-bold uppercase text-xs tracking-widest px-3 py-2 bg-green-400/10 rounded-lg">
                        <Check size={14} /> Owned
                      </div>
                    ) : (
                      <button 
                        disabled={!canAfford}
                        onClick={() => handleBuy('plane', p.id, p.price)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-black uppercase text-sm tracking-widest transition-all ${canAfford ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-[0_0_15px_rgba(250,204,21,0.4)]' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'}`}
                      >
                        <Coins size={16} /> {p.price}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'PILOT' && (
          <div className="space-y-4">
            {PILOTS.filter(p => p.id !== 'Torque' && p.id !== 'Viper' && p.id !== 'Goldilocks').map(p => {
              const isUnlocked = progress.unlockedPilots.includes(p.id);
              const canAfford = progress.coins >= p.price;
              return (
                <div key={p.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${isUnlocked ? 'bg-neutral-900/80 border-neutral-700' : 'bg-neutral-900/40 border-neutral-800'}`}>
                  <div className="w-16 h-16 flex items-center justify-center bg-black/50 rounded-lg shrink-0">
                    <Sprite sprite={p.sprite} scale={3} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black uppercase tracking-widest text-white">{p.name}</h3>
                    <p className="text-xs text-neutral-400 line-clamp-2">{p.description}</p>
                  </div>
                  <div className="shrink-0">
                    {isUnlocked ? (
                      <div className="flex items-center gap-1 text-green-400 font-bold uppercase text-xs tracking-widest px-3 py-2 bg-green-400/10 rounded-lg">
                        <Check size={14} /> Owned
                      </div>
                    ) : (
                      <button 
                        disabled={!canAfford}
                        onClick={() => handleBuy('pilot', p.id, p.price)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-black uppercase text-sm tracking-widest transition-all ${canAfford ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-[0_0_15px_rgba(250,204,21,0.4)]' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'}`}
                      >
                        <Coins size={16} /> {p.price}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'PERK' && (
          <div className="space-y-4">
            {PERKS.filter(p => p.id !== 'deterrence' && p.id !== 'hive_mind' && p.id !== 'ace_pilot' && p.id !== 'marksman_focus' && p.id !== 'perfect_timing').map(p => {
              const isUnlocked = progress.unlockedPerks.includes(p.id);
              const canAfford = progress.coins >= p.price;
              const Icon = PERK_ICONS[p.id] || Star;
              return (
                <div key={p.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${isUnlocked ? 'bg-neutral-900/80 border-neutral-700' : 'bg-neutral-900/40 border-neutral-800'}`}>
                  <div className="w-12 h-12 flex items-center justify-center bg-black/50 rounded-lg shrink-0">
                    <Icon size={24} className={isUnlocked ? 'text-yellow-400' : 'text-neutral-500'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-bold text-sm ${isUnlocked ? 'text-yellow-400' : 'text-white'}`}>{p.name}</h3>
                    <p className="text-xs text-neutral-400 line-clamp-2">{p.desc}</p>
                  </div>
                  <div className="shrink-0">
                    {isUnlocked ? (
                      <div className="flex items-center gap-1 text-green-400 font-bold uppercase text-[10px] tracking-widest px-2 py-1 bg-green-400/10 rounded-lg">
                        <Check size={12} /> Owned
                      </div>
                    ) : (
                      <button 
                        disabled={!canAfford}
                        onClick={() => handleBuy('perk', p.id, p.price)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-black uppercase text-xs tracking-widest transition-all ${canAfford ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.4)]' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'}`}
                      >
                        <Coins size={14} /> {p.price}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={() => setScreen('MENU')}
        className="mt-6 w-full py-4 text-sm font-black uppercase tracking-[0.3em] text-white bg-neutral-900 border border-neutral-700 rounded-xl hover:bg-white hover:text-black transition-all duration-300 shadow-xl shrink-0"
      >
        Back to Menu
      </button>

      {/* Intel Info Modal */}
      {showIntelInfo && (
        <IntelInfoModal progress={progress} onClose={() => setShowIntelInfo(false)} />
      )}
    </div>
  );
}
