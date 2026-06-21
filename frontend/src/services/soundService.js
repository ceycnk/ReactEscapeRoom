// Web Audio API Sound Synthesizer Service
class SoundService {
  constructor() {
    this.ctx = null;
  }

  // Lazy initialize AudioContext on user interaction
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1000, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (e) {
      console.warn('Click audio failed', e);
    }
  }

  playSuccess() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Synthesize a sci-fi positive cascade (C5 -> E5 -> G5 -> C6)
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.25);
      });
    } catch (e) {
      console.warn('Success audio failed', e);
    }
  }

  playError() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Soft, high-quality double beep warning (sine wave)
      const freqs = [350, 280];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.15);
      });
    } catch (e) {
      console.warn('Error audio failed', e);
    }
  }

  playVictory() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      // Synthesize a retro game victory fanfare arpeggio (C4 -> E4 -> G4 -> C5 -> E5 -> G5 -> C6 + E6 + G6 chord)
      const arpeggio = [
        { note: 261.63, time: 0.0 }, // C4
        { note: 329.63, time: 0.08 }, // E4
        { note: 392.00, time: 0.16 }, // G4
        { note: 523.25, time: 0.24 }, // C5
        { note: 659.25, time: 0.32 }, // E5
        { note: 783.99, time: 0.40 }, // G5
        { note: 1046.50, time: 0.48 }, // C6
        { note: 1318.51, time: 0.48 }, // E6
        { note: 1567.98, time: 0.48 }  // G6
      ];

      arpeggio.forEach((item) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Use triangle waves for a rich, retro 8-bit sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(item.note, now + item.time);

        // Adjust duration based on whether it is part of the final chord
        const isFinalChord = item.time >= 0.48;
        const duration = isFinalChord ? 0.8 : 0.25;

        gain.gain.setValueAtTime(0, now + item.time);
        gain.gain.linearRampToValueAtTime(isFinalChord ? 0.08 : 0.1, now + item.time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + item.time + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + item.time);
        osc.stop(now + item.time + duration);
      });
    } catch (e) {
      console.warn('Victory audio failed', e);
    }
  }

  playWarning(intensity = 1) {
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      
      if (intensity === 1) {
        // Warning level 1: simple beep
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (intensity === 2) {
        // Warning level 2: dual quick beep
        osc.frequency.setValueAtTime(980, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);

        // Second beep
        setTimeout(() => {
          try {
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(980, this.ctx.currentTime);
            gain2.gain.setValueAtTime(0.12, this.ctx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.start();
            osc2.stop(this.ctx.currentTime + 0.12);
          } catch {}
        }, 150);
      } else {
        // Warning level 3: siren swoop
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.4);
        osc.frequency.linearRampToValueAtTime(600, now + 0.8);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);
      }
    } catch (e) {
      console.warn('Warning audio failed', e);
    }
  }

  playCameraStatic() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      
      // Let's create a buffer with random noise for realistic static crackle
      const bufferSize = this.ctx.sampleRate * 0.15; // 0.15 seconds of noise
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        // High frequency static pop/crackle noise
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Filter to make it crackly and low-mid hum
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2000, now);
      filter.Q.setValueAtTime(1.0, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noiseNode.start(now);
      
      // Add a low frequency electric hum (60Hz) oscillator running concurrently
      const humOsc = this.ctx.createOscillator();
      const humGain = this.ctx.createGain();
      humOsc.type = 'sine';
      humOsc.frequency.setValueAtTime(60, now);
      humGain.gain.setValueAtTime(0.03, now);
      humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      
      humOsc.connect(humGain);
      humGain.connect(this.ctx.destination);
      humOsc.start(now);
      humOsc.stop(now + 0.15);
    } catch (e) {
      console.warn('Camera static audio failed', e);
    }
  }

  playLevelUp() {
    try {
      this.init();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(1500, now + 0.6);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.6);
    } catch (e) {
      console.warn('LevelUp audio failed', e);
    }
  }
}

const soundService = new SoundService();
export default soundService;
