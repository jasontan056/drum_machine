/* ==========================================================================
   AETHERBEAT CORE AUDIO STATE ENGINE
   Double-Clock Scheduler, Groove Calibration, and Algorithmic Pattern Generators
   ========================================================================== */

import { SOUND_KITS, PRESETS } from '../constants/presets.js';
import { playKick, playSnare, playClap, playHat, playPercussion } from './synth.js';

export class AetherBeatEngine {
    constructor() {
        // --- Core Audio Engine State ---
        this.ctx = null;
        this.masterGain = null;
        this.compressor = null;
        this.isPlaying = false;
        
        // Time & Tempo Parameters
        this.bpm = 120;
        this.swing = 0; // 0% to 100%
        this.swingGrid = '16th'; // '16th' or '8th'
        
        // Precise double-clock Scheduler variables
        this.schedulerTimerId = null;
        this.nextNoteTime = 0.0;     // when the next 16th note is due (s)
        this.current16thStep = 0;     // 0 to 15
        this.currentBarCount = 0;     // running total of bars played
        
        this.lookahead = 25.0;       // how frequently to call scheduler (ms)
        this.scheduleAheadTime = 0.1; // how far ahead to schedule audio (s)
        
        // Instrument Specifications
        this.tracks = {
            kick: {
                name: 'Kick Drum',
                badgeClass: 'badge-kick',
                steps: Array(16).fill(0), // 0: off, 1: ghost, 2: normal, 3: accent
                mute: false,
                solo: false,
                params: { pitch: 1.0, decay: 0.28, tone: 0.4 } // Pitch, Decay, Tone
            },
            snare: {
                name: 'Snare Drum',
                badgeClass: 'badge-snare',
                steps: Array(16).fill(0),
                mute: false,
                solo: false,
                params: { pitch: 1.0, decay: 0.22, tone: 0.5 }
            },
            clap: {
                name: 'Hand Clap',
                badgeClass: 'badge-clap',
                steps: Array(16).fill(0),
                mute: false,
                solo: false,
                params: { pitch: 1.0, decay: 0.25, tone: 0.45 }
            },
            hatClosed: {
                name: 'Closed Hat',
                badgeClass: 'badge-hatClosed',
                steps: Array(16).fill(0),
                mute: false,
                solo: false,
                params: { pitch: 1.0, decay: 0.12, tone: 0.5 }
            },
            hatOpen: {
                name: 'Open Hat',
                badgeClass: 'badge-hatOpen',
                steps: Array(16).fill(0),
                mute: false,
                solo: false,
                params: { pitch: 1.0, decay: 0.45, tone: 0.5 }
            },
            perc: {
                name: 'Percussion',
                badgeClass: 'badge-perc',
                steps: Array(16).fill(0),
                mute: false,
                solo: false,
                params: { pitch: 1.0, decay: 0.20, tone: 0.6 }
            }
        };

        // Choke grouping references (Closed Hat chokes Open Hat)
        this.activeOpenHats = [];

        // --- Sound Kits Presets Database ---
        this.soundKits = SOUND_KITS;
        this.presets = PRESETS;

        // --- Tap Tempo tracker ---
        this.tapTimes = [];

        // --- Decoupled UI Notification Callbacks ---
        this.onTickUI = () => {};
        this.onStateChange = () => {}; // 'PLAYING', 'PAUSED', 'READY'
        this.onBpmChange = () => {};
        this.onSwingChange = () => {};
        this.onSwingGridChange = () => {};
        this.onSoundKitLoad = () => {};
        this.onAmbientPulse = () => {};
        this.onGridRender = () => {};
    }

    // Initialize Web Audio context (on first interaction)
    initAudio() {
        if (this.ctx) return;
        
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContextClass();
        
        // Setup Master Gain & Safety Dynamics Compressor/Limiter
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
        
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(25, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.08, this.ctx.currentTime);
        
        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
    }

    // --- ROCK-SOLID DOUBLE-CLOCK SCHEDULER ---

    scheduler() {
        while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
            this.scheduleNote(this.current16thStep, this.nextNoteTime);
            this.advanceNote();
        }
        this.schedulerTimerId = setTimeout(() => this.scheduler(), this.lookahead);
    }

    advanceNote() {
        const secondsPerBeat = 60.0 / this.bpm;
        const noteLength16th = 0.25 * secondsPerBeat;
        
        this.nextNoteTime += noteLength16th;
        
        this.current16thStep++;
        if (this.current16thStep === 16) {
            this.current16thStep = 0;
            this.currentBarCount++;
        }
    }

    scheduleNote(stepIndex, time) {
        const secondsPerBeat = 60.0 / this.bpm;
        const noteLength16th = 0.25 * secondsPerBeat;
        let actualTime = time;
        
        let stepDelay = 0;
        if (this.swingGrid === '16th') {
            if (stepIndex % 2 === 1) {
                stepDelay = (this.swing / 100) * noteLength16th * 0.5;
            }
        } else if (this.swingGrid === '8th') {
            if (stepIndex % 4 === 2 || stepIndex % 4 === 3) {
                stepDelay = (this.swing / 100) * noteLength16th;
            }
        }
        actualTime += stepDelay;

        if (this.swing > 0 && stepDelay > 0) {
            console.log(`[Groove Engine] Step ${stepIndex} delayed by ${Math.round(stepDelay * 1000)}ms (Grid: ${this.swingGrid}, Swing: ${this.swing}%)`);
        }

        let anySolo = Object.values(this.tracks).some(t => t.solo);

        Object.entries(this.tracks).forEach(([id, track]) => {
            const state = track.steps[stepIndex];
            
            if (state === 0) return;
            if (track.mute) return;
            if (anySolo && !track.solo) return;
            
            let velocity = 1.0;
            if (state === 1) velocity = 0.4;
            else if (state === 3) velocity = 1.6;

            // Trigger pure synthesized drum DSP
            if (id === 'kick') playKick(this.ctx, this.masterGain, actualTime, velocity, track.params);
            else if (id === 'snare') playSnare(this.ctx, this.masterGain, actualTime, velocity, track.params);
            else if (id === 'clap') playClap(this.ctx, this.masterGain, actualTime, velocity, track.params);
            else if (id === 'hatClosed') playHat(this.ctx, this.masterGain, this.activeOpenHats, actualTime, velocity, track.params, false);
            else if (id === 'hatOpen') playHat(this.ctx, this.masterGain, this.activeOpenHats, actualTime, velocity, track.params, true);
            else if (id === 'perc') playPercussion(this.ctx, this.masterGain, actualTime, velocity, track.params);
            
            // Visual Ambient Metronome Trigger (Kick only, peak responsiveness)
            if (id === 'kick' && velocity >= 1.0) {
                const delayMs = (actualTime - this.ctx.currentTime) * 1000;
                setTimeout(() => {
                    this.onAmbientPulse(velocity);
                }, Math.max(0, delayMs));
            }
        });

        // Trigger UI playhead sweep callback
        const delayMs = (actualTime - this.ctx.currentTime) * 1000;
        setTimeout(() => {
            this.onTickUI(stepIndex, this.currentBarCount);
        }, Math.max(0, delayMs));
    }

    // --- DRUM PRESETS SOUND KITS ENGINE ---
    loadSoundKit(kitKey) {
        const kit = this.soundKits[kitKey];
        if (!kit) return;

        Object.entries(kit.params).forEach(([trackId, params]) => {
            if (this.tracks[trackId]) {
                this.tracks[trackId].params = { ...params };
            }
        });

        this.onSoundKitLoad(kitKey, kit);
        this.onGridRender();
    }

    // --- SMART HEURISTIC BEAT GENERATORS ---

    generateHeuristicBeat(style, density) {
        this.clearGridSilently();

        let hitProb = 0.5;
        if (density === 'sparse') hitProb = 0.25;
        if (density === 'dense') hitProb = 0.8;
        
        // --- KICK DRUM RULES ---
        if (style === 'driving') {
            this.tracks.kick.steps[0] = 3;
            this.tracks.kick.steps[8] = 2;
            if (density !== 'sparse') {
                this.tracks.kick.steps[4] = 2;
                this.tracks.kick.steps[12] = 2;
            }
        } else if (style === 'laidback' || style === 'syncopated') {
            this.tracks.kick.steps[0] = 3;
            if (hitProb > 0.3) this.tracks.kick.steps[8] = 2;
            if (hitProb > 0.4) this.tracks.kick.steps[6] = 2;
            if (hitProb > 0.6) this.tracks.kick.steps[10] = 2;
            if (hitProb > 0.7) this.tracks.kick.steps[14] = 1;
        } else if (style === 'chaos') {
            for (let i = 0; i < 16; i += 4) {
                if (Math.random() < 0.8) this.tracks.kick.steps[i] = Math.random() > 0.5 ? 3 : 2;
                if (Math.random() < hitProb * 0.4) this.tracks.kick.steps[i+2] = 1;
            }
        }

        // --- SNARE / CLAP RULES ---
        if (style !== 'chaos') {
            const snareSelect = Math.random() > 0.4 ? 'snare' : 'clap';
            this.tracks[snareSelect].steps[4] = 3;
            this.tracks[snareSelect].steps[12] = 3;

            if (style === 'laidback' && density === 'dense') {
                this.tracks.snare.steps[2] = 1;
                this.tracks.snare.steps[7] = 1;
                this.tracks.snare.steps[14] = 1;
            }
            if (style === 'syncopated') {
                if (hitProb > 0.4) this.tracks.snare.steps[7] = 2;
                if (hitProb > 0.6) this.tracks.snare.steps[15] = 1;
            }
        } else {
            for (let i = 0; i < 16; i++) {
                if (Math.random() < hitProb * 0.35) {
                    this.tracks.snare.steps[i] = Math.random() > 0.5 ? 2 : 1;
                }
            }
        }

        // --- HI-HATS RULES ---
        if (style === 'driving' || style === 'syncopated') {
            const stepInc = (density === 'sparse') ? 4 : (density === 'medium' ? 2 : 1);
            for (let i = 0; i < 16; i += stepInc) {
                this.tracks.hatClosed.steps[i] = (i % 4 === 0) ? 3 : 2;
            }
            if (density !== 'sparse') {
                this.tracks.hatOpen.steps[2] = 2;
                this.tracks.hatOpen.steps[10] = 2;
                this.tracks.hatClosed.steps[2] = 0;
                this.tracks.hatClosed.steps[10] = 0;
            }
        } else if (style === 'laidback') {
            for (let i = 0; i < 16; i += 2) {
                this.tracks.hatClosed.steps[i] = (i % 4 === 0) ? 3 : 1;
            }
            if (hitProb > 0.4) this.tracks.hatOpen.steps[6] = 2;
            if (hitProb > 0.6) this.tracks.hatOpen.steps[14] = 2;
        } else if (style === 'chaos') {
            for (let i = 0; i < 16; i++) {
                if (Math.random() < hitProb * 0.7) {
                    this.tracks.hatClosed.steps[i] = Math.random() > 0.7 ? 3 : 2;
                } else if (Math.random() < hitProb * 0.2) {
                    this.tracks.hatOpen.steps[i] = 2;
                }
            }
        }

        // --- PERCUSSION RULES ---
        if (density !== 'sparse' && style !== 'chaos') {
            const targetSteps = [2, 5, 7, 10, 13];
            targetSteps.forEach(step => {
                if (Math.random() < hitProb * 0.6) {
                    this.tracks.perc.steps[step] = Math.random() > 0.6 ? 2 : 1;
                }
            });
        } else if (style === 'chaos') {
            for (let i = 0; i < 16; i++) {
                if (Math.random() < hitProb * 0.4) {
                    this.tracks.perc.steps[i] = Math.random() > 0.6 ? 2 : 1;
                }
            }
        }

        this.onGridRender();
    }

    // Mathematical Euclidean Rhythm Generator (Bjorklund Algorithm)
    generateEuclidean(trackId, pulses, steps) {
        if (!this.tracks[trackId]) return;

        const computeBjorklund = (p, s) => {
            if (p > s) return Array(s).fill(1);
            if (p === 0) return Array(s).fill(0);
            
            let arr = [];
            for (let i = 0; i < s; i++) {
                arr.push(i < p ? [1] : [0]);
            }
            
            while (arr.length > 1) {
                let last = arr[arr.length - 1].join('');
                let matching = [];
                let rest = [];
                
                for (let i = 0; i < arr.length; i++) {
                    if (arr[i].join('') === last) {
                        matching.push(arr[i]);
                    } else {
                        rest.push(arr[i]);
                    }
                }
                
                if (matching.length === 0 || rest.length === 0) break;
                
                let combined = [];
                let minLen = Math.min(matching.length, rest.length);
                for (let i = 0; i < minLen; i++) {
                    combined.push(rest[i].concat(matching[i]));
                }
                
                if (rest.length > matching.length) {
                    combined = combined.concat(rest.slice(minLen));
                } else if (matching.length > rest.length) {
                    combined = combined.concat(matching.slice(minLen));
                }
                
                arr = combined;
            }
            return arr.flat();
        };

        const resultPattern = computeBjorklund(pulses, steps);

        this.tracks[trackId].steps = Array(16).fill(0);
        
        for (let i = 0; i < 16; i++) {
            const patternIndex = i % steps;
            const hit = resultPattern[patternIndex];
            if (hit === 1) {
                this.tracks[trackId].steps[i] = (i % 4 === 0) ? 3 : 2;
            }
        }

        this.onGridRender();
    }

    // Beat Mutation Engine
    mutateActiveBeat(mutationFactorPercent) {
        const prob = mutationFactorPercent / 100;
        
        Object.entries(this.tracks).forEach(([id, track]) => {
            for (let i = 0; i < 16; i++) {
                if (Math.random() < prob) {
                    const currentState = track.steps[i];
                    
                    if (currentState === 0) {
                        track.steps[i] = Math.random() > 0.6 ? 2 : 1;
                    } else if (currentState === 1) {
                        track.steps[i] = Math.random() > 0.5 ? 2 : 0;
                    } else if (currentState === 2) {
                        track.steps[i] = Math.random() > 0.6 ? 3 : 0;
                    } else if (currentState === 3) {
                        track.steps[i] = Math.random() > 0.5 ? 2 : 0;
                    }
                }
            }
        });

        this.onGridRender();
    }

    clearGrid() {
        this.clearGridSilently();
        this.onGridRender();
    }

    clearGridSilently() {
        Object.values(this.tracks).forEach(track => {
            track.steps.fill(0);
        });
    }

    randomizeGrid() {
        Object.values(this.tracks).forEach(track => {
            for (let i = 0; i < 16; i++) {
                const rand = Math.random();
                if (rand < 0.70) track.steps[i] = 0;
                else if (rand < 0.85) track.steps[i] = 2; // normal
                else if (rand < 0.90) track.steps[i] = 3; // accent
                else track.steps[i] = 1; // ghost
            }
        });
        this.onGridRender();
    }

    loadPreset(presetKey) {
        const p = this.presets[presetKey];
        if (!p) return;
        
        this.updateBpm(p.bpm);
        this.updateSwing(p.swing);
        this.updateSwingGrid(p.swingGrid || '16th');
        
        Object.entries(this.tracks).forEach(([id, track]) => {
            if (p[id]) {
                track.steps = [...p[id]];
            }
        });
        
        this.onGridRender();
    }

    updateBpm(value) {
        this.bpm = Math.max(40, Math.min(240, value));
        this.onBpmChange(this.bpm);
    }

    updateSwing(value) {
        this.swing = Math.max(0, Math.min(100, value));
        this.onSwingChange(this.swing);
    }

    updateSwingGrid(value) {
        this.swingGrid = value === '8th' ? '8th' : '16th';
        this.onSwingGridChange(this.swingGrid);
    }

    // --- SEQUENCER PLAYBACK CONTROL ---

    start() {
        if (this.isPlaying) return;
        
        this.initAudio();
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        this.isPlaying = true;
        this.current16thStep = 0;
        this.currentBarCount = 0;
        
        this.nextNoteTime = this.ctx.currentTime + 0.05;
        this.scheduler();
        
        this.onStateChange('PLAYING');
    }

    pause() {
        if (!this.isPlaying) return;
        
        this.isPlaying = false;
        clearTimeout(this.schedulerTimerId);
        
        this.onStateChange('PAUSED');
    }

    stop() {
        this.isPlaying = false;
        clearTimeout(this.schedulerTimerId);
        
        this.current16thStep = 0;
        this.currentBarCount = 0;
        
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
        }

        this.onStateChange('READY');
    }

    tapTempo() {
        const now = performance.now();
        
        if (this.tapTimes.length > 0 && (now - this.tapTimes[this.tapTimes.length - 1] > 2000)) {
            this.tapTimes = [];
        }
        
        this.tapTimes.push(now);
        
        if (this.tapTimes.length >= 2) {
            let totalDelta = 0;
            for (let i = 1; i < this.tapTimes.length; i++) {
                totalDelta += (this.tapTimes[i] - this.tapTimes[i - 1]);
            }
            const averageDeltaMs = totalDelta / (this.tapTimes.length - 1);
            const calculatedBpm = Math.round(60000 / averageDeltaMs);
            
            this.updateBpm(calculatedBpm);
        }
        
        if (this.tapTimes.length > 5) {
            this.tapTimes.shift();
        }
    }
}
