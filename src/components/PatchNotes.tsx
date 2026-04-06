import { ScreenState } from '../types';
import { ArrowLeft, ScrollText } from 'lucide-react';
import { audioManager } from '../lib/audio';

export default function PatchNotes({ setScreen }: { setScreen: (s: ScreenState) => void }) {
  return (
    <div className="flex flex-col w-full h-[100dvh] max-w-[600px] max-h-[800px] bg-[#05020a] border-4 border-neutral-700 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(100,50,255,0.1)_0%,transparent_100%)]"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-4 border-b border-neutral-800 bg-neutral-900/80 backdrop-blur-md">
        <button
          onClick={() => {
            audioManager.playUISelect();
            setScreen('MENU');
          }}
          onMouseEnter={() => audioManager.playUIHover()}
          className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <ScrollText className="w-6 h-6 text-yellow-500" />
          <h1 className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
            PATCH NOTES
          </h1>
        </div>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 overflow-y-auto p-6 scrollbar-hide">
        <div className="space-y-8 pb-12">
          
          <section className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-6 shadow-lg backdrop-blur-sm">
            <h2 className="text-xl font-bold text-yellow-400 mb-4 border-b border-neutral-800 pb-2">Developer Note:</h2>
            <p className="text-neutral-300 leading-relaxed">
              Oh boy, it's been a wild ride. From testing primitive triangles and placeholders, to watching moving circles interact with a bunch of ones and zeros, we’ve finally made it here. It might feel small to some, but looking back at where this started, it's something I'm incredibly proud of.
            </p>
          </section>

          <section className="bg-neutral-900/60 border border-cyan-900/50 rounded-xl p-6 shadow-[0_0_15px_rgba(6,182,212,0.1)] backdrop-blur-sm">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-500 mb-4 flex items-center gap-2">
              🚀 FANTASY STRIKE | Quick Patch Notes: The "Game is Watching You" Update
            </h2>
            <p className="text-neutral-300 mb-4 italic">
              Thought the game was getting too predictable? We gave it a brain. Introducing the new AI Game Director, alongside some much-needed love for the heaviest ship in the fleet and a little bit of lore!
            </p>

            <h3 className="text-xl font-bold text-cyan-400 mt-6 mb-3">🧠 The New "AI Director" (Yes, it is judging you)</h3>
            <p className="text-neutral-300 mb-2">The game now dynamically watches how you play and actively schemes against you.</p>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-cyan-400 font-bold">DPS Tracking:</span> Did you roll a god-tier build early on? The Director calculates your theoretical DPS. If you are over-performing, it will dynamically double the enemy spawn rate to humble you.</li>
              <li>• <span className="text-cyan-400 font-bold">Loadout-Aware Spawning:</span> There is no perfect meta anymore. If you bring an AoE/Pierce build, the Director will actively spawn high-HP Heavy sponges to block you. Playing a hyper-fast evasion ship? Expect a swarm of drones to box you in.</li>
              <li>• <span className="text-cyan-400 font-bold">Tension Relief (The Pity System):</span> If you are down to your absolute last life, the Director will take pity on you, slightly reducing enemy speed by 15% and dialing back the spawn rate. We are manufacturing those epic clutch moments for your highlight reels.</li>
              <li>• <span className="text-cyan-400 font-bold">True Endless Scaling:</span> Endless Mode actually scales properly now. Enemy HP and Speed use an exponential math curve, and the hard-cap on spawn rates has been removed. The screen <em>will</em> fill with bullets. Math always wins eventually.</li>
            </ul>

            <h3 className="text-xl font-bold text-cyan-400 mt-6 mb-3">🧱 Beta Buff: Embrace the Brick</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-cyan-400 font-bold">Lower Momentum = More Damage:</span> We leaned even harder into Beta's identity. The lower your momentum, the higher your damage output, scaling all the way up to a <span className="text-green-400 font-bold">+45% Damage Buff</span> when you are completely stationary. Slam the brakes and become a turret.</li>
            </ul>

            <h3 className="text-xl font-bold text-cyan-400 mt-6 mb-3">💬 Pilot Introductions</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-cyan-400 font-bold">First-Time Dialogue:</span> Unlocking a character for the first time now actually triggers a dialogue screen! The pilots will finally speak to you instead of just silently climbing into the cockpit to die for your 3-star rating attempts.</li>
            </ul>
            
            <p className="text-xl font-bold text-cyan-400">Good luck out there. The Director is waiting!</p>
          </section>

          <section className="bg-neutral-900/60 border border-yellow-900/50 rounded-xl p-6 shadow-[0_0_15px_rgba(255,165,0,0.1)] backdrop-blur-sm">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 mb-4 flex items-center gap-2">
              🚀 FANTASY STRIKE | Patch Notes v1.2: The "Balancing & Shit" Update
            </h2>
            <p className="text-neutral-300 mb-4 italic">
              Welcome to Version 1.2! There aren't a million new things in this one, mostly just a mountain of balancing, tweaking, and code-wrangling. However, I did manage to sneak in a couple of highly requested new faces and a brand new ship to break the game with.
            </p>
            <p className="text-neutral-300 mb-6 italic">
              Here is what's new, what's fixed, and what I spent entirely too long trying to balance.
            </p>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">⚖️ The "Torque" Saga</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• Balanced Torque.</li>
              <li>• Then I balanced Torque again.</li>
              <li>• ...Then Torque. (Listen, it's fine now. Probably. Just don't look too closely at the math).</li>
            </ul>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🛡️ System Updates & UI Polish</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-yellow-400 font-bold">Regenerating Armor:</span> The armor system has been completely refined! Your armor will now regenerate over time. (Developer Note: This requires you to actually have armor equipped first. You cannot regenerate zero. That is not how math works.)</li>
              <li>• <span className="text-yellow-400 font-bold">New Star Rating System:</span> Added a 3-Star completion system for all you perfectionists. 3-Stars requires finishing the stage with over 75% Max HP. Time to "git gud" or stack those Vampiric Rounds.</li>
              <li>• <span className="text-yellow-400 font-bold">UI Improvements:</span> Menus, manuals, and loadout screens have been polished to be cleaner and much easier to read while getting shot at.</li>
            </ul>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🛩️ New Arrivals</h3>
            <div className="space-y-4 mb-6">
              <div className="border-l-2 border-yellow-500 pl-4 py-1">
                <h4 className="font-bold text-white">NEW PLANE: Snipe</h4>
                <p className="text-neutral-400 text-sm italic mb-2">Tag: Precision · High Damage</p>
                <p className="text-neutral-300 text-sm">A sleek, long-barreled sniper that hits like an absolute truck. Features a laser sight that commands your ally drones to focus fire. (I definitely did not have to nerf its base damage after it accidentally erased a boss from the game files during testing).</p>
              </div>
              <div className="border-l-2 border-yellow-500 pl-4 py-1">
                <h4 className="font-bold text-white">NEW PILOT: Viper</h4>
                <p className="text-neutral-400 text-sm italic mb-2">Tag: Evasion Specialist</p>
                <p className="text-neutral-300 text-sm">High skill ceiling, high reward. Features an 18-frame (0.3s) "Perfect Flip" window. If you pull it off, you are a parry god. If you miss, you're space dust.</p>
              </div>
              <div className="border-l-2 border-yellow-500 pl-4 py-1">
                <h4 className="font-bold text-white">NEW PILOT: Goldilocks</h4>
                <p className="text-neutral-400 text-sm italic mb-2">Tag: Sweet Spot Striker</p>
                <p className="text-neutral-300 text-sm">Comes with the "Just Right" Active Skill that literally stops time for 1.8 seconds. Perfect for players who like to meticulously plan their screen-clearing shotgun blasts.</p>
              </div>
            </div>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🔧 Plane Reworks</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-yellow-400 font-bold">Beta (Momentum):</span> Completely overhauled the physics. Beta now utilizes a heavy momentum mechanic. It takes a second to get moving, and a second to stop. Manage your inertia.</li>
              <li>• <span className="text-yellow-400 font-bold">Phoenix (Distance-Dmg):</span> The flamethrower now scales damage based on your distance to the target. Find the exact tip of the flame for maximum DPS. Too close is bad; too far is worse.</li>
              <li>• <span className="text-yellow-400 font-bold">Volt (Tether Mode):</span> The electrical egg-shaped abomination has been reworked. Chain lightning tether mechanics have been adjusted so it actually behaves (mostly).</li>
            </ul>
            
            <p className="text-xl font-bold text-yellow-400">Anyways, enjoy. Try not to break the economy.</p>
          </section>

          <section className="bg-neutral-900/60 border border-yellow-900/50 rounded-xl p-6 shadow-[0_0_15px_rgba(255,165,0,0.1)] backdrop-blur-sm">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 mb-4 flex items-center gap-2">
              🌟 Patch 1.0: The Soft Test Release
            </h2>
            <p className="text-neutral-300 mb-6 italic">
              This is the big one. We've tightened the screws, polished the visuals, and made sure the engine runs smoother than ever.
            </p>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500 shrink-0"></div>
                <div>
                  <span className="font-bold text-white">Complete Bug Sweep:</span> <span className="text-neutral-400">Crushed all known bugs leading up to release.</span>
                </div>
              </li>
              <li className="flex gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500 shrink-0"></div>
                <div>
                  <span className="font-bold text-white">Synergy Polish:</span> <span className="text-neutral-400">Finalized and polished all Plane and Pilot synergies.</span>
                </div>
              </li>
              <li className="flex gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500 shrink-0"></div>
                <div>
                  <span className="font-bold text-white">UI Overhaul:</span> <span className="text-neutral-400">Fully updated the Main Menu and Loadout screens for a cleaner, more intuitive user experience.</span>
                </div>
              </li>
              <li className="flex gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500 shrink-0"></div>
                <div>
                  <span className="font-bold text-white">Dynamic Resolution:</span> <span className="text-neutral-400">The game now automatically adjusts screen resolution to perfectly fit all devices.</span>
                </div>
              </li>
              <li className="flex gap-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500 shrink-0"></div>
                <div>
                  <span className="font-bold text-white">System Integration:</span> <span className="text-neutral-400">Added file permissions for local device saving.</span>
                </div>
              </li>
            </ul>
          </section>

          <section className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-6 shadow-lg backdrop-blur-sm">
            <h2 className="text-xl font-bold text-blue-400 mb-4 flex items-center gap-2 border-b border-neutral-800 pb-2">
              ⏪ The Journey Here (Version History)
            </h2>
            <p className="text-neutral-400 mb-6 text-sm">
              For those joining us at 1.0, here is a look back at how the game evolved through the alpha and beta phases:
            </p>
            <div className="space-y-4">
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.9 (The Storm)</h3>
                <p className="text-neutral-400 text-sm mt-1">Introduced the Boomerang plane and Gale pilot. Added Endless Mode (and squashed the bugs in it!). Expanded the game with World 3 and Gauntlet 3. Improved perk balancing.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.8 (The Polish Pass)</h3>
                <p className="text-neutral-400 text-sm mt-1">Added background music and sound effects to bring the game to life. Overhauled World backgrounds and Perk visuals/logic. Executed a massive balance pass across all Pilots, Planes, and Skills.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.7 (The Arsenal)</h3>
                <p className="text-neutral-400 text-sm mt-1">Introduced the Shop and Plane Upgrade functions. The PERK system officially went live.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.6 (Target Acquired)</h3>
                <p className="text-neutral-400 text-sm mt-1">Introduced the Stalker plane and Falcon pilot, complete with homing missile logic improvements. Added World 2 and its Gauntlet 2 boss rush variants.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.5 (The Meat Grinder)</h3>
                <p className="text-neutral-400 text-sm mt-1">Added the Shredder plane. Rebalanced the economy with improved Power Orb drop chances and an overhauled level-up skill pool.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.4 (The Genesis Project)</h3>
                <p className="text-neutral-400 text-sm mt-1">Completely redesigned the Genesis plane's logic, transforming it into the ultimate baseline by making it synergize with all pilots.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.3 (Shock & Awe)</h3>
                <p className="text-neutral-400 text-sm mt-1">Added the Volt plane and Kira pilot. Overhauled skill visuals, improved enemy AI tracking, and patched critical boss bugs.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.2 (Fire & Fury)</h3>
                <p className="text-neutral-400 text-sm mt-1">Added the Phoenix plane and Sam pilot. Introduced the first Boss Rush mode (Gauntlet 1) and upgraded skill VFX.</p>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h3 className="font-bold text-white">v0.1 (The Foundation)</h3>
                <p className="text-neutral-400 text-sm mt-1">The beginning. First major graphics, UI, and logic update. World 1 was built.</p>
              </div>
            </div>
          </section>

          <section className="bg-neutral-900/60 border border-yellow-900/50 rounded-xl p-6 shadow-[0_0_15px_rgba(255,165,0,0.1)] backdrop-blur-sm">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 mb-4 flex items-center gap-2">
              🚀 FANTASY STRIKE - UPDATE v1.2
            </h2>
            <p className="text-neutral-300 mb-6 italic">
              Here we go again! While there are plenty of animation tweaks and balance adjustments under the hood, the undisputed star of this update is a complete overhaul to how loadouts work.
            </p>
            
            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">⚡ SYSTEM OVERHAUL: THE PERK ENERGY SYSTEM</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• You are no longer restricted to picking just a single perk before a run!</li>
              <li>• Players can now equip multiple perks simultaneously.</li>
              <li>• You have a maximum budget of 5 Energy to spend per loadout (with one notable, rule-breaking exception).</li>
              <li>• Perks have been rebalanced and assigned an Energy Cost based on their power level:</li>
            </ul>

            <div className="space-y-4 mb-6">
              <div className="bg-neutral-800/50 p-4 rounded-lg border border-red-900/50">
                <h4 className="font-bold text-red-400 mb-2">🔴 3-Energy Perks (Major Impact)</h4>
                <p className="text-neutral-400 text-sm">Vanguard's Privilege (Utility) | Destiny Hack (Utility) | Second Opinion (Utility) | Untouchable Arsenal (Utility) | Last Stand (Utility) | Combo Strike (Falcon) | God-Tier Calibration (Genesis) | Mass Production (Interceptor)</p>
              </div>
              <div className="bg-neutral-800/50 p-4 rounded-lg border border-yellow-900/50">
                <h4 className="font-bold text-yellow-400 mb-2">🟡 2-Energy Perks (Standard)</h4>
                <p className="text-neutral-400 text-sm">Adrenaline Junkie | Surgical Precision | In-Flight Departure (Utility) | Strategic Mastermind (Elara) | Reckless Abandon (Eva) | Wrath of the Ancients (Kuduruy) | Event Horizon (Berto) | Extinction Event (Sam) | Silent Reaper (Kira) | Eye of the Storm (Gale) | Momentum Saws (Shredder) | Seismic Impact (Beta) | Superconductor (Volt) | Precision Engineering (Stalker)</p>
              </div>
              <div className="bg-neutral-800/50 p-4 rounded-lg border border-green-900/50">
                <h4 className="font-bold text-green-400 mb-2">🟢 1-Energy Perks (Minor/Filler)</h4>
                <p className="text-neutral-400 text-sm">Orbital Resonance | Hoarder's Luck | Daredevil's Thrill | Scavenger's Momentum (Utility) | Everlasting Ember (Phoenix) | Perfect Catch (Boomerang)</p>
              </div>
            </div>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🚀 NEW DEPLOYMENTS: SSR TIER</h3>
            <div className="space-y-4 mb-6">
              <div className="border-l-2 border-yellow-500 pl-4 py-1">
                <h4 className="font-bold text-white">NEW PILOT: Torque (SSR)</h4>
                <p className="text-neutral-400 text-sm italic mb-2">"A master mechanic who can duplicate their own ship."</p>
                <p className="text-neutral-300 text-sm mb-1"><span className="text-yellow-400">Active Skill — Phantom Copy:</span> Leaves a copy inheriting 80% of your plane's stats at the activation position for 5 seconds. (Cooldown: 30s)</p>
                <p className="text-neutral-300 text-sm mb-2"><span className="text-orange-400">AWAKENED (5-Star):</span> The copy inherits 100% stats, pushes away bullets, and lasts for 8 seconds.</p>
                <p className="text-neutral-400 text-sm font-bold mb-1">Tactical Synergies:</p>
                <ul className="text-neutral-400 text-sm space-y-1">
                  <li>• [Genesis]: Increases perk budget to 7 Energy. (IMPROVED: 8 Energy budget, and the Phantom Copy inherits all active perks).</li>
                  <li>• [Interceptor]: Grants Mass Production for free + 4 Energy. (IMPROVED: Grants Mass Production + 5 Energy. The Phantom Copy also Overloads for 1 second upon summon).</li>
                  <li>• [Beta]: An Anvil becomes available in the pause menu, allowing you to combine 2 low-tier skills into 1 random better tier. (IMPROVED: Refunds 1 random skill from the skills spent).</li>
                  <li>• [Hive]: Start with 2 allies immediately. Ally drones inherit your multishot count. (IMPROVED: Allies will also spawn mini-allies, but they no longer inherit multishot).</li>
                </ul>
              </div>
              <div className="border-l-2 border-yellow-500 pl-4 py-1">
                <h4 className="font-bold text-white">NEW PLANE: Hive (SSR)</h4>
                <p className="text-neutral-300 text-sm mb-1"><span className="text-yellow-400">Identity:</span> Fires triangular projectiles that have a slight delay before rocketing forward. Ally drones cap at 8 and summon in a forward-facing Phalanx formation.</p>
                <p className="text-neutral-300 text-sm mb-1"><span className="text-yellow-400">Passive:</span> Can freely toggle the drone formation between Phalanx (forward) and Orbiting (360-degree defense). (15s Cooldown)</p>
                <p className="text-neutral-300 text-sm"><span className="text-yellow-400">Stats:</span> Max Health: 4 | Damage: 1.2 | Fire Rate: 12 frames | Bullet Speed: 14 | Crit: 15% | Evasion: 10% | Move Speed: 6.5 | Hitbox Scale: 0.8 (Smallest in the game!)</p>
              </div>
            </div>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">⚖️ BALANCE & TWEAKS</h3>
            <div className="space-y-4">
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h4 className="font-bold text-white">The "Assassin" Build Adjustments</h4>
                <ul className="text-neutral-400 text-sm space-y-1 mt-1">
                  <li>• Shredder + Kira Synergy: The Assassinate duration extension from critical hits is now hard-capped at a maximum of +3 seconds.</li>
                  <li>• Silent Reaper (Perk): Maximum duration extension from kills has been reduced from 10 seconds to 5 seconds.</li>
                </ul>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h4 className="font-bold text-white">Skill & Perk Buffs</h4>
                <ul className="text-neutral-400 text-sm space-y-1 mt-1">
                  <li>• Second Opinion: Now correctly grants a reroll on every level-up, rather than just once per run.</li>
                  <li>• Untouchable Arsenal: Time requirement reduced to 30 seconds. Taking a hit is no longer a full reset; you now only lose one Multishot stack per hit taken.</li>
                  <li>• Strategic Mastermind: Now drops 2 EXP Orbs alongside its normal drops.</li>
                  <li>• Reckless Abandon: The movement speed penalty now dynamically decays over the duration of the skill.</li>
                  <li>• Daredevil's Thrill: Buffed to grant +300% Attack Speed for 0.3 seconds upon a near-miss.</li>
                  <li>• Vampiric Rounds: Kills required to trigger the heal reduced from 30 to 25. The heal can now overheal past your maximum HP!</li>
                  <li>• Leech Seed: While the base heal chance remains tiny (0.5%), it now increases by +1% for every shot fired, capping at an 80% chance. The bonus resets to 0 upon a successful heal.</li>
                </ul>
              </div>
              <div className="border-l-2 border-neutral-700 pl-4 py-1">
                <h4 className="font-bold text-white">Perk Reworks</h4>
                <ul className="text-neutral-400 text-sm space-y-1 mt-1">
                  <li>• Combo Strike: Reworked. As long as you are hitting enemies, damage increases by 1.5% per hit (up to a 150% cap). This bonus decays rapidly when you stop hitting targets.</li>
                  <li>• Mass Production: Reworked (again!). You now receive exactly 2 copies of the very first Common, Uncommon, Rare, and Epic skills you select during a run.</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="bg-neutral-900/60 border border-yellow-900/50 rounded-xl p-6 shadow-[0_0_15px_rgba(255,165,0,0.1)] backdrop-blur-sm">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500 mb-4 flex items-center gap-2">
              🚀 FANTASY STRIKE - UPDATE 1.1
            </h2>
            <p className="text-neutral-300 mb-6 italic">
              (Dev Note: It's incredible how much content is in 1.1 compared to 1.0. I basically just made 0.1 to 1.0 all over again 😂. Welcome to what is essentially Fantasy Strike 2!)
            </p>
            
            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🎰 The "Put Your Pitchforks Down" Gacha System</h3>
            <p className="text-neutral-300 mb-4">
              Yes, we added a Gacha system. NO, we didn't ruin the game. All legacy planes, pilots, and perks are still in the shop and can be bought with regular Gold. For the new stuff, you can now roll using Intel. And because we love you, the economy is actually fair:
            </p>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-yellow-400 font-bold">Boss Drops:</span> Bosses now drop Intel! You can farm up to 10 daily per mode (That’s 30 Intel a day just for playing).</li>
              <li>• <span className="text-yellow-400 font-bold">The Gold Sink:</span> Got 999,999,999 Gold burning a hole in your pocket? Exchange 50,000 Gold for 1 Intel (Capped at 10 daily).</li>
              <li>• <span className="text-yellow-400 font-bold">The Discount:</span> A 10-spin pull only costs 9 Intel 😉. If you max your daily grind, you're doing four 10-pulls a day. Completely free to play.</li>
            </ul>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🔥 NEW ROSTER ALERTS!</h3>
            <p className="text-neutral-300 mb-4">Say hello to the new meta. The Gacha pool introduces our very first SSRs and some fresh SRs to the hangar:</p>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-orange-400 font-bold">[SSR] TORQUE</span> - He has arrived.</li>
              <li>• <span className="text-orange-400 font-bold">[SSR] HIVE</span> - Prepare the swarm.</li>
            </ul>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">💎 Shards, Inventory & Limit Breaking</h3>
            <p className="text-neutral-300 mb-4">What happens when you pull a duplicate? They convert into Shards! With shards comes a brand new Inventory System to manage your upgrades.</p>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-yellow-400 font-bold">Planes Level 10:</span> You can now spend specific plane shards to upgrade your planes from Level 5 all the way to Level 10 through Talents! This improves basically everything: stats, fresh plane designs, and exclusive passive effects.</li>
              <li>• <span className="text-yellow-400 font-bold">Pilot Limit Breaks:</span> Pilots can now be upgraded with shards too! Upgrading them changes their portrait design, border, active skill, and massively improves their Synergies.</li>
              <li className="italic text-sm text-neutral-400">(Also, the pilots now move a little on the menu. Cute little gremlins.)</li>
            </ul>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">✨ The "Juice" & Visual Upgrades</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-yellow-400 font-bold">Haptic Feedback:</span> Added touch feedback so every hit feels exactly as violent as it should.</li>
              <li>• <span className="text-yellow-400 font-bold">Skill Animations:</span> Added slick new animations when selecting a skill on level-up.</li>
              <li>• <span className="text-yellow-400 font-bold">VFX Overhaul:</span> Drastically improved the visual design for Phoenix's bullets, Kuduruy + Genesis synergy, Kuduruy's exclusive perk, and Kira's Assassinate skill. It looks beautiful.</li>
            </ul>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🛠️ Bug Fixes & The Tech Flex</h3>
            <ul className="space-y-2 text-neutral-300 mb-6">
              <li>• <span className="text-red-400 font-bold">Fixed:</span> The incredibly annoying bug where going to the settings mid-game booted you to the main menu or wiped your progress.</li>
              <li>• <span className="text-red-400 font-bold">Fixed:</span> Audio continuing to play after minimizing the game to your phone's home screen.</li>
              <li>• <span className="text-green-400 font-bold">The Flex:</span> Despite adding a gacha, an inventory system, new progression caps, and SSRs... the game is still below 10 MB and runs smooth as $#!?.</li>
            </ul>

            <h3 className="text-xl font-bold text-yellow-400 mt-6 mb-3">🛑 100% Offline & Localized</h3>
            <p className="text-neutral-300 mb-2">We localized the files. This game is now 100% Offline. You can play it anywhere, anytime, with zero server connection needed.</p>
            <p className="text-neutral-400 text-sm italic mb-6">(Yeah, mod it if you want. $#!? you. Kidding, it's fine, go crazy.)</p>
            
            <p className="text-xl font-bold text-yellow-400">Happy hunting, Pilots! ✈️💥</p>
          </section>

        </div>
      </div>
    </div>
  );
}
