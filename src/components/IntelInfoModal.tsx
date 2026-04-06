import { Cpu, X } from 'lucide-react';

export function IntelInfoModal({ progress, onClose }: { progress: any, onClose: () => void }) {
  const today = new Date().toISOString().split('T')[0];
  const currentDaily = progress.dailyIntel?.date === today ? progress.dailyIntel : { campaign: 0, bossRush: 0, endless: 0, exchange: 0 };

  return (
    <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-neutral-900 border-2 border-neutral-700 rounded-2xl p-6 max-w-sm w-full flex flex-col relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white"
        >
          <X size={24} />
        </button>
        <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
          <Cpu className="text-cyan-400" /> Intel Sources
        </h3>
        
        <div className="space-y-4">
          <p className="text-neutral-400 text-sm mb-4">Daily limits reset at midnight UTC.</p>
          
          <div className="flex justify-between items-center bg-neutral-800 p-3 rounded-xl border border-neutral-700">
            <span className="font-bold text-white">Campaign</span>
            <span className="text-cyan-400 font-black">
              {currentDaily.campaign}/10
            </span>
          </div>
          
          <div className="flex justify-between items-center bg-neutral-800 p-3 rounded-xl border border-neutral-700">
            <span className="font-bold text-white">Boss Rush</span>
            <span className="text-cyan-400 font-black">
              {currentDaily.bossRush}/10
            </span>
          </div>
          
          <div className="flex justify-between items-center bg-neutral-800 p-3 rounded-xl border border-neutral-700">
            <span className="font-bold text-white">Endless</span>
            <span className="text-cyan-400 font-black">
              {currentDaily.endless}/10
            </span>
          </div>
          
          <div className="flex justify-between items-center bg-neutral-800 p-3 rounded-xl border border-neutral-700">
            <span className="font-bold text-white">Exchange</span>
            <span className="text-cyan-400 font-black">
              {currentDaily.exchange}/10
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
