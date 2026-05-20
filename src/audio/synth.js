/* ==========================================================================
   AETHERBEAT SYNTHESIS ENGINE (DSP)
   Pure Web Audio API Drum Synthesizers
   ========================================================================== */

// 1. Kick Drum Synthesizer
export function playKick(ctx, destination, time, velocity, params) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const lowpass = ctx.createBiquadFilter();
    
    osc.connect(lowpass);
    lowpass.connect(gainNode);
    gainNode.connect(destination);
    
    const pitchVal = params.pitch || 1.0;
    const decayVal = params.decay || 0.28;
    const toneVal = params.tone || 0.4;
    
    // Rapid pitch sweep (FM sweep)
    osc.frequency.setValueAtTime(160 * pitchVal, time);
    osc.frequency.exponentialRampToValueAtTime(45 * pitchVal, time + 0.07);
    
    // Filter tone shaping
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(300 + (toneVal * 1200), time);
    lowpass.Q.setValueAtTime(2, time);

    // Click generator (high freq transient click)
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.connect(clickGain);
    clickGain.connect(destination);
    
    clickOsc.frequency.setValueAtTime(1500, time);
    clickOsc.frequency.exponentialRampToValueAtTime(100, time + 0.015);
    
    clickGain.gain.setValueAtTime(velocity * 0.12, time);
    clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.015);
    
    clickOsc.start(time);
    clickOsc.stop(time + 0.02);
    
    // Envelope
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(velocity * 1.2, time + 0.003); // punchy attack
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + decayVal);
    
    osc.start(time);
    osc.stop(time + decayVal);
}

// 2. Snare Drum Synthesizer
export function playSnare(ctx, destination, time, velocity, params) {
    if (!ctx) return;
    
    const pitchVal = params.pitch || 1.0;
    const decayVal = params.decay || 0.22;
    const toneVal = params.tone || 0.5; // blends noise with shell body

    // Shell resonance (Oscillators)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const oscGain = ctx.createGain();
    
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(180 * pitchVal, time);
    osc1.frequency.exponentialRampToValueAtTime(100 * pitchVal, time + 0.08);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(330 * pitchVal, time);
    osc2.frequency.exponentialRampToValueAtTime(180 * pitchVal, time + 0.05);
    
    osc1.connect(oscGain);
    osc2.connect(oscGain);
    oscGain.connect(destination);
    
    oscGain.gain.setValueAtTime(0, time);
    oscGain.gain.linearRampToValueAtTime(velocity * (1 - toneVal) * 0.6, time + 0.005);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    
    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.15);
    osc2.stop(time + 0.15);

    // Snare wires (White Noise generator)
    const bufferSize = ctx.sampleRate * decayVal;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000 + (toneVal * 1500), time);
    filter.Q.setValueAtTime(1.5, time);
    
    const noiseGain = ctx.createGain();
    
    noiseNode.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(destination);
    
    noiseGain.gain.setValueAtTime(0, time);
    noiseGain.gain.linearRampToValueAtTime(velocity * toneVal * 0.9, time + 0.003);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + decayVal);
    
    noiseNode.start(time);
    noiseNode.stop(time + decayVal);
}

// 3. Hand Clap Synthesizer (Triple Handburst technique)
export function playClap(ctx, destination, time, velocity, params) {
    if (!ctx) return;
    
    const pitchVal = params.pitch || 1.0;
    const decayVal = params.decay || 0.25;
    const toneVal = params.tone || 0.45;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 * pitchVal, time);
    filter.Q.setValueAtTime(2.0, time);
    
    const gainNode = ctx.createGain();
    filter.connect(gainNode);
    gainNode.connect(destination);
    
    // Generate continuous white noise buffer
    const bufferSize = ctx.sampleRate * (decayVal + 0.05);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.connect(filter);
    
    // Clap envelope structure: 3 ultra short bursts (spaced 15ms apart) + final decay
    gainNode.gain.setValueAtTime(0, time);
    
    // Burst 1
    gainNode.gain.linearRampToValueAtTime(velocity * 0.5, time + 0.002);
    gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.012);
    
    // Burst 2
    gainNode.gain.linearRampToValueAtTime(velocity * 0.6, time + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.025);
    
    // Burst 3
    gainNode.gain.linearRampToValueAtTime(velocity * 0.7, time + 0.030);
    gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.040);
    
    // Main Decay
    gainNode.gain.linearRampToValueAtTime(velocity * 1.0, time + 0.042);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.042 + decayVal);
    
    noiseNode.start(time);
    noiseNode.stop(time + 0.042 + decayVal);
}

// 4. Closed and Open Hi-Hats Synthesizer (Metallic TR-808 Square-mix + Bandpass Filter)
export function playHat(ctx, destination, activeOpenHats, time, velocity, params, isOpen = false) {
    if (!ctx) return;
    
    const pitchVal = params.pitch || 1.0;
    const decayVal = params.decay || (isOpen ? 0.45 : 0.12);
    const toneVal = params.tone || 0.5;

    // Create 6 detuned square waves representing metallic ring
    const baseFrequencies = [293, 365, 417, 1160, 3570, 4160];
    const oscs = [];
    
    const oscGain = ctx.createGain();
    oscGain.gain.value = 1 / baseFrequencies.length; // normalize mix

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(8000 * pitchVal, time);
    bandpass.Q.setValueAtTime(1.2, time);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(6000 + (toneVal * 6000), time);

    const envelope = ctx.createGain();
    
    // Connect chain: oscs -> oscGain -> bandpass -> highpass -> envelope -> destination
    oscGain.connect(bandpass);
    bandpass.connect(highpass);
    highpass.connect(envelope);
    envelope.connect(destination);

    // Closed Hat cuts off (chokes) active Open Hats
    if (!isOpen && activeOpenHats) {
        while (activeOpenHats.length > 0) {
            const hat = activeOpenHats.pop();
            try {
                hat.gain.cancelScheduledValues(time);
                hat.gain.setValueAtTime(hat.gain.value, time);
                hat.gain.exponentialRampToValueAtTime(0.0001, time + 0.015);
            } catch(e) { /* silent fail */ }
        }
    }

    baseFrequencies.forEach(freq => {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq * pitchVal, time);
        osc.connect(oscGain);
        osc.start(time);
        osc.stop(time + decayVal);
        oscs.push(osc);
    });

    // Envelope
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(velocity * 0.4, time + 0.002);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + decayVal);

    if (isOpen && activeOpenHats) {
        activeOpenHats.push({
            gain: envelope.gain,
            stopTime: time + decayVal
        });
    }
}

// 5. Cowbell & Rimshot Synthesizer (Metallic FM + Resonant Clicks)
export function playPercussion(ctx, destination, time, velocity, params) {
    if (!ctx) return;
    
    const pitchVal = params.pitch || 1.0;
    const decayVal = params.decay || 0.20;
    const toneVal = params.tone || 0.6; // 0.0 - 0.5 (Rimshot), 0.5 - 1.0 (Cowbell)
    
    if (toneVal > 0.5) {
        // --- Synthesize Cowbell ---
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const mixGain = ctx.createGain();
        
        osc1.type = 'square';
        osc1.frequency.setValueAtTime(540 * pitchVal, time);
        
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(800 * pitchVal, time);
        
        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(1000 * pitchVal, time);
        bandpass.Q.setValueAtTime(2.5, time);
        
        const gainNode = ctx.createGain();
        
        osc1.connect(mixGain);
        osc2.connect(mixGain);
        mixGain.connect(bandpass);
        bandpass.connect(gainNode);
        gainNode.connect(destination);
        
        gainNode.gain.setValueAtTime(0, time);
        gainNode.gain.linearRampToValueAtTime(velocity * 0.5, time + 0.003);
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + decayVal);
        
        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + decayVal);
        osc2.stop(time + decayVal);
    } else {
        // --- Synthesize Rimshot ---
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gainNode = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800 * pitchVal, time);
        osc.frequency.exponentialRampToValueAtTime(300 * pitchVal, time + 0.02);
        
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900 * pitchVal, time);
        filter.Q.setValueAtTime(4, time);
        
        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(destination);
        
        gainNode.gain.setValueAtTime(0, time);
        gainNode.gain.linearRampToValueAtTime(velocity * 0.8, time + 0.001);
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
        
        osc.start(time);
        osc.stop(time + 0.05);
    }
}
