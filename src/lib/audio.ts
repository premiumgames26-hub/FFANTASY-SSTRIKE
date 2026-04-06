class AudioManager {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  sfxGain: GainNode | null = null;
  musicGain: GainNode | null = null;
  
  bgmInterval: any = null;
  currentBgmType: 'menu' | 'game' | 'boss' | 'endless' | 'gacha' | null = null;

  sfxVolume: number = 0.5;
  musicVolume: number = 0.3;

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && !document.hidden) {
        this.ctx.resume();
      }
      return;
    }
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContext();
      
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.updateVolumes(this.sfxVolume, this.musicVolume);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend();
          }
        } else {
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
          }
        }
      });
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  updateVolumes(sfx: number, music: number) {
    this.sfxVolume = sfx;
    this.musicVolume = music;
    if (this.sfxGain) this.sfxGain.gain.value = sfx;
    if (this.musicGain) this.musicGain.gain.value = music;
  }

  playTone(freq: number, type: OscillatorType, duration: number, vol = 1, slideFreq?: number, isMusic = false) {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (slideFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideFreq, this.ctx.currentTime + duration);
      }
      
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(isMusic ? this.musicGain! : this.sfxGain!);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      // Ignore audio errors
    }
  }

  playMusicNote(freq: number, type: OscillatorType, duration: number, vol = 1, filterFreq = 2000, time?: number) {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    try {
      const t = time !== undefined ? time : this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(filterFreq / 4, 100), t + duration);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.02); // Fast attack
      gain.gain.exponentialRampToValueAtTime(vol * 0.5, t + 0.1); // Decay
      gain.gain.setValueAtTime(vol * 0.5, t + duration - 0.05); // Sustain
      gain.gain.linearRampToValueAtTime(0.01, t + duration); // Release
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain!);
      
      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  }

  playDrum(type: 'kick' | 'snare' | 'hihat', vol = 1, time?: number) {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    const t = time !== undefined ? time : this.ctx.currentTime;
    try {
      if (type === 'kick') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(0.01, t + 0.5);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
        osc.connect(gain);
        gain.connect(this.musicGain!);
        osc.start(t);
        osc.stop(t + 0.5);
      } else if (type === 'snare') {
        const bufferSize = this.ctx.sampleRate * 0.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1000;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain!);
        noise.start(t);
      } else if (type === 'hihat') {
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 7000;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol * 0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain!);
        noise.start(t);
      }
    } catch (e) {}
  }

  playShoot(planeType?: string) {
    switch (planeType) {
      case 'Interceptor':
        this.playTone(800, 'triangle', 0.05, 0.05, 400);
        break;
      case 'Beta':
        this.playTone(200, 'square', 0.08, 0.05, 100);
        break;
      case 'Phoenix':
        this.playTone(400, 'sine', 0.1, 0.05, 200);
        break;
      case 'Volt':
        this.playTone(1500, 'triangle', 0.03, 0.05, 800);
        break;
      case 'Shredder':
        this.playTone(400, 'sawtooth', 0.04, 0.05, 200);
        break;
      case 'Stalker':
        this.playTone(300, 'sine', 0.08, 0.05, 600);
        break;
      case 'Boomerang':
        this.playTone(500, 'triangle', 0.08, 0.05, 300);
        break;
      case 'Genesis':
      default:
        this.playTone(600, 'square', 0.05, 0.05, 300);
        break;
    }
  }
  
  playEnemyShoot(color?: string) {
    if (color === '#f1c40f') { // Vanguard (Yellow)
      this.playTone(600, 'triangle', 0.05, 0.03, 800);
    } else if (color === '#e74c3c') { // Sentinel (Red)
      this.playTone(200, 'triangle', 0.08, 0.03, 100);
    } else if (color === '#9b59b6') { // Destroyer / Gravity Core (Purple)
      this.playTone(100, 'triangle', 0.1, 0.04, 50);
    } else if (color === '#2ecc71') { // Nebula Serpent (Emerald)
      this.playTone(300, 'sine', 0.1, 0.03, 100);
    } else if (color === '#e67e22') { // Plasma Titan (Orange)
      this.playTone(150, 'square', 0.1, 0.03, 50);
    } else if (color === '#3498db') { // Chronos Guard (Blue)
      this.playTone(1200, 'sine', 0.08, 0.03, 400);
    } else if (color === '#ffffff') { // Singularity (White)
      this.playTone(2000, 'triangle', 0.05, 0.03, 100);
    } else {
      this.playTone(400, 'triangle', 0.08, 0.03, 200);
    }
  }

  playExplosion(isLarge = false) {
    if (!this.ctx) return;
    try {
      const duration = isLarge ? 0.6 : 0.3;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(isLarge ? 50 : 100, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + duration);
      
      gain.gain.setValueAtTime(isLarge ? 0.5 : 0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  playHit() {
    this.playTone(150, 'sine', 0.04, 0.02, 50);
  }

  playPowerup() {
    if (!this.ctx) return;
    this.playTone(400, 'sine', 0.1, 0.2, 600);
    setTimeout(() => this.playTone(600, 'sine', 0.1, 0.2, 800), 100);
    setTimeout(() => this.playTone(800, 'sine', 0.2, 0.2, 1200), 200);
  }
  
  playExp() {
    this.playTone(1200, 'sine', 0.05, 0.05, 1500);
  }
  
  playSkill(pilotName?: string) {
    if (!this.ctx) return;
    switch (pilotName) {
      case 'Eva': // Overcharge
        this.playTone(400, 'sawtooth', 0.4, 0.3, 1200);
        this.playTone(200, 'square', 0.4, 0.2, 600);
        break;
      case 'Elara': // Orb Drop
        this.playTone(800, 'sine', 0.1, 0.3, 1200);
        setTimeout(() => this.playTone(1000, 'sine', 0.1, 0.3, 1400), 50);
        setTimeout(() => this.playTone(1200, 'sine', 0.1, 0.3, 1600), 100);
        break;
      case 'Berto': // Black Hole
        this.playTone(100, 'sine', 0.8, 0.4, 50);
        this.playTone(300, 'sawtooth', 0.5, 0.2, 50);
        break;
      case 'Sam': // Meteor
        this.playTone(150, 'square', 0.6, 0.4, 50);
        setTimeout(() => this.playTone(600, 'sawtooth', 0.3, 0.3, 200), 200);
        break;
      case 'Kuduruy': // Disintegrate
        this.playTone(2000, 'sawtooth', 0.1, 0.3, 100);
        this.playTone(1800, 'sawtooth', 0.1, 0.3, 100);
        break;
      case 'Kira': // Stealth
        this.playTone(600, 'sine', 0.5, 0.2, 200);
        this.playTone(400, 'sine', 0.5, 0.2, 100);
        break;
      case 'Falcon': // Homing
        for (let i = 0; i < 3; i++) {
          setTimeout(() => this.playTone(800 + i * 200, 'sine', 0.1, 0.2, 1200), i * 50);
        }
        break;
      case 'Gale': // Tornado
        this.playTone(200, 'triangle', 0.6, 0.3, 600);
        this.playTone(300, 'triangle', 0.6, 0.2, 700);
        break;
      default:
        this.playTone(800, 'square', 0.1, 0.3, 400);
        setTimeout(() => this.playTone(1200, 'square', 0.1, 0.4, 600), 100);
        break;
    }
  }
  
  playLevelUp() {
    if (!this.ctx) return;
    this.playTone(440, 'sine', 0.1, 0.2, 554);
    setTimeout(() => this.playTone(554, 'sine', 0.1, 0.2, 659), 100);
    setTimeout(() => this.playTone(659, 'sine', 0.3, 0.2, 880), 200);
  }

  playBossWarning() {
    if (!this.ctx) return;
    this.playTone(200, 'sawtooth', 0.5, 0.3, 150);
    setTimeout(() => this.playTone(200, 'sawtooth', 0.5, 0.3, 150), 600);
    setTimeout(() => this.playTone(200, 'sawtooth', 0.5, 0.3, 150), 1200);
  }

  playVictory() {
    if (!this.ctx) return;
    this.playTone(523.25, 'sine', 0.2, 0.2);
    setTimeout(() => this.playTone(659.25, 'sine', 0.2, 0.2), 200);
    setTimeout(() => this.playTone(783.99, 'sine', 0.2, 0.2), 400);
    setTimeout(() => this.playTone(1046.50, 'sine', 0.6, 0.2), 600);
  }

  playGameOver() {
    if (!this.ctx) return;
    this.playTone(300, 'sawtooth', 0.4, 0.3, 200);
    setTimeout(() => this.playTone(250, 'sawtooth', 0.4, 0.3, 150), 400);
    setTimeout(() => this.playTone(200, 'sawtooth', 0.8, 0.3, 100), 800);
  }

  playUIHover() {
    this.playTone(600, 'sine', 0.05, 0.05);
  }
  
  playUISelect() {
    this.playTone(800, 'square', 0.1, 0.1, 1200);
  }

  nextNoteTime: number = 0;
  currentStep: number = 0;

  playBGM(type: 'menu' | 'game' | 'boss' | 'endless' | 'gacha') {
    if (this.currentBgmType === type && this.bgmInterval) return;
    this.stopBGM();
    this.currentBgmType = type;
    
    if (!this.ctx) return;
    
    this.nextNoteTime = this.ctx.currentTime + 0.1;
    this.currentStep = 0;
    
    this.bgmInterval = setInterval(() => {
      this.scheduleBGM(type);
    }, 25);
  }

  getStepDuration(type: string) {
    // 16th note duration in seconds
    if (type === 'menu') return 0.15; // 100 BPM
    if (type === 'game') return 0.115; // ~130 BPM
    if (type === 'boss') return 0.09375; // 160 BPM
    if (type === 'endless') return 0.107; // ~140 BPM
    if (type === 'gacha') return 0.136; // 110 BPM
    return 0.125;
  }

  scheduleBGM(type: string) {
    if (!this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
      this.playBGMStep(type, this.currentStep, this.nextNoteTime);
      this.nextNoteTime += this.getStepDuration(type);
      this.currentStep++;
    }
  }

  playBGMStep(type: string, step: number, time: number) {
    const s16 = step % 16;
    const s32 = step % 32;
    const s64 = step % 64;

    if (type === 'menu') {
      // Chill synthwave menu
      const chordProg = [
        [220, 261.63, 329.63], // Am
        [174.61, 220, 261.63], // F
        [130.81, 164.81, 196.00], // C
        [196.00, 246.94, 293.66]  // G
      ];
      const chordIdx = Math.floor(s64 / 16);
      const chord = chordProg[chordIdx];

      // Pad
      if (s16 === 0) {
        chord.forEach(freq => this.playMusicNote(freq, 'sine', 2.4, 0.05, 1000, time));
      }
      // Arp
      if (s16 % 2 === 0) {
        const note = chord[(s16 / 2) % 3];
        this.playMusicNote(note * 2, 'triangle', 0.2, 0.03, 2000, time);
      }
      // Bass
      if (s16 === 0 || s16 === 6 || s16 === 10) {
        this.playMusicNote(chord[0] / 2, 'square', 0.3, 0.04, 500, time);
      }
      // Drums
      if (s16 === 0 || s16 === 8) this.playDrum('kick', 0.3, time);
      if (s16 === 4 || s16 === 12) this.playDrum('snare', 0.2, time);
      if (s16 % 2 === 0) this.playDrum('hihat', 0.1, time);

    } else if (type === 'game') {
      // Upbeat action
      const bassProg = [110, 110, 110, 110, 98, 98, 98, 98]; // A2, G2
      const bassFreq = bassProg[Math.floor(s64 / 8)];
      
      // Bassline (driving 8ths)
      if (s16 % 2 === 0) {
        this.playMusicNote(bassFreq, 'sawtooth', 0.15, 0.05, 800, time);
      }
      // Melody
      const melNotes = [220, 0, 261.63, 0, 329.63, 0, 293.66, 0, 220, 0, 196, 0, 220, 0, 0, 0];
      if (melNotes[s16]) {
        this.playMusicNote(melNotes[s16] * 2, 'square', 0.1, 0.04, 3000, time);
      }
      // Drums
      if (s16 === 0 || s16 === 6 || s16 === 10) this.playDrum('kick', 0.4, time);
      if (s16 === 4 || s16 === 12) this.playDrum('snare', 0.3, time);
      this.playDrum('hihat', 0.15, time);

    } else if (type === 'boss') {
      // Intense, fast
      const bass = (s16 % 4 === 0) ? 82.41 : 87.31; // E2, F2 alternating
      this.playMusicNote(bass, 'sawtooth', 0.1, 0.06, 1500, time);
      
      // Frantic melody
      const mel = [329.63, 349.23, 392.00, 493.88][Math.floor(Math.random() * 4)];
      if (s16 % 2 === 0) {
        this.playMusicNote(mel * 2, 'square', 0.05, 0.03, 4000, time);
      }
      
      // Drums
      if (s16 % 4 === 0) this.playDrum('kick', 0.5, time);
      if (s16 === 4 || s16 === 12) this.playDrum('snare', 0.4, time);
      if (s16 % 2 === 0) this.playDrum('hihat', 0.2, time);

    } else if (type === 'endless') {
      // Driving techno
      const bassProg = [130.81, 130.81, 155.56, 155.56]; // C3, D#3
      const bassFreq = bassProg[Math.floor(s64 / 16)];
      
      // Offbeat bass
      if (s16 % 4 === 2) {
        this.playMusicNote(bassFreq / 2, 'sawtooth', 0.2, 0.06, 1000, time);
      }
      
      // Arp
      const arpNotes = [261.63, 311.13, 392.00, 466.16]; // Cm7
      this.playMusicNote(arpNotes[s16 % 4], 'square', 0.1, 0.02, 2000, time);
      
      // Four on the floor
      if (s16 % 4 === 0) this.playDrum('kick', 0.5, time);
      if (s16 === 4 || s16 === 12) this.playDrum('snare', 0.3, time);
      if (s16 % 2 !== 0) this.playDrum('hihat', 0.2, time);
    } else if (type === 'gacha') {
      // Sparkly, exciting gacha music
      const chordProg = [
        [261.63, 329.63, 392.00], // C
        [349.23, 440.00, 523.25], // F
        [392.00, 493.88, 587.33], // G
        [261.63, 329.63, 392.00]  // C
      ];
      const chordIdx = Math.floor(s64 / 16);
      const chord = chordProg[chordIdx];

      // Sparkly Arp
      const arpNotes = [...chord, chord[1] * 2, chord[2] * 2, chord[0] * 2];
      this.playMusicNote(arpNotes[s16 % arpNotes.length], 'sine', 0.1, 0.05, 3000, time);
      
      // Bass
      if (s16 % 4 === 0 || s16 % 4 === 3) {
        this.playMusicNote(chord[0] / 2, 'square', 0.2, 0.04, 800, time);
      }

      // Light drums
      if (s16 === 0 || s16 === 8) this.playDrum('kick', 0.3, time);
      if (s16 === 4 || s16 === 12) this.playDrum('snare', 0.15, time);
      if (s16 % 2 === 0) this.playDrum('hihat', 0.1, time);
    }
  }

  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    this.currentBgmType = null;
  }
}

export const audioManager = new AudioManager();
