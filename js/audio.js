/**
 * Web Audio API procedural music and sound effects for Compass Capstan (G1109).
 * AudioContext is initialized/resumed only after the player's first tap.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.unlocked = false;
    this.musicTimer = null;
    this.noteIdx = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.unlocked = true;
    if (!this.muted) {
      this.startMusic();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.unlocked) {
      this.startMusic();
    }
  }

  playTone(freq, duration = 0.18, type = 'triangle', volume = 0.08, delay = 0) {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  startMusic() {
    if (this.musicTimer || this.muted || !this.unlocked) return;
    // Dark nautical D-minor arpeggio
    const notes = [146.83, 174.61, 220.0, 261.63, 220.0, 174.61, 130.81, 164.81];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.unlocked) return;
      const freq = notes[this.noteIdx % notes.length];
      this.noteIdx += 1;
      this.playTone(freq, 0.38, 'sine', 0.035);
    }, 450);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playSteer() {
    this.playTone(320, 0.05, 'sine', 0.025);
  }

  playHit() {
    this.playTone(95, 0.24, 'sawtooth', 0.11);
    this.playTone(62, 0.28, 'triangle', 0.12, 0.03);
  }

  playBuoy() {
    this.playTone(587.33, 0.12, 'triangle', 0.08);
    this.playTone(880.0, 0.18, 'triangle', 0.08, 0.07);
  }

  playWin() {
    this.playTone(293.66, 0.2, 'triangle', 0.09, 0);
    this.playTone(369.99, 0.2, 'triangle', 0.09, 0.1);
    this.playTone(440.0, 0.25, 'triangle', 0.09, 0.2);
    this.playTone(587.33, 0.45, 'triangle', 0.1, 0.32);
  }

  playLose() {
    this.playTone(261.63, 0.22, 'sawtooth', 0.07, 0);
    this.playTone(220.0, 0.22, 'sawtooth', 0.07, 0.16);
    this.playTone(174.61, 0.4, 'sawtooth', 0.08, 0.32);
  }
}

export const soundEngine = new SoundEngine();
