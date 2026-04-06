import { ReactNode, useEffect, useRef, useState } from 'react';
import { ScreenState } from '../types';
import { Book, Play, Skull, Wrench, BookOpen, Settings as SettingsIcon, LogOut, ShoppingCart, Volume2, VolumeX, Infinity, Sparkles, Package, Target, ChevronDown, ChevronUp, Lock, Users } from 'lucide-react';
import { SPRITES, COLORS } from './Sprite';
import { audioManager } from '../lib/audio';
import { motion } from 'motion/react';

export default function MainMenu({ setScreen, setWorldSelectMode, progress, setProgress }: { setScreen: (s: ScreenState) => void, setWorldSelectMode: (mode: 'CAMPAIGN' | 'BOSS_RUSH') => void, progress?: any, setProgress?: any }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isTitleAnimating, setIsTitleAnimating] = useState(false);
  const [letterAnims, setLetterAnims] = useState<Array<{x: number, y: number, rotate: number, scale: number}>>([]);
  const [isModesOpen, setIsModesOpen] = useState(false);
  const [isHubOpen, setIsHubOpen] = useState(false);
  const [clickTimestamps, setClickTimestamps] = useState<number[]>([]);
  const [isMuted, setIsMuted] = useState(() => {
    const saved = localStorage.getItem('star-eater-settings');
    if (saved) {
      const settings = JSON.parse(saved);
      return settings.musicVolume === 0 && settings.sfxVolume === 0;
    }
    return false;
  });

  const toggleAudio = () => {
    audioManager.init();
    if (isMuted) {
      audioManager.updateVolumes(0.5, 0.3);
      audioManager.playBGM('menu');
      setIsMuted(false);
    } else {
      audioManager.updateVolumes(0, 0);
      setIsMuted(true);
    }
  };

  const handleTitleClick = () => {
    const now = Date.now();
    
    const newStamps = [...clickTimestamps, now].slice(-6);
    let unlocked = false;
    
    if (newStamps.length === 6) {
      const [t0, t1, t2, t3, t4, t5] = newStamps;
      const diff1 = t1 - t0; // Should be ~5s (wait 5s)
      const diff2 = t2 - t1; // Should be fast (2nd click of 'twice')
      const diff3 = t3 - t2; // Should be ~3s (wait 3s)
      const diff4 = t4 - t3; // Should be fast (2nd click of '3 times')
      const diff5 = t5 - t4; // Should be fast (3rd click of '3 times')

      if (
        diff1 >= 3500 && diff1 <= 7500 && // Wait ~5s
        diff2 <= 1500 &&                  // Quick double click
        diff3 >= 1500 && diff3 <= 5500 && // Wait ~3s
        diff4 <= 1500 &&                  // Quick triple click
        diff5 <= 1500
      ) {
        unlocked = true;
      }
    }

    if (unlocked) {
      setClickTimestamps([]);
      if (setProgress) {
        setProgress((p: any) => ({ ...p, devModeUnlocked: true }));
        audioManager.playPowerup(); // Play a sound to indicate success
      }
    } else {
      setClickTimestamps(newStamps);
    }

    if (isTitleAnimating) return;
    setIsTitleAnimating(true);
    audioManager.playUISelect();
    
    const anims = Array.from({ length: 13 }).map(() => ({
      x: (Math.random() - 0.5) * 400,
      y: (Math.random() - 0.5) * 400,
      rotate: (Math.random() - 0.5) * 720,
      scale: Math.random() * 2 + 0.5
    }));
    setLetterAnims(anims);
    
    setTimeout(() => setIsTitleAnimating(false), 1500);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawSprite = (sprite: string[], x: number, y: number, scale: number, alpha = 1) => {
      if (!sprite || !sprite.length || !sprite[0]) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const width = sprite[0].replace(/ /g, '').length * scale;
      const height = sprite.length * scale;
      const startX = x - width / 2;
      const startY = y - height / 2;

      for (let row = 0; row < sprite.length; row++) {
        let colIndex = 0;
        for (let col = 0; col < sprite[row].length; col++) {
          const char = sprite[row][col];
          if (char !== ' ') {
            if (char !== '.') {
              ctx.fillStyle = COLORS[char] || '#fff';
              ctx.fillRect(startX + colIndex * scale, startY + row * scale, scale, scale);
            }
            colIndex++;
          }
        }
      }
      ctx.restore();
    };

    let frame = 0;
    
    // Starfield
    const stars = Array.from({ length: 200 }).map(() => ({
      x: Math.random() * 600,
      y: Math.random() * 800,
      speed: Math.random() * 0.5 + 0.1,
      size: Math.random() * 2 + 0.5,
      color: Math.random() > 0.8 ? '#aaaaff' : (Math.random() > 0.5 ? '#ffaaaa' : '#ffffff')
    }));

    // Nebulas
    const nebulas = Array.from({ length: 5 }).map(() => ({
      x: Math.random() * 600,
      y: Math.random() * 800,
      radius: Math.random() * 200 + 100,
      r: Math.floor(Math.random() * 100 + 50),
      g: Math.floor(Math.random() * 50),
      b: Math.floor(Math.random() * 150 + 100),
      speed: Math.random() * 0.2 + 0.05
    }));

    // Asteroids
    const asteroids = Array.from({ length: 15 }).map(() => ({
      x: Math.random() * 600,
      y: Math.random() * 800,
      size: Math.random() * 15 + 5,
      speed: Math.random() * 1.5 + 0.5,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.05,
      points: Array.from({ length: 8 }).map(() => Math.random() * 0.4 + 0.8)
    }));

    // Shooting Stars
    let shootingStars: { x: number, y: number, length: number, speed: number, angle: number, life: number, maxLife: number }[] = [];

    // Entities
    const player = { x: 300, y: 650, vx: 0, targetX: 300 };
    const wingmen = [
      { x: 200, y: 700, offsetX: -80, offsetY: 50 },
      { x: 400, y: 700, offsetX: 80, offsetY: 50 }
    ];

    let bullets: {x: number, y: number, vx: number, vy: number, color: string}[] = [];
    let enemies: {x: number, y: number, speed: number, type: string, hp: number, maxHp: number, offset: number}[] = [];
    let particles: {x: number, y: number, vx: number, vy: number, life: number, maxLife: number, color: string, size: number}[] = [];

    const spawnEnemyWave = () => {
      const types = ['fighter', 'scout', 'interceptor'];
      const type = types[Math.floor(Math.random() * types.length)];
      const startX = Math.random() * 400 + 100;
      for (let i = 0; i < 3; i++) {
        enemies.push({
          x: startX + (i - 1) * 60,
          y: -50 - Math.random() * 100,
          speed: Math.random() * 2 + 2,
          type,
          hp: 3,
          maxHp: 3,
          offset: Math.random() * Math.PI * 2
        });
      }
    };

    let animationId: number;

    const render = () => {
      frame++;
      
      // 1. Deep Space Background
      const bgGradient = ctx.createLinearGradient(0, 0, 0, 800);
      bgGradient.addColorStop(0, '#05020a');
      bgGradient.addColorStop(1, '#11051f');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, 600, 800);

      // 1.5 Synthwave Grid
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 0, 255, 0.15)';
      ctx.lineWidth = 1;
      const horizonY = 500;
      
      // Vertical lines
      for (let i = -20; i <= 20; i++) {
        ctx.beginPath();
        ctx.moveTo(300 + i * 30, horizonY);
        ctx.lineTo(300 + i * 150, 800);
        ctx.stroke();
      }
      
      // Horizontal lines
      const speed = 2;
      const offset = (frame * speed) % 40;
      for (let i = 0; i < 15; i++) {
        const y = horizonY + Math.pow(i, 1.8) * 2 + (offset * Math.pow(i/15, 2));
        if (y > horizonY && y < 800) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(600, y);
          ctx.stroke();
        }
      }
      
      // Horizon glow
      const horizonGlow = ctx.createLinearGradient(0, horizonY - 50, 0, horizonY + 50);
      horizonGlow.addColorStop(0, 'rgba(255, 0, 255, 0)');
      horizonGlow.addColorStop(0.5, 'rgba(255, 0, 255, 0.2)');
      horizonGlow.addColorStop(1, 'rgba(255, 0, 255, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, horizonY - 50, 600, 100);
      ctx.restore();

      // 2. Nebulas
      ctx.globalCompositeOperation = 'screen';
      nebulas.forEach(n => {
        n.y += n.speed;
        if (n.y - n.radius > 800) n.y = -n.radius;
        
        const gradient = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
        gradient.addColorStop(0, `rgba(${n.r}, ${n.g}, ${n.b}, 0.15)`);
        gradient.addColorStop(1, `rgba(${n.r}, ${n.g}, ${n.b}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';

      // 3. Stars
      stars.forEach(star => {
        star.y += star.speed;
        if (star.y > 800) {
          star.y = 0;
          star.x = Math.random() * 600;
        }
        ctx.fillStyle = star.color;
        ctx.globalAlpha = 0.3 + Math.sin(frame * 0.05 + star.x) * 0.3 + 0.4;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // 3.5 Shooting Stars
      if (Math.random() < 0.02) {
        shootingStars.push({
          x: Math.random() * 600,
          y: -50,
          length: Math.random() * 100 + 50,
          speed: Math.random() * 15 + 10,
          angle: Math.PI / 4 + (Math.random() - 0.5) * 0.2,
          life: 0,
          maxLife: 60
        });
      }
      
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      shootingStars.forEach((ss, i) => {
        ss.x += Math.cos(ss.angle) * ss.speed;
        ss.y += Math.sin(ss.angle) * ss.speed;
        ss.life++;
        
        const opacity = 1 - (ss.life / ss.maxLife);
        const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - Math.cos(ss.angle) * ss.length, ss.y - Math.sin(ss.angle) * ss.length);
        grad.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - Math.cos(ss.angle) * ss.length, ss.y - Math.sin(ss.angle) * ss.length);
        ctx.stroke();
      });
      ctx.restore();
      shootingStars = shootingStars.filter(ss => ss.life < ss.maxLife);

      // 4. Planet
      const planetY = (frame * 0.1) % 1600 - 400;
      if (planetY > -400 && planetY < 1200) {
        const pGrad = ctx.createRadialGradient(450 - 50, planetY - 50, 0, 450, planetY, 200);
        pGrad.addColorStop(0, '#3a2550');
        pGrad.addColorStop(0.5, '#1a0d26');
        pGrad.addColorStop(1, '#05020a');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(450, planetY, 200, 0, Math.PI * 2);
        ctx.fill();
        
        // Planet rings
        ctx.save();
        ctx.translate(450, planetY);
        ctx.rotate(Math.PI / 6);
        ctx.scale(1, 0.3);
        ctx.beginPath();
        ctx.arc(0, 0, 280, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(180, 120, 255, 0.15)';
        ctx.lineWidth = 25;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 320, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(100, 200, 250, 0.08)';
        ctx.lineWidth = 12;
        ctx.stroke();
        ctx.restore();
      }

      // 4.5 Asteroids
      ctx.fillStyle = '#1a1515';
      ctx.strokeStyle = '#2a2020';
      ctx.lineWidth = 2;
      asteroids.forEach(a => {
        a.y += a.speed;
        a.rot += a.rotSpeed;
        if (a.y - a.size > 800) {
          a.y = -a.size;
          a.x = Math.random() * 600;
        }
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const r = a.size * a.points[i];
          if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // 5. Player & Wingmen Movement
      if (frame % 120 === 0) {
        player.targetX = 300 + (Math.random() - 0.5) * 300;
      }
      player.x += (player.targetX - player.x) * 0.02;
      
      wingmen.forEach((w, i) => {
        const targetX = player.x + w.offsetX;
        const targetY = player.y + w.offsetY + Math.sin(frame * 0.05 + i) * 10;
        w.x += (targetX - w.x) * 0.05;
        w.y += (targetY - w.y) * 0.05;
      });

      // Draw Player
      drawSprite(SPRITES.player, player.x, player.y, 4);
      // Thrusters
      ctx.fillStyle = frame % 4 < 2 ? '#00ffff' : '#ffffff';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00ffff';
      ctx.fillRect(player.x - 12, player.y + 20, 8, 15 + Math.random() * 15);
      ctx.fillRect(player.x + 4, player.y + 20, 8, 15 + Math.random() * 15);
      ctx.shadowBlur = 0;

      // Draw Wingmen
      wingmen.forEach(w => {
        drawSprite(SPRITES.interceptor, w.x, w.y, 3);
        ctx.fillStyle = frame % 4 < 2 ? '#ff8800' : '#ffffff';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff8800';
        ctx.fillRect(w.x - 9, w.y + 15, 6, 10 + Math.random() * 10);
        ctx.fillRect(w.x + 3, w.y + 15, 6, 10 + Math.random() * 10);
        ctx.shadowBlur = 0;
      });

      // Shooting
      if (frame % 15 === 0) {
        bullets.push({ x: player.x - 10, y: player.y - 20, vx: 0, vy: -15, color: '#00ffff' });
        bullets.push({ x: player.x + 10, y: player.y - 20, vx: 0, vy: -15, color: '#00ffff' });
      }
      if (frame % 30 === 0) {
        wingmen.forEach(w => {
          bullets.push({ x: w.x, y: w.y - 15, vx: 0, vy: -12, color: '#ff8800' });
        });
      }

      // Spawn Enemies
      if (frame % 180 === 0 && enemies.length < 10) {
        spawnEnemyWave();
      }

      // Update & Draw Bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        
        ctx.fillStyle = b.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = b.color;
        ctx.fillRect(b.x - 2, b.y - 8, 4, 16);
        ctx.shadowBlur = 0;

        if (b.y < -50 || b.y > 850 || b.x < -50 || b.x > 650) {
          bullets.splice(i, 1);
          continue;
        }

        // Collision with enemies
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          const dx = b.x - e.x;
          const dy = b.y - e.y;
          if (dx * dx + dy * dy < 400) {
            e.hp--;
            bullets.splice(i, 1);
            
            // Hit particles
            for(let k=0; k<3; k++) {
              particles.push({
                x: b.x, y: b.y,
                vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5,
                life: 20, maxLife: 20, color: '#ffff00', size: 3
              });
            }

            if (e.hp <= 0) {
              // Explosion
              for(let k=0; k<15; k++) {
                particles.push({
                  x: e.x, y: e.y,
                  vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8,
                  life: 30 + Math.random() * 20, maxLife: 50, 
                  color: Math.random() > 0.5 ? '#ff4400' : '#ffaa00', 
                  size: Math.random() * 4 + 2
                });
              }
              enemies.splice(j, 1);
            }
            break;
          }
        }
      }

      // Update & Draw Enemies
      enemies.forEach(e => {
        e.y += e.speed;
        e.x += Math.sin(frame * 0.02 + e.offset) * 2;
        
        if (e.y > 850) {
          e.y = -50;
          e.hp = e.maxHp;
        }
        
        // Use proper sprite based on type
        const sprite = SPRITES[e.type as keyof typeof SPRITES] || SPRITES.fighter;
        drawSprite(sprite, e.x, e.y, 3);
        
        // Enemy thruster
        ctx.fillStyle = '#ff0000';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff0000';
        ctx.fillRect(e.x - 4, e.y - 15, 8, 10 + Math.random() * 8);
        ctx.shadowBlur = 0;
      });

      // Update & Draw Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.1, p.size * (p.life / p.maxLife)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Vignette / Overlay to make text pop
      const vignette = ctx.createRadialGradient(300, 400, 200, 300, 400, 600);
      vignette.addColorStop(0, 'rgba(10, 5, 20, 0.1)');
      vignette.addColorStop(1, 'rgba(10, 5, 20, 0.9)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, 600, 800);

      // Scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      for (let i = 0; i < 800; i += 4) {
        ctx.fillRect(0, i, 600, 1);
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full h-[100dvh] max-w-[600px] max-h-[800px] bg-[#05020a] border-4 border-neutral-700 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
      <canvas ref={canvasRef} width={600} height={800} className="absolute inset-0 z-0 w-full h-full object-cover" />
      
      <button 
        onClick={toggleAudio}
        className="absolute top-4 right-4 z-20 p-3 bg-neutral-900/60 backdrop-blur-md border border-neutral-600/50 rounded-full hover:border-yellow-500/80 transition-all group"
        title={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? (
          <VolumeX className="w-6 h-6 text-red-400" />
        ) : (
          <Volume2 className="w-6 h-6 text-yellow-400 group-hover:scale-110 transition-transform" />
        )}
      </button>

      <div className="z-10 flex flex-col items-center">
        <div className="relative mb-8 group cursor-pointer" onClick={handleTitleClick}>
          <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full group-hover:bg-orange-500/40 transition-colors duration-1000"></div>
          <motion.h1 
            whileHover={{ scale: 1.05, textShadow: "0px 0px 30px rgba(255, 200, 0, 0.8)" }}
            animate={isTitleAnimating ? { 
              filter: ['hue-rotate(0deg)', 'hue-rotate(180deg)', 'hue-rotate(360deg)'],
              textShadow: ["0px 0px 15px rgba(255,165,0,0.8)", "0px 0px 50px rgba(0,255,255,0.8)", "0px 0px 15px rgba(255,165,0,0.8)"]
            } : {
              y: [0, -10, 0],
            }}
            transition={{ 
              duration: isTitleAnimating ? 1.5 : 4, 
              ease: "easeInOut",
              repeat: isTitleAnimating ? 0 : Infinity
            }}
            className="relative text-5xl sm:text-7xl font-black text-center tracking-widest drop-shadow-[0_0_15px_rgba(255,165,0,0.8)]" style={{ textShadow: '0 4px 20px rgba(255, 100, 0, 0.5)' }}>
            <div className="flex justify-center">
              {"FANTASY".split('').map((char, i) => (
                <motion.span
                  key={`f-${i}`}
                  className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 via-orange-500 to-red-600"
                  animate={isTitleAnimating ? {
                    x: [0, letterAnims[i]?.x || 0, 0],
                    y: [0, letterAnims[i]?.y || 0, 0],
                    rotate: [0, letterAnims[i]?.rotate || 0, 0],
                    scale: [1, letterAnims[i]?.scale || 1, 1],
                    opacity: [1, 0, 1]
                  } : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <div className="flex justify-center">
              {"STRIKE".split('').map((char, i) => (
                <motion.span
                  key={`s-${i}`}
                  className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 via-orange-500 to-red-600"
                  animate={isTitleAnimating ? {
                    x: [0, letterAnims[i + 7]?.x || 0, 0],
                    y: [0, letterAnims[i + 7]?.y || 0, 0],
                    rotate: [0, letterAnims[i + 7]?.rotate || 0, 0],
                    scale: [1, letterAnims[i + 7]?.scale || 1, 1],
                    opacity: [1, 0, 1]
                  } : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                >
                  {char}
                </motion.span>
              ))}
            </div>
          </motion.h1>
        </div>
        <div className="flex flex-col gap-4 w-72">
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <div className="flex-1">
                <MenuButton icon={Play} primary onClick={() => { setWorldSelectMode('CAMPAIGN'); setScreen('WORLD_SELECT'); }} className="w-full">Campaign</MenuButton>
              </div>
              <button 
                onClick={() => { audioManager.playUISelect(); setIsModesOpen(!isModesOpen); }}
                onMouseEnter={() => audioManager.playUIHover()}
                className={`flex items-center justify-center w-16 bg-neutral-900/60 backdrop-blur-md border ${isModesOpen ? 'border-yellow-500/80 shadow-[0_0_15px_rgba(255,165,0,0.3)]' : 'border-neutral-600/50'} rounded-xl hover:border-yellow-500/80 hover:shadow-[0_0_15px_rgba(255,165,0,0.3)] transition-all group`}
                title="Other Modes"
              >
                {isModesOpen ? (
                  <ChevronUp className="w-6 h-6 text-yellow-400" />
                ) : (
                  <ChevronDown className="w-6 h-6 text-neutral-400 group-hover:text-yellow-400" />
                )}
              </button>
            </div>
            
            {isModesOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                className="grid grid-cols-2 gap-2 p-2 bg-neutral-900/80 backdrop-blur-md border border-neutral-600/50 rounded-xl"
              >
                <button 
                  onClick={() => { audioManager.playUISelect(); setWorldSelectMode('BOSS_RUSH'); setScreen('WORLD_SELECT'); }}
                  onMouseEnter={() => audioManager.playUIHover()}
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/50 border border-neutral-700 rounded-lg hover:border-red-500/80 hover:bg-red-500/10 transition-all group"
                >
                  <Skull className="w-6 h-6 mb-1 text-neutral-400 group-hover:text-red-400" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-red-300">Boss Rush</span>
                </button>
                <button 
                  onClick={() => { audioManager.playUISelect(); setScreen('ENDLESS'); }}
                  onMouseEnter={() => audioManager.playUIHover()}
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/50 border border-neutral-700 rounded-lg hover:border-purple-500/80 hover:bg-purple-500/10 transition-all group"
                >
                  <Infinity className="w-6 h-6 mb-1 text-neutral-400 group-hover:text-purple-400" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-purple-300">Endless</span>
                </button>
                <button 
                  onClick={() => { audioManager.playUISelect(); setScreen('SANDBOX'); }}
                  onMouseEnter={() => audioManager.playUIHover()}
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/50 border border-neutral-700 rounded-lg hover:border-green-500/80 hover:bg-green-500/10 transition-all group"
                >
                  <Target className="w-6 h-6 mb-1 text-neutral-400 group-hover:text-green-400" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-green-300">Sandbox</span>
                </button>
                <button 
                  disabled
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/30 border border-neutral-800 rounded-lg opacity-50 cursor-not-allowed"
                >
                  <Lock className="w-6 h-6 mb-1 text-neutral-500" />
                  <span className="text-xs font-bold text-neutral-500">Trials</span>
                </button>
              </motion.div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <div className="flex-1">
                <MenuButton icon={Wrench} onClick={() => setScreen('LOADOUT')} className="w-full">Loadout</MenuButton>
              </div>
              <button 
                onClick={() => { audioManager.playUISelect(); setIsHubOpen(!isHubOpen); }}
                onMouseEnter={() => audioManager.playUIHover()}
                className={`flex items-center justify-center w-16 bg-neutral-900/60 backdrop-blur-md border ${isHubOpen ? 'border-cyan-500/80 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'border-neutral-600/50'} rounded-xl hover:border-cyan-500/80 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all group`}
                title="Hub"
              >
                {isHubOpen ? (
                  <ChevronUp className="w-6 h-6 text-cyan-400" />
                ) : (
                  <ChevronDown className="w-6 h-6 text-neutral-400 group-hover:text-cyan-400" />
                )}
              </button>
            </div>
            
            {isHubOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                className="grid grid-cols-2 gap-2 p-2 bg-neutral-900/80 backdrop-blur-md border border-neutral-600/50 rounded-xl"
              >
                <button 
                  onClick={() => { audioManager.playUISelect(); setScreen('SHOP'); }}
                  onMouseEnter={() => audioManager.playUIHover()}
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/50 border border-neutral-700 rounded-lg hover:border-green-500/80 hover:bg-green-500/10 transition-all group"
                >
                  <ShoppingCart className="w-6 h-6 mb-1 text-neutral-400 group-hover:text-green-400" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-green-300">Shop</span>
                </button>
                <button 
                  onClick={() => { audioManager.playUISelect(); setScreen('GACHA'); }}
                  onMouseEnter={() => audioManager.playUIHover()}
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/50 border border-neutral-700 rounded-lg hover:border-yellow-500/80 hover:bg-yellow-500/10 transition-all group"
                >
                  <Sparkles className="w-6 h-6 mb-1 text-neutral-400 group-hover:text-yellow-400" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-yellow-300">Gacha</span>
                </button>
                <button 
                  onClick={() => { audioManager.playUISelect(); setScreen('INVENTORY'); }}
                  onMouseEnter={() => audioManager.playUIHover()}
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/50 border border-neutral-700 rounded-lg hover:border-cyan-500/80 hover:bg-cyan-500/10 transition-all group"
                >
                  <Package className="w-6 h-6 mb-1 text-neutral-400 group-hover:text-cyan-400" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-cyan-300">Inventory</span>
                </button>
                <button 
                  onClick={() => { audioManager.playUISelect(); setScreen('MANUAL'); }}
                  onMouseEnter={() => audioManager.playUIHover()}
                  className="flex flex-col items-center justify-center p-3 bg-neutral-800/50 border border-neutral-700 rounded-lg hover:border-blue-500/80 hover:bg-blue-500/10 transition-all group"
                >
                  <BookOpen className="w-6 h-6 mb-1 text-neutral-400 group-hover:text-blue-400" />
                  <span className="text-xs font-bold text-neutral-300 group-hover:text-blue-300">Manual</span>
                </button>
              </motion.div>
            )}
          </div>
          
          <div className="flex gap-2">
            <div className="flex-1">
              <MenuButton icon={SettingsIcon} onClick={() => setScreen('SETTINGS')} className="w-full">Settings</MenuButton>
            </div>
            <button 
              onClick={() => { audioManager.playUISelect(); setScreen('CREDITS'); }}
              onMouseEnter={() => audioManager.playUIHover()}
              className="flex items-center justify-center w-16 bg-neutral-900/60 backdrop-blur-md border border-neutral-600/50 rounded-xl hover:border-purple-500/80 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all group"
              title="Credits"
            >
              <Users className="w-6 h-6 text-neutral-400 group-hover:text-purple-400" />
            </button>
            <button 
              onClick={() => { audioManager.playUISelect(); setScreen('PATCH_NOTES'); }}
              onMouseEnter={() => audioManager.playUIHover()}
              className="flex items-center justify-center w-16 bg-neutral-900/60 backdrop-blur-md border border-neutral-600/50 rounded-xl hover:border-blue-500/80 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all group"
              title="Patch Notes"
            >
              <Book className="w-6 h-6 text-neutral-400 group-hover:text-blue-400" />
            </button>
          </div>
          <MenuButton icon={LogOut} onClick={() => {
            window.opener = null;
            window.open('', '_self');
            window.close();
            if (!window.closed) {
              window.location.href = 'about:blank';
            }
          }}>Quit</MenuButton>
        </div>
      </div>
      
      <div className="absolute bottom-4 left-4 text-neutral-500 font-mono text-xs">
        v0.1.3
      </div>
    </div>
  );
}

function MenuButton({ children, onClick, icon: Icon, primary, className = '' }: { children: ReactNode; onClick: () => void; icon?: any; primary?: boolean; className?: string }) {
  return (
    <button
      onClick={() => {
        audioManager.playUISelect();
        onClick();
      }}
      onMouseEnter={() => audioManager.playUIHover()}
      className={`group relative flex items-center justify-center gap-3 px-6 py-4 text-xl font-bold text-white bg-neutral-900/60 backdrop-blur-md border ${primary ? 'border-yellow-500/50 shadow-[0_0_15px_rgba(255,165,0,0.2)]' : 'border-neutral-600/50'} rounded-xl overflow-hidden transition-all hover:border-yellow-400/80 hover:shadow-[0_0_30px_rgba(255,165,0,0.3)] hover:-translate-y-1 ${className}`}
    >
      <div className="absolute inset-0 w-0 bg-gradient-to-r from-yellow-600/20 via-orange-600/20 to-red-600/20 transition-all duration-500 ease-out group-hover:w-full"></div>
      <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-500 group-hover:w-full"></div>
      {Icon && <Icon className="relative z-10 w-6 h-6 group-hover:text-yellow-400 transition-colors duration-300" />}
      <span className="relative z-10 group-hover:text-yellow-300 transition-colors duration-300 tracking-wide">{children}</span>
    </button>
  );
}
