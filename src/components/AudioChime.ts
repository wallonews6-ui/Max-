/**
 * High-fidelity synthetic airport notification chime using Web Audio API
 */
export function playAirportChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    
    // First chime pitch (e.g., C5 = 523.25Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(554.37, now); // C#5
    
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    
    // Second chime pitch (e.g., A4 = 440Hz or F#4 = 369.99Hz)
    // Plays slightly after the first one
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(440.00, now + 0.25); // A4
    
    gain2.gain.setValueAtTime(0, now + 0.25);
    gain2.gain.linearRampToValueAtTime(0.15, now + 0.3);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    
    osc1.start(now);
    osc1.stop(now + 0.6);
    osc2.start(now + 0.25);
    osc2.stop(now + 0.95);
  } catch (error) {
    console.warn('Audio chime could not be played:', error);
  }
}
