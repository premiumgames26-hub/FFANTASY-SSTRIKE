import { ScreenState } from '../types';
import { PILOTS, PLANES } from './Loadout';
import { Sprite } from './Sprite';
import { Package, ArrowLeft } from 'lucide-react';
import { audioManager } from '../lib/audio';

export default function Inventory({ setScreen, progress }: { setScreen: (s: ScreenState) => void, progress: any }) {
  const shards = progress.shards || {};
  const shardIds = Object.keys(shards).filter(id => shards[id] > 0);

  const getDetails = (id: string) => {
    const pilot = PILOTS.find(p => p.id === id);
    if (pilot) return { type: 'Pilot', name: pilot.name, sprite: pilot.sprite, color: 'text-blue-400' };
    
    const plane = PLANES.find(p => p.id === id);
    if (plane) return { type: 'Plane', name: plane.name, sprite: plane.sprite, color: plane.color };

    return { type: 'Unknown', name: id, sprite: [], color: 'text-white' };
  };

  return (
    <div className="flex flex-col items-center w-full h-[100dvh] max-w-[800px] max-h-[800px] bg-[#0a0514] border-4 border-neutral-800 p-4 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-green-900/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-900/20 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full flex justify-between items-center mb-8 z-10">
        <h2 className="text-5xl font-black text-white tracking-tighter italic uppercase">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">Inventory</span>
        </h2>
        
        <div className="flex items-center gap-2 bg-neutral-900/80 border border-green-500/30 px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(34,197,94,0.1)]">
          <Package className="text-green-400" size={24} />
          <span className="text-xl font-black text-green-400">{shardIds.length} Items</span>
        </div>
      </div>

      <div className="w-full flex-1 z-10 overflow-y-auto custom-scrollbar pr-2">
        {shardIds.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-neutral-500">
            <Package size={64} className="mb-4 opacity-20" />
            <p className="text-xl font-bold uppercase tracking-widest">Bag is Empty</p>
            <p className="text-sm mt-2">Pull duplicates in the Gacha to earn shards.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {shardIds.map(id => {
              const details = getDetails(id);
              return (
                <div key={id} className="bg-neutral-900/80 border border-neutral-700 rounded-xl p-4 flex flex-col items-center gap-3 relative group hover:border-green-500/50 transition-colors">
                  <div className="absolute top-2 right-2 bg-neutral-800 border border-neutral-600 px-2 py-0.5 rounded text-xs font-bold text-white">
                    x{shards[id]}
                  </div>
                  <div className="text-[10px] uppercase font-black tracking-widest text-neutral-500 w-full text-left">
                    {details.type} Shard
                  </div>
                  <div className="w-16 h-16 flex items-center justify-center bg-black/50 rounded-lg shrink-0">
                    <Sprite sprite={details.sprite} scale={2} />
                  </div>
                  <div className={`font-black uppercase tracking-widest text-center text-sm ${details.color}`}>
                    {details.name}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={() => { audioManager.playUISelect(); setScreen('MENU'); }}
        onMouseEnter={() => audioManager.playUIHover()}
        className="mt-6 w-full py-4 text-sm font-black uppercase tracking-[0.3em] text-white bg-neutral-900 border border-neutral-700 rounded-xl hover:bg-white hover:text-black transition-all duration-300 shadow-xl shrink-0 flex items-center justify-center gap-2"
      >
        <ArrowLeft size={18} />
        Back to Menu
      </button>
    </div>
  );
}
