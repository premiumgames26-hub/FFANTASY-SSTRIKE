import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { ScreenState } from '../types';

interface EnemyRosterProps {
  setScreen: (screen: ScreenState) => void;
}

export const ENEMIES = [
    {
      name: 'Scout',
      hp: '10',
      speed: 'Fast (3)',
      behavior: 'Moves straight down quickly. Simple but can overwhelm in numbers.',
      color: '#ff4444'
    },
    {
      name: 'Fighter',
      hp: '20',
      speed: 'Medium (2)',
      behavior: 'Moves down while swaying left and right. Fires a single aimed bullet periodically.',
      color: '#ffaa00'
    },
    {
      name: 'Heavy',
      hp: '45',
      speed: 'Slow (1)',
      behavior: 'Moves straight down slowly. High health. Fires a spread of 3 bullets periodically.',
      color: '#ff0044'
    },
    {
      name: 'Drone',
      hp: '15',
      speed: 'Fast (3)',
      behavior: 'Moves diagonally across the screen, bouncing off the edges.',
      color: '#00ffff'
    },
    {
      name: 'Stealth',
      hp: '25',
      speed: 'Medium (2.5)',
      behavior: 'Moves erratically. Periodically becomes invisible (invulnerable) and stops shooting, then reappears and fires a fast aimed bullet.',
      color: '#888888'
    },
    {
      name: 'Cruiser',
      hp: '60',
      speed: 'Very Slow (0.8)',
      behavior: 'Moves straight down very slowly. Fires a ring of 8 bullets periodically.',
      color: '#ff00ff'
    },
    {
      name: 'Vanguard',
      hp: '80',
      speed: 'Slow (1.2)',
      behavior: 'Moves down and stops midway. Fires a dense spread of 5 bullets and a fast aimed bullet.',
      color: '#e67e22'
    },
    {
      name: 'Sentinel',
      hp: '100',
      speed: 'Very Slow (0.5)',
      behavior: 'Moves down slowly. Fires a continuous spiral of bullets.',
      color: '#9b59b6'
    },
    {
      name: 'Destroyer',
      hp: '150',
      speed: 'Extremely Slow (0.3)',
      behavior: 'Moves down extremely slowly. Fires a massive ring of 12 bullets and 3 aimed bullets.',
      color: '#c0392b'
    }
  ];

export const BOSSES = [
    {
      name: 'Standard (Stage 1)',
      hp: '1000',
      behavior: 'Moves horizontally. Fires a ring of 12 bullets and a spread of 3 aimed bullets.',
      color: '#ff0000'
    },
    {
      name: 'Twin Standard (Stage 2)',
      hp: '1800 (Shared)',
      behavior: 'Two standard bosses moving in a figure-eight pattern. Both fire rings and aimed spreads.',
      color: '#ff0000'
    },
    {
      name: 'Dreadnought (Stage 3)',
      hp: '1400',
      behavior: 'Moves slowly in a wide arc. Fires a heavy spread of fast and slow bullets, plus simulated homing missiles.',
      color: '#ff4400'
    },
    {
      name: 'Annihilator (Stage 4)',
      hp: '1600',
      behavior: 'Moves erratically. Fires a continuous double spiral, periodic rings of 24 bullets, and targeted bursts.',
      color: '#00ffff'
    },
    {
      name: 'Behemoth (Stage 5)',
      hp: '1800',
      behavior: 'Massive and very slow. Fires overwhelming walls of bullets (48-way double ring) and quintuple aimed bursts.',
      color: '#ff0044'
    },
    {
      name: 'Corsair (Stage 6)',
      hp: '2000',
      behavior: 'Fast and aggressive horizontal movement. Fires rapid 5-way aimed bursts and wide 12-way spreads.',
      color: '#00ffff'
    },
    {
      name: 'Twin Corsair (Stage 7)',
      hp: '3300 (Shared)',
      behavior: 'Two Corsairs moving in opposite horizontal patterns, filling the screen with rapid aimed bursts and wide spreads.',
      color: '#00ffff'
    },
    {
      name: 'Void Ray (Stage 8)',
      hp: '2400',
      behavior: 'Sweeps across the screen. Fires massive sweeping laser beams and dense rings of 36 bullets.',
      color: '#ff00ff'
    },
    {
      name: 'Twin Void Ray (Stage 9)',
      hp: '3900 (Shared)',
      behavior: 'Two Void Rays sweeping across the screen, firing overlapping massive laser beams and dense bullet rings.',
      color: '#ff00ff'
    },
    {
      name: 'Star Eater (Stage 10)',
      hp: '2800',
      behavior: 'Vibrates in place. Fires a continuous double spiral (red/blue) and massive 11-way aimed bursts.',
      color: '#ff0000'
    },
    {
      name: 'Nebula Serpent (Stage 11)',
      hp: '3000',
      behavior: 'Moves in a snake-like pattern. Fires bullets from its "body segments" and 5-way aimed venom spits.',
      color: '#2ecc71'
    },
    {
      name: 'Gravity Core (Stage 12)',
      hp: '3200',
      behavior: 'Pulls the player towards it. Fires 4 rotating laser beams and dense rings of 36 bullets.',
      color: '#9b59b6'
    },
    {
      name: 'Plasma Titan (Stage 13)',
      hp: '3400',
      behavior: 'Fires massive walls of plasma with small safe gaps, and targeted fast plasma bursts.',
      color: '#e67e22'
    },
    {
      name: 'Chronos Guard (Stage 14)',
      hp: '3600',
      behavior: 'Slows down the player\'s movement (Time Dilation). Fires delayed bullets and expanding rings of 48 bullets.',
      color: '#f1c40f'
    },
    {
      name: 'The Singularity (Stage 15)',
      hp: '3800',
      behavior: 'Final Boss. Exerts extreme gravity pulling the player in. Fires a continuous all-out double spiral and massive 72-way rings.',
      color: '#ffffff'
    }
  ];

const EnemyRoster: React.FC<EnemyRosterProps> = ({ setScreen }) => {

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 font-mono flex flex-col items-center">
      <div className="w-full max-w-4xl flex justify-between items-center mb-8">
        <button
          onClick={() => setScreen('MAIN_MENU')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ChevronLeft size={24} />
          Back to Menu
        </button>
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
          ENEMY ROSTER
        </h1>
        <div className="w-24"></div> {/* Spacer for alignment */}
      </div>

      <div className="w-full max-w-4xl space-y-12 overflow-y-auto pb-20" style={{ maxHeight: 'calc(100vh - 150px)' }}>
        
        {/* Regular Enemies */}
        <section>
          <h2 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-2 text-blue-400">Standard Enemies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENEMIES.map((enemy, index) => (
              <div key={index} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex flex-col">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-bold" style={{ color: enemy.color }}>{enemy.name}</h3>
                  <div className="text-sm bg-gray-700 px-2 py-1 rounded">HP: {enemy.hp}</div>
                </div>
                <div className="text-sm text-gray-400 mb-2">Speed: {enemy.speed}</div>
                <p className="text-gray-300 text-sm flex-grow">{enemy.behavior}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bosses */}
        <section>
          <h2 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-2 text-red-400">Bosses</h2>
          <div className="bg-red-900/30 border border-red-500/50 p-4 rounded-lg mb-6">
            <h3 className="text-lg font-bold text-red-400 mb-2">Universal Boss Mechanics</h3>
            <ul className="list-disc list-inside text-gray-300 space-y-1 text-sm">
              <li><strong>Adaptive Armor:</strong> Bosses gain 1% damage reduction for every 2% of HP they lose.</li>
              <li><strong>Desperation Shield:</strong> The first time a boss reaches 29% HP, they gain 1 second of complete invulnerability.</li>
              <li><strong>HP Scaling:</strong> Base HP increases by 200 for each consecutive stage.</li>
            </ul>
          </div>
          <div className="space-y-4">
            {BOSSES.map((boss, index) => (
              <div key={index} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex flex-col md:flex-row gap-4">
                <div className="md:w-1/3 flex flex-col justify-center">
                  <h3 className="text-xl font-bold mb-1" style={{ color: boss.color }}>{boss.name}</h3>
                  <div className="text-sm text-gray-400">Base HP: <span className="text-white font-bold">{boss.hp}</span></div>
                </div>
                <div className="md:w-2/3">
                  <p className="text-gray-300 text-sm">{boss.behavior}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};

export default EnemyRoster;
