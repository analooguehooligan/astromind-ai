/**
 * Procedurális Web Audio Szintetizátor (AstroMind-AI Sound Engine)
 * Eredeti koncepció: DIY Guerilla-hack & Ambient drone
 */

export type SynthMood = 'idle' | 'organic' | 'chaos' | 'void' | 'collective';

class AstroSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  
  // Drone path
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private filterLfo: OscillatorNode | null = null;
  private filterLfoGain: GainNode | null = null;
  
  // Delay/reverb path
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;

  private isPlaying: boolean = false;
  private currentMood: SynthMood = 'idle';

  constructor() {
    // Lazy initialized on user gesture due to browser autoplay policies
  }

  public init() {
    if (this.ctx) return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Create a delay line for atmospheric echoing/space ("Hiány" / "Void" effect)
      this.delayNode = this.ctx.createDelay(2.0);
      this.delayFeedback = this.ctx.createGain();
      
      this.delayNode.delayTime.setValueAtTime(0.6, this.ctx.currentTime);
      this.delayFeedback.gain.setValueAtTime(0.4, this.ctx.currentTime);

      // Connect delay loop
      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);

      // Connect delay to master
      this.delayNode.connect(this.masterGain);

      // Create filter
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.Q.setValueAtTime(4.0, this.ctx.currentTime);
      this.filter.frequency.setValueAtTime(250, this.ctx.currentTime);
      this.filter.connect(this.masterGain);
      this.filter.connect(this.delayNode); // Send filtering to delay for deep spatial echoes

      // Low frequency drone oscillators (55Hz / 82.4Hz - A1 / E2)
      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = 'triangle';
      this.droneOsc1.frequency.setValueAtTime(55.0, this.ctx.currentTime); // Deep A string

      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = 'sawtooth'; // Sawtooth filtered is very warm and organic
      this.droneOsc2.frequency.setValueAtTime(82.4, this.ctx.currentTime); // E2 fifth interval

      // Soft oscillator gains to mix
      const oscGain1 = this.ctx.createGain();
      oscGain1.gain.setValueAtTime(0.25, this.ctx.currentTime);
      const oscGain2 = this.ctx.createGain();
      oscGain2.gain.setValueAtTime(0.08, this.ctx.currentTime); // Sawtooth is quieter to avoid crunch

      this.droneOsc1.connect(oscGain1);
      oscGain1.connect(this.filter);

      this.droneOsc2.connect(oscGain2);
      oscGain2.connect(this.filter);

      // Create LFO to slowly sweep the lowpass filter for "Breathing / Mycelial" effect
      this.filterLfo = this.ctx.createOscillator();
      this.filterLfo.type = 'sine';
      this.filterLfo.frequency.setValueAtTime(0.08, this.ctx.currentTime); // Very slow sweep (12 seconds)

      this.filterLfoGain = this.ctx.createGain();
      this.filterLfoGain.gain.setValueAtTime(120, this.ctx.currentTime); // Filter swing width (Frequencies +/- 120Hz)

      this.filterLfo.connect(this.filterLfoGain);
      if (this.filterLfoGain && this.filter) {
        this.filterLfoGain.connect(this.filter.frequency);
      }

      // Start all background generators
      this.droneOsc1.start();
      this.droneOsc2.start();
      this.filterLfo.start();

      console.log("AstroSynth initiated successfully.");
    } catch (e) {
      console.error("Failed to initialize Web Audio Synth:", e);
    }
  }

  public setVolume(volume: number) {
    if (!this.ctx || !this.masterGain) return;
    // Hard clamp representation [0.0 - 1.0]
    const clampedVol = Math.max(0, Math.min(1.0, volume));
    this.masterGain.gain.linearRampToValueAtTime(clampedVol, this.ctx.currentTime + 0.5);
  }

  public start() {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // Fade in master volume
    this.masterGain.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 1.5);
    this.isPlaying = true;
    
    // Play opening chord chime
    this.triggerChime(220, 0.4); // A3 harmonic
    this.triggerChime(330, 0.3); // E4 perfect fifth
  }

  public stop() {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.8);
    this.isPlaying = false;
  }

  public getIsPlaying() {
    return this.isPlaying;
  }

  public getMood() {
    return this.currentMood;
  }

  /**
   * Triggers a procedurally synthesized tone burst (Chime/Bell note) in 3D-like space
   */
  public triggerChime(freq: number, gainValue: number = 0.15, durationValue: number = 2.5) {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;

    const chimeOsc = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();
    const chimeFilter = this.ctx.createBiquadFilter();

    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    // Make it a slight FM chiming bell to add a high harmonics click
    const fmModulator = this.ctx.createOscillator();
    const fmModGain = this.ctx.createGain();
    fmModulator.frequency.setValueAtTime(freq * 2.001, this.ctx.currentTime); // Dissonant modulator
    fmModGain.gain.setValueAtTime(freq * 0.4, this.ctx.currentTime); // Mod depth
    
    fmModulator.connect(fmModGain);
    fmModGain.connect(chimeOsc.frequency);

    chimeFilter.type = 'bandpass';
    chimeFilter.frequency.setValueAtTime(freq * 1.5, this.ctx.currentTime);
    chimeFilter.Q.setValueAtTime(2.0, this.ctx.currentTime);

    chimeGain.gain.setValueAtTime(0, this.ctx.currentTime);
    // Instant attack, logarithmic release (Bell curve)
    chimeGain.gain.linearRampToValueAtTime(gainValue, this.ctx.currentTime + 0.012);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + durationValue);

    // Connect chime
    chimeOsc.connect(chimeFilter);
    chimeFilter.connect(chimeGain);
    
    // Connect to both direct master and deep echo delay
    chimeGain.connect(this.masterGain);
    if (this.delayNode) {
      chimeGain.connect(this.delayNode);
    }

    // Start & Stop
    fmModulator.start();
    chimeOsc.start();
    
    fmModulator.stop(this.ctx.currentTime + durationValue);
    chimeOsc.stop(this.ctx.currentTime + durationValue);
  }

  /**
   * Chaos-Sync: Dynamically adjusts background drone frequencies, filter cutoff,
   * resonance (Q), and delay line echo parameters based on the scroll-driven entropy value (0.0 to 1.0).
   */
  public updateChaosSync(entropy: number) {
    if (!this.ctx || !this.isPlaying) return;

    const now = this.ctx.currentTime;
    const clampedEntropy = Math.max(0, Math.min(1.0, entropy));

    // 1. Dynamic Frequency Shifting with exponential curves to prevent popping
    // Shifting chords representing scrolling/reading depth (A1 -> E2 octave transitions)
    const freq1 = 55.0 * Math.pow(1.5, clampedEntropy); // 55Hz (A1) to 82.5Hz (E2)
    const freq2 = 82.4 * Math.pow(1.333, clampedEntropy); // 82.4Hz (E2) to 109.8Hz (A2)

    // Detune slightly with micro-vibrations at high entropy to simulate thermodynamic kinetic agitation (molecular heat)
    const detuneVibrato = clampedEntropy > 0.4 ? Math.sin(now * 5.0) * (clampedEntropy - 0.4) * 6.5 : 0;

    if (this.droneOsc1) {
      this.droneOsc1.frequency.setTargetAtTime(freq1 + detuneVibrato, now, 0.15);
    }
    if (this.droneOsc2) {
      this.droneOsc2.frequency.setTargetAtTime(freq2 - detuneVibrato, now, 0.15);
    }

    // 2. Dynamic filter resonance (Q) - whistling peaks simulating resonance agitation
    const resonanceQ = 2.5 + (clampedEntropy * 9.5); // 2.5 to 12.0
    if (this.filter) {
      this.filter.Q.setTargetAtTime(resonanceQ, now, 0.1);

      // Cutoff opening - higher entropy = brighter, higher-energy spectrum
      const baseCutoff = 180 + (clampedEntropy * 420); // 180Hz to 600Hz
      this.filter.frequency.setTargetAtTime(baseCutoff, now, 0.2);
    }

    // 3. Dynamic LFO sweep rate acceleration
    const lfoSpeed = 0.08 + (clampedEntropy * 0.57); // 0.08Hz to 0.65Hz
    if (this.filterLfo) {
      this.filterLfo.frequency.setTargetAtTime(lfoSpeed, now, 0.3);
    }

    const lfoGain = 120 + (clampedEntropy * 160); // 120Hz swing to 280Hz swing
    if (this.filterLfoGain) {
      this.filterLfoGain.gain.setTargetAtTime(lfoGain, now, 0.3);
    }

    // 4. Spatial delay reflections adjusting (tighter delay representing high action state frequency density)
    const delayTime = 0.6 - (clampedEntropy * 0.35); // 0.6s down to 0.25s
    const feedbackGain = 0.4 + (clampedEntropy * 0.20); // 0.4 to 0.60
    if (this.delayNode) {
      this.delayNode.delayTime.setTargetAtTime(delayTime, now, 0.4);
    }
    if (this.delayFeedback) {
      this.delayFeedback.gain.setTargetAtTime(feedbackGain, now, 0.2);
    }
  }

  /**
   * Sets the overall synth drone characteristics based on active visual & philosophical mood
   */
  public setMood(mood: SynthMood) {
    if (!this.ctx || !this.isPlaying || !this.droneOsc1 || !this.droneOsc2 || !this.filter || !this.delayNode || !this.delayFeedback) {
      this.currentMood = mood;
      return;
    }

    const now = this.ctx.currentTime;
    this.currentMood = mood;

    switch (mood) {
      case 'organic':
        // Warm, slow breathing, standard harmonious intervals
        this.droneOsc1.frequency.exponentialRampToValueAtTime(55.0, now + 1.2); // A1
        this.droneOsc2.frequency.exponentialRampToValueAtTime(82.4, now + 1.2); // E2 (fifth)
        this.filter.frequency.setValueAtTime(220, now);
        this.filter.Q.exponentialRampToValueAtTime(3.0, now + 1.2);
        this.delayFeedback.gain.linearRampToValueAtTime(0.3, now + 1.2);
        this.delayNode.delayTime.linearRampToValueAtTime(0.5, now + 1.5);
        this.triggerChime(440, 0.15); // A4 clean note
        break;

      case 'chaos':
        // Highly unstable frequencies, detuned oscillators, dissonant intervals, and fast LFO
        this.droneOsc1.frequency.exponentialRampToValueAtTime(53.2, now + 1.5); // F1-ish dissonant detuned
        this.droneOsc2.frequency.exponentialRampToValueAtTime(75.5, now + 1.5); // Eb2-ish (highly dissonant interval)
        this.filter.Q.exponentialRampToValueAtTime(8.0, now + 1.5); // High resonance peak
        this.delayFeedback.gain.linearRampToValueAtTime(0.55, now + 1.5); // Extreme feedback
        this.delayNode.delayTime.linearRampToValueAtTime(0.24, now + 1.5); // Fast echoing stutter
        
        // Dynamic dissonant chimes
        this.triggerChime(293.66, 0.15); // D4
        setTimeout(() => this.triggerChime(311.13, 0.15), 180); // Eb4 (Minor second dissonance)
        break;

      case 'void':
        // Deep quietness, ultra-low cutoff, extremely long delay times (echo canyon)
        this.droneOsc1.frequency.exponentialRampToValueAtTime(41.2, now + 2.0); // Low E1 root
        this.droneOsc2.frequency.exponentialRampToValueAtTime(61.7, now + 2.0); // Low B1 root
        this.filter.frequency.setValueAtTime(100, now);
        this.filter.Q.exponentialRampToValueAtTime(1.5, now + 2.0); // Low resonance, hollow sound
        this.delayFeedback.gain.linearRampToValueAtTime(0.65, now + 2.0); // Heavy, long spatial reflections
        this.delayNode.delayTime.linearRampToValueAtTime(1.1, now + 2.0); // 1.1s wide spaced delay
        
        this.triggerChime(196.0, 0.18, 5.0); // Low, long warm wind chime
        break;

      case 'collective':
        // Shimmering rich chords, multiples of notes, high feedback
        this.droneOsc1.frequency.exponentialRampToValueAtTime(65.4, now + 1.5); // C2
        this.droneOsc2.frequency.exponentialRampToValueAtTime(98.0, now + 1.5); // G2
        this.filter.frequency.setValueAtTime(320, now);
        this.filter.Q.exponentialRampToValueAtTime(4.5, now + 1.5);
        this.delayFeedback.gain.linearRampToValueAtTime(0.45, now + 1.5);
        this.delayNode.delayTime.linearRampToValueAtTime(0.68, now + 1.5);
        
        // Trigger Minor-9th cluster chimes
        this.triggerChime(261.63, 0.1, 3.0); // C4
        setTimeout(() => this.triggerChime(392.00, 0.1, 3.0), 100); // G4
        setTimeout(() => this.triggerChime(523.25, 0.08, 3.0), 200); // C5
        setTimeout(() => this.triggerChime(587.33, 0.06, 3.5), 300); // D5 (adding gorgeous shimmering third)
        break;

      case 'idle':
      default:
        // Soft standard hum
        this.droneOsc1.frequency.exponentialRampToValueAtTime(55.0, now + 1.2);
        this.droneOsc2.frequency.exponentialRampToValueAtTime(82.4, now + 1.2);
        this.filter.Q.linearRampToValueAtTime(2.5, now + 1.2);
        this.delayFeedback.gain.linearRampToValueAtTime(0.35, now + 1.2);
        this.delayNode.delayTime.linearRampToValueAtTime(0.6, now + 1.2);
        break;
    }
  }
}

export const soundEngine = new AstroSynth();
